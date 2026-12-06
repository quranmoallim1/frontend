/* Noor-E-Quran static frontend — backend adapter.
 *
 * The UI code in src/app.js was written against a built-in realtime server
 * and calls rpc("method", {...}) for everything. This file provides a
 * drop-in `createServerSocket` with the same surface, but every RPC is
 * translated to a plain Django REST call and every realtime send() goes
 * over a Django Channels WebSocket.
 *
 * SETUP (2 values, set BEFORE this script or in the hosting dashboard):
 *   window.NQ_API_BASE = "https://<your-django-host>"   // REST under /api/
 *   window.NQ_WS_BASE  = "wss://<your-django-host>"     // websockets (/ws/..)
 * Leave both empty to talk to the SAME origin (Django serving this page,
 * or a reverse proxy). They can also be baked into this file.
 */
(function () {
"use strict";

var DEFAULT_API_BASE = "https://backend-design-point2.vercel.app";
var DEFAULT_WS_BASE = "wss://backend-design-point2.vercel.app";
var API_BASE = (window.NQ_API_BASE || DEFAULT_API_BASE).replace(/\/+$/, "");
var WS_BASE = (window.NQ_WS_BASE || DEFAULT_WS_BASE).replace(/\/+$/, "");

/* Share the resolved values with scripts loaded after this file
 * (startup-wizard.js and dashboard-guide.js), so the backend host only has to
 * be changed in DEFAULT_API_BASE / DEFAULT_WS_BASE above. */
window.NQ_API_BASE = API_BASE;
window.NQ_WS_BASE = WS_BASE;

function apiBase() { return API_BASE; }
function wsBase() {
  if (WS_BASE) return WS_BASE;
  if (API_BASE.indexOf("http") === 0) {
    return API_BASE.replace(/^http/, "ws");
  }
  var proto = (location.protocol === "https:") ? "wss://" : "ws://";
  return proto + location.host;
}

function getToken(body) {
  if (body && body.token) return body.token;
  try { return localStorage.getItem("nq_token") || ""; } catch (e) { return ""; }
}

/* Strip a KNOWN prefixed id ("u-5" -> "5"). Slugs ("noorani-qaida") and
 * codes ("NQ-AB12", "TR-..", "INV-..") pass through untouched. */
function stripId(v, prefixes) {
  var s = String(v == null ? "" : v);
  for (var i = 0; i < prefixes.length; i++) {
    var p = prefixes[i] + "-";
    if (s.indexOf(p) === 0 && /^[0-9]+$/.test(s.slice(p.length))) {
      return s.slice(p.length);
    }
  }
  return s;
}
function uid(v) { return stripId(v, ["u"]); }
function tid(v) { return stripId(v, ["t"]); }
function lid(v) { return stripId(v, ["L"]); }
function qid(v) { return stripId(v, ["Q"]); }
function aid(v) { return stripId(v, ["A"]); }
function hid(v) { return stripId(v, ["H"]); }
function mid(v) { return stripId(v, ["M"]); }
function cid(v) { return stripId(v, ["CP"]); }
function pid(v) { return stripId(v, ["PR"]); }
function nid(v) { return stripId(v, ["n"]); }
function rid(v) { return stripId(v, ["RQ"]); }
function crid(v) { return stripId(v, ["CR"]); }
function mtid(v) { return stripId(v, ["MT"]); }
function fid(v) { return stripId(v, ["f"]); }
function sid(v) { return stripId(v, ["s"]); }
function hsid(v) { return stripId(v, ["h"]); }
function nid2(v) { return stripId(v, ["n"]); }
function rvid(v) { return stripId(v, ["r"]); }

function errFromStatus(status, payload) {
  if (payload && typeof payload === "object") {
    if (typeof payload.error === "string" && payload.error) return payload.error;
    if (payload.detail) {
      var d = String(payload.detail);
      if (status === 401) return "auth_required";
      if (status === 403) return "forbidden";
      if (status === 404) return "not_found";
      return d || "bad_request";
    }
    for (var k in payload) {
      var arr = payload[k];
      if (arr instanceof Array && arr.length) return String(arr[0]);
      if (typeof arr === "string" && arr) return arr;
    }
  }
  if (status === 401) return "auth_required";
  if (status === 403) return "forbidden";
  if (status === 404) return "not_found";
  if (status >= 500) return "server_error";
  return "bad_request";
}

async function http(method, path, body, query) {
  var url = apiBase() + path;
  if (query) {
    var qs = Object.keys(query).filter(function (k) {
      return query[k] !== undefined && query[k] !== "" && query[k] !== null;
    }).map(function (k) {
      return encodeURIComponent(k) + "=" + encodeURIComponent(query[k]);
    }).join("&");
    if (qs) url += (url.indexOf("?") >= 0 ? "&" : "?") + qs;
  }
  var headers = { "Content-Type": "application/json" };
  var token = getToken(body);
  if (token) headers["Authorization"] = "Token " + token;
  var res;
  try {
    res = await fetch(url, {
      method: method,
      headers: headers,
      body: (method === "GET" || method === "HEAD") ? undefined : JSON.stringify(bodySansToken(body))
    });
  } catch (e) {
    throw new Error("Server offline (cannot reach " + (apiBase() || "same origin") + ").");
  }
  if (res.status === 204) return { ok: true };
  var text = await res.text();
  var data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
  if (!res.ok) throw new Error(errFromStatus(res.status, data));
  return data == null ? { ok: true } : data;
}

function bodySansToken(o) {
  var out = {};
  if (o) for (var k in o) if (k !== "token") out[k] = o[k];
  return out;
}
function get(path, o, pick) {
  var q = {};
  if (o) for (var k in o) {
    if (k === "token") continue;
    if (pick && pick.indexOf(k) < 0) continue;
    q[k] = o[k];
  }
  return http("GET", path, null, q);
}
/* Keep the token available to http() for the Authorization header; strip it only from the JSON payload. */
function post(path, o) { return http("POST", path, o); }
function put(path, o) { return http("PUT", path, o); }
function patch(path, o) { return http("PATCH", path, o); }
function del(path, o) { return http("DELETE", path, o); }

/* Wrap a bare DRF object/array into the old {ok, key} shape. */
function wrap(key, p) {
  return p.then(function (data) {
    if (data && typeof data === "object" && !data.ok && !(data instanceof Array)) {
      if (key && data[key] === undefined) { var o = { ok: true }; o[key] = data; return o; }
      if (!key) { data.ok = true; return data; }
    }
    if (data instanceof Array && key) { var o2 = { ok: true }; o2[key] = data; return o2; }
    return data;
  });
}

var RPC = {
  /* ---- session ---- */
  login: function (o) { return post("/api/auth/login/", o); },
  me: function (o) { return get("/api/auth/me/", o); },
  logout: function (o) { return post("/api/auth/logout/", o); },
  changePassword: function (o) { return post("/api/auth/change-password/", o); },
  updateProfile: function (o) { return post("/api/auth/update-profile/", o); },
  updateProfileImage: function (o) { return post("/api/profile-image/", o); },
  requestReset: function (o) { return post("/api/auth/request-reset/", o); },
  confirmReset: function (o) { return post("/api/auth/confirm-reset/", o); },
  setupNeeded: function (o) { return get("/api/auth/setup-needed/", o); },
  familySignup: function (o) { return post("/api/auth/family-signup/", o); },
  addChild: function (o) { return post("/api/auth/add-child/", o); },
  applyTeacher: function (o) { return post("/api/auth/teacher-apply/", o); },

  /* ---- site content ---- */
  getContent: function (o) { return get("/api/content/", o); },
  saveSettings: function (o) { return put("/api/settings/", o); },
  uploadImage: function (o) { return post("/api/upload-image/", o); },
  listTeachers: function (o) {
    return wrap("teachers", get("/api/teachers/", o));
  },
  saveTeacher: function (o) {
    var b = bodySansToken(o);
    delete b.courses; /* courses are assigned via adminSetTeacherCourses */
    if (b.id) return wrap("teacher", patch("/api/teachers/" + tid(b.id) + "/", b));
    delete b.id;
    return wrap("teacher", post("/api/teachers/", b));
  },
  deleteTeacher: function (o) { return del("/api/teachers/" + tid(o.id) + "/").then(function () { return { ok: true }; }); },
  myTeacherProfile: function (o) { return get("/api/teachers/mine/", o); },
  saveMyTeacherProfile: function (o) { return put("/api/teachers/mine/", o); },
  requestTeacherProfileChange: function (o) { return put("/api/teachers/mine/", o); },
  listTeacherProfileChanges: function (o) { return get("/api/teachers/profile_changes/", o); },
  decideTeacherProfileChange: function (o) {
    return post("/api/teachers/" + tid(o.teacherId || o.id) + "/decide_change/", {
      approve: o.approve !== false, note: o.note || ""
    });
  },
  adminSetTeacherCourses: function (o) {
    return post("/api/teachers/" + tid(o.id) + "/set_courses/", { courses: o.courses || [] })
      .then(function (r) { return { ok: true, teacher: r }; });
  },
  listCourses: function (o) { return wrap("courses", get("/api/courses/", o)); },
  saveCourse: function (o) {
    var b = bodySansToken(o);
    if (b.id) return wrap("course", patch("/api/courses/" + b.id + "/", b));
    delete b.id;
    return wrap("course", post("/api/courses/", b));
  },
  deleteCourse: function (o) { return del("/api/courses/" + o.id + "/").then(function () { return { ok: true }; }); },
  listPackages: function (o) { return wrap("packages", get("/api/packages/", o)); },
  savePackage: function (o) {
    var b = bodySansToken(o);
    if (b.id) return wrap("package", patch("/api/packages/" + b.id + "/", b));
    delete b.id;
    return wrap("package", post("/api/packages/", b));
  },
  deletePackage: function (o) { return del("/api/packages/" + o.id + "/").then(function () { return { ok: true }; }); },
  listReviews: function (o) { return wrap("reviews", get("/api/reviews/", o)); },
  saveReview: function (o) {
    var b = bodySansToken(o);
    if (b.id) return wrap("review", patch("/api/reviews/" + rvid(b.id) + "/", b));
    delete b.id;
    return wrap("review", post("/api/reviews/", b));
  },
  deleteReview: function (o) { return del("/api/reviews/" + rvid(o.id) + "/").then(function () { return { ok: true }; }); },
  submitReview: function (o) { return post("/api/reviews/submit/", o); },
  saveFaq: function (o) {
    var b = bodySansToken(o);
    if (b.id) return wrap("faq", patch("/api/faqs/" + fid(b.id) + "/", b));
    delete b.id;
    return wrap("faq", post("/api/faqs/", b));
  },
  deleteFaq: function (o) { return del("/api/faqs/" + fid(o.id) + "/").then(function () { return { ok: true }; }); },
  saveSlot: function (o) {
    var b = bodySansToken(o);
    if (b.id) return wrap("slot", patch("/api/slots/" + sid(b.id) + "/", b));
    delete b.id;
    return wrap("slot", post("/api/slots/", b));
  },
  deleteSlot: function (o) { return del("/api/slots/" + sid(o.id) + "/").then(function () { return { ok: true }; }); },
  saveStep: function (o) {
    var b = bodySansToken(o);
    if (b.id) return wrap("step", patch("/api/steps/" + hsid(b.id) + "/", b));
    delete b.id;
    return wrap("step", post("/api/steps/", b));
  },
  deleteStep: function (o) { return del("/api/steps/" + hsid(o.id) + "/").then(function () { return { ok: true }; }); },
  saveNews: function (o) {
    var b = bodySansToken(o);
    if (b.id) return wrap("item", patch("/api/news/" + nid2(b.id) + "/", b));
    delete b.id;
    return wrap("item", post("/api/news/", b));
  },
  deleteNews: function (o) { return del("/api/news/" + nid2(o.id) + "/").then(function () { return { ok: true }; }); },
  savePage: function (o) {
    var b = bodySansToken(o);
    if (b.id) {
      var id = b.id;
      delete b.id;
      return wrap("page", put("/api/pages/" + encodeURIComponent(id) + "/", b));
    }
    return wrap("page", post("/api/pages/", b));
  },
  listLandingPages: function (o) { return wrap("landingPages", get("/api/landing-pages/", o)); },
  saveLandingPage: function (o) {
    var b = bodySansToken(o);
    if (b.id) return wrap("landingPage", patch("/api/landing-pages/" + b.id + "/", b));
    delete b.id;
    return wrap("landingPage", post("/api/landing-pages/", b));
  },

  /* ---- students ---- */
  register: function (o) {
    void o;
    return Promise.reject(new Error("request_only"));
  },
  myRegs: function (o) { return get("/api/admissions/mine/", o, ["phone"]); },
  listRegs: function (o) { return get("/api/admissions/", o, ["limit", "offset"]); },
  saveReg: function (o) { return post("/api/admissions/save/", o); },
  deleteReg: function (o) {
    return http("DELETE", "/api/admissions/remove/", null, { code: o.id })
      .then(function () { return { ok: true }; });
  },
  updateProgress: function (o) { return post("/api/admissions/update_progress/", o); },
  getProgress: function (o) { return get("/api/admissions/progress_value/", o, ["code", "studentId"]); },

  /* ---- admin users ---- */
  adminListUsers: function (o) { return get("/api/users/", o); },
  adminDashboard: function (o) { return get("/api/users/dashboard/", o); },
  adminSetUser: function (o) {
    var jobs = [];
    if (o.role !== undefined) jobs.push(post("/api/users/" + uid(o.id) + "/set_role/", { role: o.role }));
    if (o.active !== undefined) jobs.push(post("/api/users/" + uid(o.id) + "/set_active/", { active: o.active }));
    if (!jobs.length) return Promise.resolve({ ok: true });
    return Promise.all(jobs).then(function (rs) {
      return { ok: true, user: rs[rs.length - 1].user || rs[rs.length - 1] };
    });
  },
  adminResetPassword: function (o) {
    return post("/api/users/" + uid(o.id) + "/reset_password/", { newPassword: o.newPassword });
  },
  adminApproveTeacher: function (o) { return post("/api/users/" + uid(o.id) + "/approve_teacher/", {}); },
  exportUsers: function (o) { return get("/api/users/export/", o); },
  importUsers: function (o) { return post("/api/users/import_users/", o); },

  /* ---- requests + trials ---- */
  fileRequest: function (o) { return post("/api/requests/", o); },
  listRequests: function (o) { return get("/api/requests/", o); },
  decideRequest: function (o) {
    return post("/api/requests/" + rid(o.id) + "/decide/", {
      approve: o.approve, role: o.role, email: o.email, password: o.password
    });
  },
  bookTrial: function (o) { return post("/api/bookings/", o); },
  listBookings: function (o) { return get("/api/bookings/", o); },
  decideBooking: function (o) {
    return post("/api/bookings/" + o.id + "/decide/", {
      approve: o.approve, studentId: o.studentId, startTs: o.startTs,
      durMin: o.durMin, teacher: o.teacher
    });
  },

  /* ---- lessons ---- */
  scheduleLesson: function (o) { return post("/api/lessons/schedule/", o); },
  requestLesson: function (o) { return post("/api/lessons/request_lesson/", o); },
  confirmLesson: function (o) {
    return post("/api/lessons/" + lid(o.id) + "/confirm/", { teacher: o.teacher });
  },
  joinGroup: function (o) {
    var id = lid(o.groupId || o.id);
    return post("/api/lessons/" + id + "/join_group/", { studentId: o.studentId });
  },
  leaveGroup: function (o) {
    var id = lid(o.groupId || o.id);
    return post("/api/lessons/" + id + "/leave_group/", { studentId: o.studentId });
  },
  cancelLesson: function (o) { return post("/api/lessons/" + lid(o.id) + "/cancel/", {}); },
  endLesson: function (o) { return post("/api/lessons/" + lid(o.id) + "/end/", { progressReport: o.progressReport, homeworkDetail: o.homeworkDetail, teacherRemarks: o.teacherRemarks }); },
  listLessons: function (o) { return get("/api/lessons/", o, ["from", "to"]); },

  /* ---- availability → teacher interest → private assignment ---- */
  createClassRequest: function (o) { return post("/api/class_requests/", o); },
  listClassRequests: function (o) { return get("/api/class_requests/", o); },
  expressInterest: function (o) {
    return post("/api/class_requests/" + crid(o.id) + "/interest/",
                { slotIds: o.slotIds, note: o.note });
  },
  confirmRequestSlot: function (o) {
    return post("/api/class_requests/" + crid(o.id) + "/confirm_slot/", { slotId: o.slotId });
  },
  confirmRequestTeacher: function (o) {
    return post("/api/class_requests/" + crid(o.id) + "/confirm_teacher/", { approve: o.approve !== false });
  },
  assignClassRequest: function (o) {
    return post("/api/class_requests/" + crid(o.id) + "/assign/", {
      teacher: o.teacher, slotId: o.slotId, force: !!o.force
    });
  },
  cancelClassRequest: function (o) {
    return post("/api/class_requests/" + crid(o.id) + "/cancel/", {});
  },

  markAttendance: function (o) { return post("/api/lessons/mark_attendance/", o); },
  listLiveRooms: function (o) { return get("/api/lessons/live_rooms/", o); },

  /* ---- quizzes + homework + certs ---- */
  saveQuiz: function (o) {
    var b = bodySansToken(o);
    if (b.id) return wrap("quiz", patch("/api/quizzes/" + qid(b.id) + "/", b));
    delete b.id;
    return wrap("quiz", post("/api/quizzes/", b));
  },
  listQuizzes: function (o) { return wrap("quizzes", get("/api/quizzes/", o)); },
  sendQuiz: function (o) { return post("/api/quizzes/" + qid(o.quizId) + "/send/", {}); },
  submitQuiz: function (o) {
    return post("/api/quizzes/" + qid(o.quizId) + "/submit/", {
      studentId: o.studentId, answers: o.answers
    });
  },
  myAttempts: function (o) { return get("/api/attempts/", o, ["studentId", "student_code"]); },
  remarkAttempt: function (o) { return post("/api/attempts/" + aid(o.id) + "/remark/", { remarks: o.remarks }); },
  saveAssignment: function (o) {
    var b = bodySansToken(o);
    if (b.id) return wrap("assignment", patch("/api/assignments/" + hid(b.id) + "/", b));
    delete b.id;
    return wrap("assignment", post("/api/assignments/", b));
  },
  listAssignments: function (o) { return get("/api/assignments/", o); },
  submitAssignment: function (o) {
    return post("/api/assignments/" + hid(o.id) + "/submit/", { work: o.work });
  },
  gradeAssignment: function (o) {
    return post("/api/assignments/" + hid(o.id) + "/grade/", { grade: o.grade, feedback: o.feedback });
  },
  listCertificates: function (o) { return get("/api/certs/", o); },
  issueCertificate: function (o) { return post("/api/certs/issue/", o); },
  myCerts: function (o) { return get("/api/certs/mine/", o); },
  verifyCertificate: function (o) { return get("/api/certs/verify/", o, ["code"]); },

  /* ---- money ---- */
  saveInvoice: function (o) { return post("/api/invoices/save/", o); },
  bulkInvoices: function (o) { return post("/api/invoices/bulk/", o); },
  listInvoices: function (o) { return get("/api/invoices/", o); },
  payInvoice: function (o) {
    return post("/api/invoices/" + o.id + "/pay/", { method: o.method });
  },
  requestCashInvoice: function (o) {
    return post("/api/invoices/" + o.id + "/request_cash/", {});
  },
  deleteInvoice: function (o) {
    return del("/api/invoices/" + o.id + "/").then(function () { return { ok: true }; });
  },
  savePayroll: function (o) {
    return wrap("payroll", post("/api/payrolls/", {
      teacherUid: uid(o.teacherUid || o.teacher), amount: o.amount,
      period: o.period, note: o.note
    }));
  },
  listPayrolls: function (o) { return get("/api/payrolls/", o); },
  payPayroll: function (o) { return post("/api/payrolls/" + pid(o.id) + "/pay/", {}); },
  deletePayroll: function (o) {
    return del("/api/payrolls/" + pid(o.id) + "/").then(function () { return { ok: true }; });
  },

  /* ---- inbox ---- */
  sendMessage: function (o) {
    return wrap("message", post("/api/messages/", { to: uid(o.to), text: o.text }));
  },
  listContacts: function (o) { return get("/api/messages/contacts/", o); },
  listThreads: function (o) { return get("/api/messages/threads/", o); },
  listMessages: function (o) { return get("/api/messages/history/", o, ["withUid", "with"]); },
  markMsgRead: function (o) { return post("/api/messages/mark_read/", { withUid: o.withUid || o.id }); },

  /* ---- materials / complaints / notifications ---- */
  saveMaterial: function (o) {
    var b = bodySansToken(o);
    if (b.id) return wrap("material", patch("/api/materials/" + mtid(b.id) + "/", b));
    delete b.id;
    return wrap("material", post("/api/materials/", b));
  },
  listMaterials: function (o) { return get("/api/materials/", o); },
  deleteMaterial: function (o) {
    return del("/api/materials/" + mtid(o.id) + "/").then(function () { return { ok: true }; });
  },
  fileComplaint: function (o) {
    return wrap("complaint", post("/api/complaints/", {
      kind: o.kind, text: o.text, againstUid: o.againstUid ? uid(o.againstUid) : ""
    }));
  },
  listComplaints: function (o) { return get("/api/complaints/", o); },
  respondComplaint: function (o) {
    return post("/api/complaints/" + cid(o.id) + "/respond/", { token: o.token, reply: o.reply, resolve: o.resolve });
  },
  listNotifications: function (o) { return get("/api/notifications/", o); },
  markNotifRead: function (o) { return post("/api/notifications/mark_read/", { id: o.id }); }
};

/* ---------- realtime socket (classroom signalling over Channels) ---------- */
function NQSocket() {
  this._listeners = { open: [], message: [], close: [], error: [] };
  this._queue = [];
  this._ws = null;
  this._fails = 0;
  this._room = "lobby";
  this.binaryType = "arraybuffer";
  var self = this;
  var rpcProxy = new Proxy({}, {
    get: function (_, method) {
      if (typeof method !== "string") return undefined;
      return function (json) {
        var obj = {};
        try { obj = JSON.parse(typeof json === "string" ? json : "{}") || {}; } catch (e) { obj = {}; }
        var fn = RPC[method];
        if (!fn) return Promise.reject(new Error("Unknown RPC: " + method)).then(null, function (e) { throw e; });
        return fn(obj).then(function (r) {
          return typeof r === "string" ? r : JSON.stringify(r == null ? { ok: true } : r);
        });
      };
    }
  });
  this.rpc = rpcProxy;
  /* RPCs are plain HTTP and need no WebSocket; resolve immediately. Real
   * open/close events are emitted only from the actual WebSocket below. */
  this.opened = Promise.resolve();
  void self;
}

NQSocket.prototype._emit = function (type, ev) {
  var list = this._listeners[type] || [];
  for (var i = 0; i < list.length; i++) {
    try { list[i](ev); } catch (e) { setTimeout(function (err) { throw err; }, 0); }
  }
};

NQSocket.prototype.addEventListener = function (type, cb) {
  if (this._listeners[type]) this._listeners[type].push(cb);
};

/* Start (or switch) the classroom connection only after app.js supplies a
 * real lesson room. RPC calls create this adapter too, but must not connect
 * to a fake "lobby" room. */
NQSocket.prototype.connect = function (room) {
  var next = String(room || "lobby");
  if (this._room !== next) {
    this._room = next;
    if (this._ws) {
      var old = this._ws;
      this._ws = null;
      try { old.close(); } catch (e) {}
    }
  }
  this._connect();
};

NQSocket.prototype.disconnect = function () {
  this._queue = [];
  var old = this._ws;
  this._ws = null;
  if (old) { try { old.close(); } catch (e) {} }
};

NQSocket.prototype.removeEventListener = function (type, cb) {
  var list = this._listeners[type] || [];
  var i = list.indexOf(cb);
  if (i >= 0) list.splice(i, 1);
};

/* Ignore events from a socket that has already been replaced by a room switch. */
NQSocket.prototype._from = function (ws, type, ev) {
  if (this._ws !== ws) return;
  this._emit(type, ev);
};

NQSocket.prototype._connect = function () {
  var self = this;
  if (self._ws && (self._ws.readyState === 0 || self._ws.readyState === 1)) return;
  var ws;
  try {
    /* Send the token as a WebSocket subprotocol, not in the URL (proxy logs).
     * The server derives role/name from this token and checks lesson membership. */
    var url = wsBase() + "/ws/class/" + encodeURIComponent(self._room || "lobby") + "/";
    var tok = getToken({});
    if (tok && /^[0-9a-f]{40}$/i.test(tok)) {
      ws = new WebSocket(url, ["nq-" + tok]);
    } else {
      ws = new WebSocket(url);
    }
  } catch (e) {
    return;
  }
  self._ws = ws;
  ws.addEventListener("open", function () {
    if (self._ws !== ws) return;
    self._fails = 0;
    var q = self._queue;
    self._queue = [];
    for (var i = 0; i < q.length; i++) {
      try { ws.send(q[i]); } catch (e) { self._queue.push(q[i]); }
    }
    self._emit("open", {});
  });
  ws.addEventListener("message", function (ev) {
    self._from(ws, "message", { data: ev.data });
  });
  ws.addEventListener("error", function (ev) {
    self._from(ws, "error", ev || {});
  });
  ws.addEventListener("close", function (ev) {
    if (self._ws !== ws) return;
    self._ws = null;
    self._emit("close", ev || {});
    var code = ev && ev.code ? ev.code : 0;
    /* 4xxx means auth/permission denial — retrying will not help. */
    if (code < 4000 && self._fails < 8) {
      self._fails++;
      setTimeout(function () { self._connect(); }, Math.min(15000, 1000 * self._fails));
    }
  });
};

NQSocket.prototype.send = function (data) {
  var s = typeof data === "string" ? data : String(data);
  var m = null;
  try { m = JSON.parse(s); } catch (e) {}
  if (m && m.room && m.room !== this._room) {
    this._room = m.room;
    if (this._ws) {
      try { this._ws.close(); } catch (e) {}
      this._ws = null;
    }
  }
  if (!this._ws || this._ws.readyState !== 1) {
    this._queue.push(s);
    this._connect();
    return;
  }
  try { this._ws.send(s); } catch (e) { this._queue.push(s); }
};

window.createServerSocket = function () { return new NQSocket(); };

})();
