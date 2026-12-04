/* NoorQuran startup wizard — admin-only, server-persisted draft. */
(function () {
  "use strict";
  var API = (window.NQ_API_BASE || "https://backend-design-point2.vercel.app").replace(/\/+$/, "");
  var steps = [
    ["welcome", "Welcome & cleanup"],
    ["identity", "Site identity"],
    ["contact", "Contact & social"],
    ["teachers", "Import teachers"],
    ["students", "Import students"],
    ["courses", "Courses"],
    ["packages", "Packages"],
    ["legal", "Legal pages"],
    ["review", "Review & launch"]
  ];
  var state = { step: 0, draft: {}, completed: [], cleanup: [], status: "not_started", busy: false };
  var saveTimer = null, opened = false, lastToken = "", importPassword = "", saveQueue = Promise.resolve();
  function el(id) { return document.getElementById(id); }
  function token() { try { return localStorage.getItem("nq_token") || ""; } catch (_) { return ""; } }
  function request(method, path, body) {
    var headers = { "Content-Type": "application/json" }, t = token();
    if (t) headers.Authorization = "Token " + t;
    return fetch(API + path, { method: method, headers: headers, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.text().then(function (s) { var d = {}; try { d = s ? JSON.parse(s) : {}; } catch (_) {} if (!r.ok) throw new Error(d.error || d.detail || "Request failed (" + r.status + ")"); return d; }); });
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[c]; }); }
  function say(id, message, bad) { var n = el(id); if (n) { n.textContent = message; n.style.color = bad ? "#b42318" : "var(--muted,#667085)"; } }
  function ensureUI() {
    if (!el("nqStartupLaunch")) {
      var host = el("atab-website");
      if (host) {
        var card = document.createElement("div");
        card.className = "card";
        card.style.cssText = "margin:12px 0;padding:14px";
        card.innerHTML = '<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><div style="flex:1"><h3 style="margin:0">Startup Setup Wizard</h3><p class="muted" style="font-size:12px;margin:4px 0">Resume initial configuration or reopen the setup at any time.</p></div><button class="btn green" id="nqStartupLaunch">Open startup wizard</button></div>';
        host.insertBefore(card, host.firstChild);
      }
    }
    if (!el("nqStartupModal")) {
      var modal = document.createElement("div");
      modal.id = "nqStartupModal";
      modal.style.cssText = "display:none;position:fixed;inset:0;z-index:10050;background:rgba(10,20,30,.68);padding:14px;overflow:auto";
      modal.innerHTML = '<div style="max-width:900px;margin:3vh auto;background:var(--card,#fff);color:var(--text,#182230);border-radius:18px;padding:20px;box-shadow:0 20px 80px #0005;max-height:92vh;overflow:auto"><div style="display:flex;gap:12px;align-items:center"><div style="flex:1"><div style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)">NOORQURAN • INITIAL CONFIGURATION</div><h2 style="margin:4px 0" id="nqStartupTitle">Welcome</h2><div id="nqStartupProgress" class="muted" style="font-size:12px"></div></div><button class="btn line small" id="nqStartupClose">Save & close</button></div><div style="height:5px;background:var(--line,#e5e7eb);border-radius:9px;margin:14px 0;overflow:hidden"><div id="nqStartupBar" style="height:100%;width:0;background:#16a34a"></div></div><div id="nqStartupBody" style="min-height:300px"></div><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:16px;border-top:1px solid var(--line,#e5e7eb);padding-top:14px"><span id="nqStartupSaveState" class="muted" style="font-size:12px;flex:1">Progress is saved automatically.</span><button class="btn line" id="nqStartupPrev">Back</button><button class="btn green" id="nqStartupNext">Continue</button></div></div>';
      document.body.appendChild(modal);
    }
    el("nqStartupLaunch").onclick = function () { openWizard(true); };
    el("nqStartupClose").onclick = closeWizard;
    el("nqStartupPrev").onclick = function () { if (state.step > 0) { state.step--; render(); saveDraft(); } };
    el("nqStartupNext").onclick = next;
    el("nqStartupBody").addEventListener("input", collectAndSave);
    el("nqStartupBody").addEventListener("change", collectAndSave);
  }
  function val(id) { var n = el(id); return n ? n.value : ""; }
  function setVal(id, value) { var n = el(id); if (n && value != null) n.value = value; }
  function collect() {
    var d = state.draft;
    if (el("nqStartupBody") && el("nqStartupBody").querySelector("[data-clean]")) {
      state.cleanup = Array.prototype.slice.call(el("nqStartupBody").querySelectorAll("[data-clean]:checked")).map(function (x) { return x.dataset.clean; });
      d.cleanupCategories = state.cleanup.slice();
    }
    d.identity = d.identity || {};
    [["nqSiteName","name"],["nqTagline","tagline"],["nqLogoUrl","logoUrl"]].forEach(function (p) { if (el(p[0])) d.identity[p[1]] = val(p[0]); });
    d.contact = d.contact || {};
    [["nqWhatsApp","whatsapp"],["nqPhone","phone"],["nqEmail","email"],["nqAddress","address"],["nqFacebook","facebook"],["nqInstagram","instagram"],["nqYouTube","youtube"],["nqTikTok","tiktok"]].forEach(function (p) { if (el(p[0])) d.contact[p[1]] = val(p[0]); });
    d.catalog = d.catalog || {};
    [["nqCourses","courses"],["nqPackages","packages"]].forEach(function (p) { if (el(p[0])) d.catalog[p[1]] = val(p[0]); });
    if (el("nqImportPassword")) importPassword = val("nqImportPassword");
    d.legal = d.legal || {};
    [["nqPrivacy","privacy"],["nqTerms","terms"],["nqRefund","refund"],["nqPrivacyAttachment","privacyAttachmentUrl"],["nqTermsAttachment","termsAttachmentUrl"]].forEach(function (p) { if (el(p[0])) d.legal[p[1]] = val(p[0]); });
    return d;
  }
  function hydrate() {
    var d = state.draft || {};
    setVal("nqSiteName", d.identity && d.identity.name); setVal("nqTagline", d.identity && d.identity.tagline); setVal("nqLogoUrl", d.identity && d.identity.logoUrl);
    var c = d.contact || {};
    setVal("nqWhatsApp", c.whatsapp); setVal("nqPhone", c.phone); setVal("nqEmail", c.email); setVal("nqAddress", c.address);
    setVal("nqFacebook", c.facebook); setVal("nqInstagram", c.instagram); setVal("nqYouTube", c.youtube); setVal("nqTikTok", c.tiktok);
    var cat = d.catalog || {};
    setVal("nqCourses", cat.courses); setVal("nqPackages", cat.packages);
    var l = d.legal || {};
    setVal("nqPrivacy", l.privacy); setVal("nqTerms", l.terms); setVal("nqRefund", l.refund);
    setVal("nqPrivacyAttachment", l.privacyAttachmentUrl); setVal("nqTermsAttachment", l.termsAttachmentUrl);
  }
  function input(label, id, placeholder, type) {
    return '<label class="f" for="' + id + '">' + label + '</label><input id="' + id + '" type="' + (type || "text") + '" placeholder="' + (placeholder || "") + '" style="width:100%;margin:3px 0 10px">';
  }
  function area(label, id, placeholder, rows) {
    return '<label class="f" for="' + id + '">' + label + '</label><textarea id="' + id + '" rows="' + (rows || 4) + '" placeholder="' + (placeholder || "") + '" style="width:100%;margin:3px 0 10px"></textarea>';
  }
  function render() {
    collect();
    var key = steps[state.step][0], title = steps[state.step][1], body = "";
    el("nqStartupTitle").textContent = title;
    el("nqStartupProgress").textContent = "Step " + (state.step + 1) + " of " + steps.length + " • " + (state.completed.length ? state.completed.length + " completed" : "Draft saved to the server");
    el("nqStartupBar").style.width = ((state.step + 1) / steps.length * 100) + "%";
    el("nqStartupPrev").style.display = state.step ? "" : "none";
    el("nqStartupNext").textContent = state.step === steps.length - 1 ? "Finish setup" : "Continue";
    if (key === "welcome") {
      var categories = [
        ["students","Students & admissions"],["teachers","Teacher accounts & profiles"],["courses_packages","Courses & packages"],
        ["classes","Lessons, availability & trial bookings"],["finance","Invoices & payroll"],["feedback","Reviews & complaints"],
        ["learning","Quizzes, assignments, certificates & materials"],["communications","Messages & notifications"],["site_content","FAQs, slots, steps & news"]
      ];
      body = '<p>Configure your academy in guided steps. Your entries are saved as you work and can be resumed after closing the browser or losing power.</p><div style="padding:12px;border:1px solid var(--line);border-radius:12px;margin:12px 0"><b>Existing data</b><p class="muted" style="font-size:12px">Keep existing records by default. If this is a test installation, select only the categories you want to clear. Admin accounts, website settings, legal pages and wizard progress are never deleted.</p>' +
        categories.map(function (x) { return '<label style="display:block;margin:8px 0"><input type="checkbox" data-clean="' + x[0] + '" ' + (state.cleanup.indexOf(x[0]) >= 0 ? "checked" : "") + '> ' + x[1] + '</label>'; }).join("") +
        '<button class="btn line small" id="nqCleanupPreview">Preview selected cleanup</button> <span id="nqCleanupStatus" class="muted"></span><div id="nqCleanupCounts" style="font-size:12px;margin-top:8px"></div><div id="nqCleanupConfirm" class="hidden" style="margin-top:10px"><p style="color:#b42318"><b>Permanent deletion.</b> Take a database backup first. Type DELETE TEST DATA to confirm.</p><input id="nqCleanupPhrase" placeholder="Type DELETE TEST DATA"><button class="btn line small" id="nqCleanupRun">Delete selected data</button></div></div>';
    } else if (key === "identity") {
      var currentSite = (window.SETTINGS && window.SETTINGS.site) || {};
      body = '<p>Set the public identity used across the site. Logo can be supplied as a hosted image URL.</p>' + input("Website / academy name *","nqSiteName", currentSite.brand || "Your academy name") + input("Tagline","nqTagline", currentSite.tagline || "Learn Quran Online") + input("Logo image URL (optional)","nqLogoUrl","https://...");
    } else if (key === "contact") {
      body = '<p>Enter verified contact details and public social profiles.</p><div class="row2"><div>' + input("WhatsApp number","nqWhatsApp","+92...") + input("Display phone","nqPhone","+92...") + input("Contact email","nqEmail","info@example.com","email") + '</div><div>' + input("Address","nqAddress","Academy address") + input("Facebook URL","nqFacebook","https://facebook.com/...") + input("Instagram URL","nqInstagram","https://instagram.com/...") + input("YouTube URL","nqYouTube","https://youtube.com/...") + input("TikTok URL","nqTikTok","https://tiktok.com/@...") + '</div></div>';
    } else if (key === "teachers" || key === "students") {
      var teacher = key === "teachers";
      body = '<p>Upload a CSV roster. Suggested columns: <code>name,email,phone,' + (teacher ? "subject,experience,education" : "parentName,course,age,gender") + '</code>. Existing email addresses are skipped. Imports create login accounts; student rows also create admissions. Use a temporary shared password and ask users to change it after first login.</p>' +
        input("Temporary password for imported accounts *","nqImportPassword","At least 6 characters","password") +
        '<label class="f">CSV file</label><input id="nqRosterFile" type="file" accept=".csv,text/csv" style="width:100%;margin:4px 0 10px"><div id="nqRosterPreview" class="muted" style="font-size:12px"></div><button class="btn line small" id="nqRosterImport">Import ' + (teacher ? "teachers" : "students") + '</button><span id="nqRosterStatus" class="muted" style="margin-left:8px"></span>';
    } else if (key === "courses") {
      body = '<p>One course per line: <code>Course name | description | level | duration</code>. Existing course names are not duplicated.</p>' + area("Courses","nqCourses","Noorani Qaida | Learn Arabic letters | Beginner | 3 months\nQuran Reading | Fluency and Tajweed | Intermediate | 6 months",8);
    } else if (key === "packages") {
      body = '<p>One package per line: <code>Package name | price | course name | days | class duration minutes</code>. Prices use your existing site currency.</p>' + area("Packages","nqPackages","Basic | 25 | Noorani Qaida | 3 days/week | 30\nPremium | 40 | Quran Reading | 5 days/week | 30",8);
    } else if (key === "legal") {
      body = '<p>Paste or edit the legal page text. These pages are saved to the existing Legal section. For PDF attachments, upload them to your approved file host and add a public or access-controlled URL below.</p>' +
        area("Privacy Policy","nqPrivacy","Privacy policy content...",5) + input("Privacy attachment URL (optional)","nqPrivacyAttachment","https://.../privacy.pdf") +
        area("Terms & Conditions","nqTerms","Terms and conditions...",5) + input("Terms attachment URL (optional)","nqTermsAttachment","https://.../terms.pdf") +
        area("Fee & Refund Policy","nqRefund","Fee and refund policy...",4);
    } else {
      body = '<p>Review your configuration. Finish saves the wizard state as complete. You can reopen it later from Admin → Settings.</p><div id="nqStartupSummary" style="border:1px solid var(--line);border-radius:12px;padding:12px"></div><p class="muted" style="font-size:12px">Any sections you have not configured can be completed later in the regular admin screens.</p>';
    }
    el("nqStartupBody").innerHTML = body;
    hydrate();
    if (key === "welcome") {
      el("nqCleanupPreview").onclick = previewCleanup;
      el("nqCleanupRun").onclick = runCleanup;
      el("nqStartupBody").querySelectorAll("[data-clean]").forEach(function (n) { n.onchange = function () { state.cleanup = Array.prototype.slice.call(el("nqStartupBody").querySelectorAll("[data-clean]:checked")).map(function (x) { return x.dataset.clean; }); state.draft.cleanupCategories = state.cleanup.slice(); saveDraft(); }; });
    }
    if (key === "teachers" || key === "students") bindRoster(key);
    if (key === "review") {
      var d = state.draft || {};
      el("nqStartupSummary").innerHTML = "<b>Site:</b> " + esc(d.identity && d.identity.name || "Not set") + "<br><b>Tagline:</b> " + esc(d.identity && d.identity.tagline || "Not set") + "<br><b>Courses:</b> " + ((d.catalog && d.catalog.courses || "").split("\n").filter(Boolean).length) + " draft rows<br><b>Packages:</b> " + ((d.catalog && d.catalog.packages || "").split("\n").filter(Boolean).length) + " draft rows<br><b>Cleanup:</b> " + (state.cleanup.length ? state.cleanup.join(", ") : "No data selected for deletion");
    }
  }
  function collectAndSave() {
    collect();
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(saveDraft, 500);
  }
  function saveDraft() {
    if (!token()) return Promise.reject(new Error("Please sign in again. Your session token is missing."));
    /* Recover the queue after a failed request, but propagate this save's error
       so navigation never pretends unsaved progress was stored. */
    saveQueue = saveQueue.catch(function () {}).then(function () {
      collect();
      say("nqStartupSaveState", "Saving progress…");
      return request("PATCH", "/api/startup-setup/", { currentStep: steps[state.step][0], completedSteps: state.completed, data: state.draft });
    }).then(function () {
      say("nqStartupSaveState", "Saved securely • " + new Date().toLocaleTimeString());
    }).catch(function (e) {
      say("nqStartupSaveState", "Could not save: " + e.message, true);
      throw e;
    });
    return saveQueue;
  }
  function openWizard(manual) {
    ensureUI();
    if (!token()) {
      alert("Your session has expired. Please sign in as an administrator and open the wizard again.");
      return;
    }
    say("nqStartupSaveState", "Loading setup progress…");
    request("GET", "/api/startup-setup/").then(function (r) {
      state.status = r.status || "not_started";
      state.draft = r.data || {};
      state.cleanup = state.draft.cleanupCategories || [];
      state.completed = r.completedSteps || [];
      var idx = steps.findIndex(function (s) { return s[0] === r.currentStep; });
      state.step = idx >= 0 ? idx : 0;
      opened = true;
      el("nqStartupModal").style.display = "block";
      render();
      if (manual) say("nqStartupSaveState", "Progress loaded from the server.");
    }).catch(function (e) {
      var message = e && e.message ? e.message : "Unknown server error";
      say("nqStartupSaveState", "Could not load startup setup: " + message, true);
      if (/404/.test(message)) {
        alert("The startup setup API is missing from the deployed backend (404). The backend must be redeployed from the latest main branch. Your saved setup data has not been changed.");
      } else if (/401|403/.test(message)) {
        alert("Access denied. Please sign in again with an administrator account.");
      } else {
        alert("Could not open the startup wizard: " + message);
      }
    });
  }
  function closeWizard() {
    collect();
    saveDraft().catch(function (e) {
      alert("Your progress could not be saved: " + e.message);
    }).finally(function () {
      el("nqStartupModal").style.display = "none";
      opened = false;
    });
  }
  function next() {
    collect();
    var key = steps[state.step][0];
    if (key === "identity" && !(state.draft.identity && state.draft.identity.name)) { alert("Please enter the website name."); return; }
    if (state.completed.indexOf(key) < 0) state.completed.push(key);
    saveDraft().then(function () {
      if (state.step < steps.length - 1) {
        state.step++;
        render();
        return saveDraft();
      }
      if (!confirm("Finish the NoorQuran startup wizard? You can reopen it from Settings.")) return;
      return request("POST", "/api/startup-setup/", { action: "complete" }).then(function () {
        state.status = "completed"; el("nqStartupModal").style.display = "none"; opened = false;
        alert("Startup setup completed. You can reopen the wizard from Admin → Settings.");
      });
    }).catch(function (e) {
      alert("Could not save or continue setup: " + e.message);
    });
  }
  function previewCleanup() {
    state.cleanup = Array.prototype.slice.call(el("nqStartupBody").querySelectorAll("[data-clean]:checked")).map(function (x) { return x.dataset.clean; });
    if (!state.cleanup.length) { say("nqCleanupStatus", "No categories selected."); return; }
    say("nqCleanupStatus", "Checking selected categories…");
    request("POST", "/api/startup-setup/", { action: "preview_cleanup", categories: state.cleanup }).then(function (r) {
      var lines = [];
      Object.keys(r.counts || {}).forEach(function (cat) { Object.keys(r.counts[cat]).forEach(function (k) { lines.push(esc(cat) + " / " + esc(k) + ": " + r.counts[cat][k]); }); });
      el("nqCleanupCounts").innerHTML = "<b>Total selected records: " + r.total + "</b><br>" + lines.join("<br>") + "<br><span class='muted'>Protected: admin accounts, site settings, legal pages and wizard progress.</span>";
      el("nqCleanupConfirm").classList.remove("hidden");
      say("nqCleanupStatus", "Preview ready. No data has been deleted.");
    }).catch(function (e) { say("nqCleanupStatus", e.message, true); });
  }
  function runCleanup() {
    if (val("nqCleanupPhrase") !== "DELETE TEST DATA") { say("nqCleanupStatus", "Confirmation phrase does not match.", true); return; }
    if (!confirm("Permanently delete data in the selected categories? This cannot be undone.")) return;
    request("POST", "/api/startup-setup/", { action: "cleanup", categories: state.cleanup, confirmation: val("nqCleanupPhrase") }).then(function (r) {
      say("nqCleanupStatus", "Deleted selected records. Admin accounts and core settings were kept.");
      el("nqCleanupCounts").textContent = JSON.stringify(r.deleted || {});
      el("nqCleanupConfirm").classList.add("hidden");
    }).catch(function (e) { say("nqCleanupStatus", e.message, true); });
  }
  function parseCSV(text) {
    var rows = [], row = [], field = "", quoted = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i], next = text[i + 1];
      if (ch === '"' && quoted && next === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = !quoted;
      else if (ch === "," && !quoted) { row.push(field.trim()); field = ""; }
      else if ((ch === "\n" || ch === "\r") && !quoted) {
        if (ch === "\r" && next === "\n") i++;
        row.push(field.trim()); if (row.some(Boolean)) rows.push(row); row = []; field = "";
      } else field += ch;
    }
    row.push(field.trim()); if (row.some(Boolean)) rows.push(row);
    if (rows.length < 2) return [];
    var heads = rows.shift().map(function (h) { return h.replace(/^\uFEFF/, "").trim().toLowerCase().replace(/[\s-]+/g, ""); });
    return rows.map(function (r) { var o = {}; heads.forEach(function (h, i) { o[h] = r[i] || ""; }); return o; });
  }
  function bindRoster(key) {
    var file = el("nqRosterFile"), preview = el("nqRosterPreview"), rows = [];
    file.onchange = function () {
      var f = file.files && file.files[0]; if (!f) return;
      el(key === "teachers" ? "nqTeacherFileName" : "nqStudentFileName");
      var reader = new FileReader();
      reader.onload = function () { rows = parseCSV(String(reader.result || "")); preview.textContent = rows.length + " rows detected. Columns: " + Object.keys(rows[0] || {}).join(", ") + (rows[0] ? " • Sample: " + Object.keys(rows[0]).slice(0, 4).map(function (k) { return k + "=" + rows[0][k]; }).join(" | ") : ""); };
      reader.readAsText(f);
    };
    el("nqRosterImport").onclick = function () {
      if (!rows.length) { say("nqRosterStatus", "Choose a valid CSV file first.", true); return; }
      if (val("nqImportPassword").length < 6) { say("nqRosterStatus", "Set a temporary password of at least 6 characters.", true); return; }
      var users = rows.map(function (r) {
        return {
          name: r.name || r.fullname || r.studentname || r.teachername,
          email: r.email || r.emailaddress || "",
          phone: r.phone || r.whatsapp || r.mobile || "",
          subject: r.subject || r.specialization || "",
          subjects: r.subjects || r.subject || "",
          experience: r.experience || r.exp || "",
          education: r.education || r.qualification || "",
          parentName: r.parentname || r.parent || "",
          course: r.course || r.coursename || "",
          age: r.age || "", gender: r.gender || ""
        };
      });
      say("nqRosterStatus", "Importing…");
      request("POST", "/api/startup-setup/", { action: "import_roster", role: key === "teachers" ? "teacher" : "student", password: val("nqImportPassword"), users: users })
        .then(function (r) { say("nqRosterStatus", "Created " + r.created + ", skipped " + r.skipped + ". Row errors: " + JSON.stringify(r.errors || [])); })
        .catch(function (e) { say("nqRosterStatus", e.message, true); });
    };
  }
  function applySiteData() {
    collect();
    var d = state.draft, i = d.identity || {}, c = d.contact || {}, l = d.legal || {};
    return request("PUT", "/api/settings/", {
      site: { brand: i.name || "", tagline: i.tagline || "" },
      contact: { whatsapp: c.whatsapp || "", display: c.phone || "", email: c.email || "", address: c.address || "", facebook: c.facebook || "", instagram: c.instagram || "", youtube: c.youtube || "", tiktok: c.tiktok || "" },
      site: { brand: i.name || "", tagline: i.tagline || "", logoUrl: i.logoUrl || "" }
    }).then(function () {
      var jobs = [];
      if (l.privacy || l.privacyAttachmentUrl) jobs.push(request("PUT", "/api/pages/privacy/", { title: "Privacy Policy", body: l.privacy, attachment_url: l.privacyAttachmentUrl || "" }));
      if (l.terms || l.termsAttachmentUrl) jobs.push(request("PUT", "/api/pages/terms/", { title: "Terms & Conditions", body: l.terms, attachment_url: l.termsAttachmentUrl || "" }));
      if (l.refund) jobs.push(request("PUT", "/api/pages/refund/", { title: "Fee & Refund Policy", body: l.refund }));
      return Promise.all(jobs);
    });
  }
  function createCatalog(kind) {
    collect();
    var d = state.draft.catalog || {};
    var path = kind === "courses" ? "/api/courses/" : "/api/packages/";
    return request("GET", path).then(function (existing) {
      var list = Array.isArray(existing) ? existing : (existing.courses || existing.packages || []);
      var known = {};
      list.forEach(function (x) { known[String(x.name || "").trim().toLowerCase()] = true; });
      var lines = (kind === "courses" ? (d.courses || "") : (d.packages || "")).split(/\r?\n/).filter(function (x) { return x.trim(); });
      return lines.reduce(function (promise, line) {
        return promise.then(function () {
          var p = line.split("|").map(function (x) { return x.trim(); });
          if (!p[0] || known[p[0].toLowerCase()]) return Promise.resolve();
          var payload;
          if (kind === "courses") payload = { name: p[0], desc: p[1] || "", level: p[2] || "", dur: p[3] || "", active: true };
          else {
            var price = Number(p[1] || 0), mins = Number(p[4] || 30);
            payload = { name: p[0], price: isFinite(price) ? price : 0, course: p[2] || "", days: p[3] || "", durationMin: isFinite(mins) ? mins : 30, active: true };
          }
          known[p[0].toLowerCase()] = true;
          return request("POST", path, payload);
        });
      }, Promise.resolve());
    });
  }
  var oldNext = next;
  next = function () {
    if (state.step === 5 || state.step === 6 || state.step === 7) {
      var key = steps[state.step][0];
      var work = key === "courses" || key === "packages" ? createCatalog(key) : key === "legal" ? applySiteData() : Promise.resolve();
      work.then(oldNext).catch(function (e) { alert("Could not save this section: " + e.message); });
    } else oldNext();
  };
  function boot() {
    ensureUI();
    var t = token();
    if (t && t !== lastToken) {
      lastToken = t;
      request("GET", "/api/startup-setup/").then(function (r) {
        if (r.status !== "completed" && !opened) openWizard(false);
      }).catch(function () {});
    }
    if (!t) lastToken = "";
  }
  document.addEventListener("DOMContentLoaded", function () {
    ensureUI();
    boot();
    window.setInterval(boot, 2500);
  });
  if (document.readyState !== "loading") { ensureUI(); boot(); window.setInterval(boot, 2500); }
})();