(function () {
  "use strict";
  var API = (window.NQ_API_BASE || "https://backend-design-point2.vercel.app").replace(/\/+$/, "");
  var roleSteps = {
    admin: [
      ["Start with the overview", "Your Home page shows academy activity and action items that need attention.", "home"],
      ["Manage people", "Open Users to add or review students and teachers. Keep teacher assignments and student records up to date.", "students"],
      ["Check classes", "Use Classes to review the timetable, confirm arrangements and monitor lessons.", "classes"],
      ["Keep operations moving", "Review Student Fees, Salaries and Feedback regularly; use Site Settings to update the website.", "finance"]
    ],
    teacher: [
      ["Check your day", "Open Home for your teaching overview and pending items. Your scheduled classes appear in Classes.", "home"],
      ["Read the class signals", "Open the classroom schedule to see your traffic lights: 🔴 Red means scheduled for later. 🟡 Yellow means starting soon — get ready. 🟢 Green means the scheduled class window is open and Start class is enabled.", "classroom"],
      ["Start the lesson", "When the signal turns green, press Start class. The classroom opens with the assigned student and room. If it is red or yellow, wait until the scheduled start time.", "classroom"],
      ["Record the lesson", "After teaching, use the classroom report controls to mark attendance, save the lesson record and send progress or homework to parents.", "classroom"]
    ],
    student: [
      ["Check your dashboard", "Home gives you a quick view of your learning and account information.", "home"],
      ["Open My Classes", "Check your timetable. When your class is available, press Join class and allow your camera and microphone.", "classes"],
      ["Complete your learning", "Check Homework, Quizzes and Materials for work from your teacher.", "homework"],
      ["Track your progress", "Review your attendance, certificates and fee information in your portal.", "fees"]
    ],
    parent: [
      ["Choose your child", "Open Children to select the child whose timetable, attendance and progress you want to review.", "children"],
      ["Check the timetable", "Open Availability or Classes to review scheduled lessons and joining details.", "classes"],
      ["Follow learning progress", "Review attendance, teacher reports and homework after each lesson.", "homework"],
      ["Stay up to date", "Check Fees, notices and Feedback regularly. You can return to each child's dashboard at any time.", "fees"]
    ]
  };
  var state = { role: "", step: 0, steps: [], completed: false, dismissed: false, userKey: "" };
  function token() { try { return localStorage.getItem("nq_token") || ""; } catch (_) { return ""; } }
  function siteBrand() {
    try { return String((window.SETTINGS && window.SETTINGS.site && window.SETTINGS.site.brand) || "Quran Moallim"); }
    catch (_) { return "Quran Moallim"; }
  }
  function localKey() { return "nq_dashboard_guide_" + state.userKey; }
  function localState() {
    try { var v = JSON.parse(localStorage.getItem(localKey()) || "{}"); return v || {}; } catch (_) { return {}; }
  }
  function saveLocal() {
    try { localStorage.setItem(localKey(), JSON.stringify({ completed: state.completed, dismissed: state.dismissed })); } catch (_) {}
  }
  function request(method, body) {
    var headers = { "Content-Type": "application/json" }, t = token();
    if (t) headers.Authorization = "Token " + t;
    return fetch(API + "/api/dashboard-guide/", { method: method, headers: headers, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().then(function (data) { if (!r.ok) throw new Error(data.detail || data.error || "Unable to save guide progress"); return data; }); });
  }
  function ensureModal() {
    if (document.getElementById("nqDashboardGuide")) return;
    var modal = document.createElement("div");
    modal.id = "nqDashboardGuide";
    modal.className = "nq-guide-overlay";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "nqGuideTitle");
    modal.innerHTML = '<div class="nq-guide-card"><div class="nq-guide-top"><div><div class="nq-guide-eyebrow" id="nqGuideEyebrow">QUICK START</div><h2 id="nqGuideTitle">Your dashboard, in a minute</h2><div id="nqGuideCount" class="nq-guide-count"></div></div><button type="button" class="nq-guide-close" id="nqGuideClose" aria-label="Close guide">×</button></div><div class="nq-guide-progress"><span id="nqGuideProgress"></span></div><div id="nqGuideContent" class="nq-guide-content"></div><div class="nq-guide-actions"><button type="button" class="btn line small" id="nqGuideSkip">Skip for now</button><span class="nq-guide-spacer"></span><button type="button" class="btn line small" id="nqGuideBack">Back</button><button type="button" class="btn green" id="nqGuideNext">Next</button></div><div class="nq-guide-foot">You can replay this guide any time from Quick guide in the dashboard menu.</div></div>';
    document.body.appendChild(modal);
    document.getElementById("nqGuideClose").onclick = dismiss;
    document.getElementById("nqGuideSkip").onclick = dismiss;
    document.getElementById("nqGuideBack").onclick = function () { state.step = Math.max(0, state.step - 1); render(); };
    document.getElementById("nqGuideNext").onclick = next;
  }
  function render() {
    var step = state.steps[state.step], count = state.steps.length;
    if (!step) return;
    var eyebrow = document.getElementById("nqGuideEyebrow");
    if (eyebrow) eyebrow.textContent = siteBrand() + " • QUICK START";
    document.getElementById("nqGuideCount").textContent = "Step " + (state.step + 1) + " of " + count;
    document.getElementById("nqGuideProgress").style.width = ((state.step + 1) / count * 100) + "%";
    document.getElementById("nqGuideContent").innerHTML = '<div class="nq-guide-number">' + (state.step + 1) + '</div><div class="nq-guide-copy"><h3>' + escapeHtml(step[0]) + '</h3><p>' + escapeHtml(step[1]) + '</p><button type="button" class="btn line small" id="nqGuideGo">Open this section</button></div>';
    document.getElementById("nqGuideGo").onclick = function () { goTo(step[2]); close(); };
    document.getElementById("nqGuideBack").disabled = state.step === 0;
    document.getElementById("nqGuideNext").textContent = state.step === count - 1 ? "Finish guide" : "Next";
  }
  function escapeHtml(s) { return String(s || "").replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function goTo(tab) {
    var role = state.role;
    try {
      if (tab === "classroom" && window.showView) window.showView("classroom");
      else if (role === "admin" && window.switchAdminTab) window.switchAdminTab(tab);
      else if (role === "teacher" && window.switchTeacherTab) window.switchTeacherTab(tab);
      else if (role === "student" && window.switchStudentTab) window.switchStudentTab(tab);
      else if (role === "parent" && window.switchParentTab) window.switchParentTab(tab);
    } catch (_) {}
  }
  function open() {
    ensureModal();
    state.step = 0;
    state.steps = roleSteps[state.role] || roleSteps.student;
    render();
    document.getElementById("nqDashboardGuide").classList.add("open");
  }
  function close() { var el = document.getElementById("nqDashboardGuide"); if (el) el.classList.remove("open"); }
  function persist() {
    saveLocal();
    request("PUT", { completed: state.completed, dismissed: state.dismissed }).catch(function () {});
  }
  function dismiss() { state.dismissed = true; persist(); close(); }
  function next() {
    if (state.step < state.steps.length - 1) { state.step += 1; render(); return; }
    state.completed = true; state.dismissed = false; persist(); close();
  }
  function installReplayButton(role) {
    var nav = document.getElementById(role + "DashNav");
    if (!nav) return;
    var oldButton = document.getElementById("nqGuideReplayButton");
    if (oldButton && oldButton.parentNode === nav) return;
    if (oldButton) oldButton.remove();
    var button = document.createElement("button");
    button.type = "button";
    button.id = "nqGuideReplayButton";
    button.className = "nq-guide-nav-button";
    button.innerHTML = '<span class="nav-ico" aria-hidden="true">ⓘ</span><span class="nav-lbl">Quick guide</span>';
    button.onclick = function () { open(); };
    var spacer = nav.querySelector(".nav-spacer");
    nav.insertBefore(button, spacer || nav.lastChild);
  }
  function onUserChanged(user) {
    if (!user || !roleSteps[user.role]) return;
    state.role = user.role;
    state.userKey = String(user.id || user.uid || user.email || user.role);
    installReplayButton(user.role);
    request("GET").then(function (data) {
      state.completed = !!data.completed; state.dismissed = !!data.dismissed;
      saveLocal();
      if (!state.completed && !state.dismissed) window.setTimeout(open, 650);
    }).catch(function () {
      var fallback = localState();
      state.completed = !!fallback.completed; state.dismissed = !!fallback.dismissed;
      if (!state.completed && !state.dismissed) window.setTimeout(open, 650);
    });
  }
  window.NQDashboardGuide = { onUserChanged: onUserChanged, replay: open };
})();
