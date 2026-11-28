/**
 * AkademiX - Etkileşimli Ders Deneyimi Panosu
 * Ana uygulama betiği (index.html içinden ayrıldı)
 */
// 1. TEMA DEĞİŞTİRİCİ (KUSURSUZ VE ANINDA ÇALIŞAN TEMA)
function togglePortalTheme() {
  var html = document.documentElement;
  var cur = html.getAttribute("data-theme") || "light";
  var next = cur === "light" ? "dark" : "light";
  html.setAttribute("data-theme", next);
  localStorage.setItem("portal_theme", next);

  var btn = document.getElementById("theme-btn");
  if (btn) btn.innerHTML = next === "dark" ? "☀️ Aydınlık Mod" : "🌙 Karanlık Mod";
  showPortalToast("Tema: " + (next === "dark" ? "Karanlık Mod 🌙" : "Aydınlık Mod ☀️"));
}

function initTheme() {
  var saved = localStorage.getItem("portal_theme") || "light";
  document.documentElement.setAttribute("data-theme", saved);
  var btn = document.getElementById("theme-btn");
  if (btn) btn.innerHTML = saved === "dark" ? "☀️ Aydınlık Mod" : "🌙 Karanlık Mod";
}

// 2. AUTH & GİRİŞ / KAYIT YÖNETİMİ
var currentUser = null;
var DEFAULT_TASKS_HTML = "";

var DEMO_USERS = [
  { name: "İsmail Korkmaz", email: "ismail@ktu.edu.tr", studentNo: "444082", dept: "Yazılım Geliştirme", password: "123456" },
  { name: "Nilay Sezin Yalçın", email: "nilay@ktu.edu.tr", studentNo: "444090", dept: "Yazılım Geliştirme", password: "123456" },
  { name: "Oğuzhan İnce", email: "oguzhan@ktu.edu.tr", studentNo: "444083", dept: "Yazılım Geliştirme", password: "123456" },
  { name: "Onur Uzun", email: "onur@ktu.edu.tr", studentNo: "444101", dept: "Yazılım Geliştirme", password: "123456" }
];

function getUserStorageSuffix() {
  if (!currentUser || !currentUser.studentNo || String(currentUser.studentNo).trim() === "444082") {
    return "";
  }
  return "_" + String(currentUser.studentNo).trim().replace(/[^a-zA-Z0-9_-]/g, "");
}

function switchAuthTab(tab) {
  document.getElementById("tab-login").classList.toggle("active", tab === "login");
  document.getElementById("tab-register").classList.toggle("active", tab === "register");
  document.getElementById("form-login").style.display = tab === "login" ? "block" : "none";
  document.getElementById("form-register").style.display = tab === "register" ? "block" : "none";
  var errLog = document.getElementById("login-error-msg");
  if (errLog) errLog.style.display = "none";
  var errReg = document.getElementById("reg-error-msg");
  if (errReg) errReg.style.display = "none";
  var succReg = document.getElementById("reg-success-msg");
  if (succReg) succReg.style.display = "none";
}

function handleLogin(e) {
  if (e && e.preventDefault) e.preventDefault();
  var loginInput = document.getElementById("login-email") ? document.getElementById("login-email").value.trim() : "";
  var pass = document.getElementById("login-password") ? document.getElementById("login-password").value : "";
  var errEl = document.getElementById("login-error-msg");

  if (!loginInput || !pass) {
    if (errEl) {
      errEl.textContent = "❌ Lütfen e-posta/öğrenci no ve şifre alanlarını doldurunuz.";
      errEl.style.display = "block";
    }
    return false;
  }

  var users = [];
  try {
    users = JSON.parse(localStorage.getItem("portal_users_db") || "[]");
    if (!Array.isArray(users)) users = [];
  } catch (err) {
    users = [];
  }

  var lowerInput = loginInput.toLowerCase();
  var found = users.find(function(u) {
    return (u.email && u.email.toLowerCase() === lowerInput) ||
           (u.studentNo && String(u.studentNo).trim() === loginInput);
  });

  if (found) {
    if (found.password && found.password !== pass) {
      if (errEl) {
        errEl.textContent = "❌ Girilen e-posta/öğrenci no veya şifre hatalı! Lütfen bilgilerinizi kontrol ediniz.";
        errEl.style.display = "block";
      }
      return false;
    }
    currentUser = { name: found.name, email: found.email, studentNo: found.studentNo, dept: found.dept };
  } else {
    var demoFound = DEMO_USERS.find(function(u) {
      return u.email.toLowerCase() === lowerInput || u.studentNo === loginInput;
    });
    if (demoFound && demoFound.password === pass) {
      currentUser = { name: demoFound.name, email: demoFound.email, studentNo: demoFound.studentNo, dept: demoFound.dept };
    } else {
      if (errEl) {
        errEl.textContent = "❌ Girilen e-posta/öğrenci no veya şifre hatalı! (Demo: 444082 / 123456)";
        errEl.style.display = "block";
      }
      return false;
    }
  }

  if (errEl) errEl.style.display = "none";
  localStorage.setItem("portal_session_user", JSON.stringify(currentUser));
  restoreTasksFromStorage();
  launchPortalApp();
  showPortalToast("AkademiX'e hoş geldin, " + currentUser.name + "! 🚀");
  return true;
}

function handleRegister(e) {
  if (e && e.preventDefault) e.preventDefault();
  var no = document.getElementById("reg-no") ? document.getElementById("reg-no").value.trim() : "";
  var ad = document.getElementById("reg-ad") ? document.getElementById("reg-ad").value.trim() : "";
  var soyad = document.getElementById("reg-soyad") ? document.getElementById("reg-soyad").value.trim() : "";
  var dept = document.getElementById("reg-dept") ? document.getElementById("reg-dept").value.trim() : "Yazılım Geliştirme";
  var email = document.getElementById("reg-email") ? document.getElementById("reg-email").value.trim() : "";
  var pass = document.getElementById("reg-password") ? document.getElementById("reg-password").value : "";
  var errEl = document.getElementById("reg-error-msg");
  var succEl = document.getElementById("reg-success-msg");

  if (!no || !ad || !soyad || !email || pass.length < 6) {
    if (errEl) {
      errEl.style.display = "block";
      errEl.textContent = pass.length > 0 && pass.length < 6
        ? "❌ Şifreniz en az 6 karakter olmalıdır!"
        : "❌ Lütfen tüm zorunlu alanları eksiksiz doldurunuz!";
    }
    if (succEl) succEl.style.display = "none";
    return false;
  }

  if (errEl) errEl.style.display = "none";
  var newUserRecord = { name: ad + " " + soyad, email: email, studentNo: no, dept: dept, password: pass };
  currentUser = { name: newUserRecord.name, email: email, studentNo: no, dept: dept };

  var users = [];
  try {
    users = JSON.parse(localStorage.getItem("portal_users_db") || "[]");
    if (!Array.isArray(users)) users = [];
  } catch (err) {
    users = [];
  }
  users = users.filter(function(u) {
    return u.studentNo !== no && (!u.email || u.email.toLowerCase() !== email.toLowerCase());
  });
  users.push(newUserRecord);
  localStorage.setItem("portal_users_db", JSON.stringify(users));
  localStorage.setItem("portal_session_user", JSON.stringify(currentUser));

  if (succEl) succEl.style.display = "block";
  restoreTasksFromStorage();
  launchPortalApp();
  showPortalToast("Hesabın başarıyla oluşturuldu! Hoş geldin, " + currentUser.name + " 🎉");
  return true;
}

function logoutStudent() {
  localStorage.removeItem("portal_session_user");
  currentUser = null;

  // Giriş ekranına dön
  document.getElementById("auth-section").style.display = "flex";
  document.getElementById("student-portal-app").style.display = "none";

  // AI asistan giriş ekranında görünmeye devam eder ve mesaj havuzu sıfırlanır
  var aiW = document.querySelector(".ai-widget-wrapper");
  if (aiW) aiW.style.display = "block";
  toggleAiDrawer(false);
  var cont = document.getElementById("ai-messages-container");
  if (cont) cont.innerHTML = "";

  showPortalToast("Oturum güvenle kapatıldı.");
}

function launchPortalApp() {
  document.getElementById("auth-section").style.display = "none";
  document.getElementById("student-portal-app").style.display = "block";

  var aiWidget = document.querySelector(".ai-widget-wrapper");
  if (aiWidget) aiWidget.style.display = "block";
  var cont = document.getElementById("ai-messages-container");
  if (cont) cont.innerHTML = "";

  if (currentUser) {
    var elName = document.getElementById("user-display-name");
    if (elName) elName.textContent = currentUser.name;
  }
  updateAiProviderBadge();
  renderScheduleUI();
  renderAgnoUI();
  updateAllStats();
  renderPersonalNotes();
  renderTaskCards(currentCardsFilterWeek || "all");
}


// =========================================================================
// KTÜ AGNO VE ÇOKLU DERS HESAPLAMA SİSTEMİ (30 Kişi Kuralı & Değerlendirme Seçimi)
// =========================================================================
var AGNO_STORAGE_KEY = "akademix_agno_courses_v1";
var LEGACY_AGNO_STORAGE_KEY = "campusflow_agno_courses_v4";

function getAgnoStorageKey() {
  return AGNO_STORAGE_KEY + getUserStorageSuffix();
}

function resetGradeWizardForm() {
  var form = document.getElementById("form-grade-wizard");
  if (form) form.reset();
  ["vize", "final", "lab", "proje", "odev", "quiz"].forEach(function(t) {
    toggleWizInput(t);
  });
  toggleRelativeInputs();
  calcWizTotalWeight();
}

function openCourseGradeWizard() {
  document.getElementById("modal-grade-wizard").style.display = "flex";
  toggleRelativeInputs();
  calcWizTotalWeight();
}

function closeCourseGradeWizard() {
  document.getElementById("modal-grade-wizard").style.display = "none";
}

function toggleRelativeInputs() {
  var checked = document.querySelector('input[name="wiz-class-size"]:checked');
  var isGe30 = checked ? checked.value === "ge30" : true;
  var box = document.getElementById("wiz-relative-box");
  if (box) box.style.display = isGe30 ? "flex" : "none";
}

function toggleWizInput(type) {
  var cb = document.getElementById("wiz-cb-" + type);
  var wInput = document.getElementById("wiz-w-" + type);
  var sInput = document.getElementById("wiz-s-" + type);
  if (!cb || !wInput || !sInput) return;

  wInput.disabled = !cb.checked;
  sInput.disabled = !cb.checked;
  sInput.required = cb.checked;
  calcWizTotalWeight();
}

function calcWizTotalWeight() {
  var types = ["vize", "final", "lab", "proje", "odev", "quiz"];
  var sum = 0;
  types.forEach(function(t) {
    var cb = document.getElementById("wiz-cb-" + t);
    if (cb && cb.checked) {
      sum += (parseFloat(document.getElementById("wiz-w-" + t).value) || 0);
    }
  });

  var txt = document.getElementById("wiz-total-weight-text");
  if (txt) {
    txt.textContent = "%" + sum + (sum === 100 ? " (Tam)" : " (Hedef: %100)");
    txt.style.color = sum === 100 ? "var(--success)" : "var(--warning)";
  }
}

function getAgnoCourses() {
  try {
    var key = getAgnoStorageKey();
    var d = localStorage.getItem(key);
    if (!d && getUserStorageSuffix() === "") {
      d = localStorage.getItem(LEGACY_AGNO_STORAGE_KEY);
    }
    var parsed = d ? JSON.parse(d) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch(e) { return []; }
}

function saveAgnoCourses(list) {
  try {
    localStorage.setItem(getAgnoStorageKey(), JSON.stringify(list));
  } catch(e) {
    console.warn("AGNO dersleri kaydedilemedi:", e);
  }
}

function submitCourseGradeWizard(e) {
  e.preventDefault();
  var name = document.getElementById("wiz-course-name").value.trim();
  var credit = parseFloat(document.getElementById("wiz-course-credit").value) || 1;
  var isGe30 = document.querySelector('input[name="wiz-class-size"]:checked').value === "ge30";
  var classAvg = parseFloat(document.getElementById("wiz-class-avg").value) || 55;

  var types = ["vize", "final", "lab", "proje", "odev", "quiz"];
  var totalWeight = 0;
  var weightedSum = 0;
  var finalScore = null;

  types.forEach(function(t) {
    var cb = document.getElementById("wiz-cb-" + t);
    if (cb && cb.checked) {
      var w = parseFloat(document.getElementById("wiz-w-" + t).value) || 0;
      var s = parseFloat(document.getElementById("wiz-s-" + t).value) || 0;
      totalWeight += w;
      weightedSum += (s * w);

      if (t === "final") {
        finalScore = s;
      }
    }
  });

  if (totalWeight <= 0) {
    showPortalToast("⚠️ Lütfen en az bir değerlendirme bileşeni seçin!");
    return;
  }

  var avg = Math.round((weightedSum / totalWeight) * 10) / 10;
  var gradeResult = calculateKtuLetter(avg, finalScore, isGe30, classAvg);

  var courseObj = {
    id: "c-" + Date.now(),
    name: name,
    credit: credit,
    score: avg,
    letter: gradeResult.letter,
    gpa: gradeResult.gpa,
    isRelative: isGe30
  };

  var list = getAgnoCourses();
  list.push(courseObj);
  saveAgnoCourses(list);

  renderAgnoUI();
  closeCourseGradeWizard();
  resetGradeWizardForm();
  showPortalToast(name + " dersi ve notu başarıyla eklendi! 🎓");
}

// KTÜ 30 Kişi Kuralı ve Harf Notu Skalası
function calculateKtuLetter(score, finalScore, isGe30, classAvg) {
  // KTÜ Final Barajı: Final < 50 ise doğrudan FF
  if (finalScore !== null && finalScore !== undefined && finalScore < 50) {
    return { letter: "FF", gpa: 0.0, statusDesc: "❌ Başarısız (KTÜ Final 50 Barajı Altı!)" };
  }

  // 1. Durum: Sınıf < 30 Kişi (Mutlak Değerlendirme Sistemi)
  if (!isGe30) {
    if (score >= 90) return { letter: "AA", gpa: 4.0, statusDesc: "🌟 Mükemmel (Geçti)" };
    if (score >= 80) return { letter: "BA", gpa: 3.5, statusDesc: "🎉 Çok İyi (Geçti)" };
    if (score >= 75) return { letter: "BB", gpa: 3.0, statusDesc: "✅ İyi (Geçti)" };
    if (score >= 70) return { letter: "CB", gpa: 2.5, statusDesc: "✅ Orta-İyi (Geçti)" };
    if (score >= 60) return { letter: "CC", gpa: 2.0, statusDesc: "✅ Orta (Geçti)" };
    if (score >= 50) return { letter: "DC", gpa: 1.5, statusDesc: "⚠️ Koşullu Geçer" };
    if (score >= 40) return { letter: "DD", gpa: 1.0, statusDesc: "⚠️ Koşullu Geçer" };
    return { letter: "FF", gpa: 0.0, statusDesc: "❌ Başarısız (Kaldı)" };
  }

  // 2. Durum: Sınıf >= 30 Kişi (Bağıl Değerlendirme / Çan Eğrisi)
  var diff = score - classAvg;
  if (diff >= 25 || score >= 88) return { letter: "AA", gpa: 4.0, statusDesc: "🌟 Mükemmel (Geçti)" };
  if (diff >= 18 || score >= 80) return { letter: "BA", gpa: 3.5, statusDesc: "🎉 Çok İyi (Geçti)" };
  if (diff >= 10 || score >= 72) return { letter: "BB", gpa: 3.0, statusDesc: "✅ İyi (Geçti)" };
  if (diff >= 3  || score >= 65) return { letter: "CB", gpa: 2.5, statusDesc: "✅ Orta-İyi (Geçti)" };
  if (diff >= -5 || score >= 55) return { letter: "CC", gpa: 2.0, statusDesc: "✅ Orta (Geçti)" };
  if (diff >= -12 || score >= 48) return { letter: "DC", gpa: 1.5, statusDesc: "⚠️ Koşullu Geçer" };
  if (diff >= -20 || score >= 40) return { letter: "DD", gpa: 1.0, statusDesc: "⚠️ Koşullu Geçer" };
  return { letter: "FF", gpa: 0.0, statusDesc: "❌ Başarısız (Kaldı)" };
}

function deleteAgnoCourse(index) {
  var list = getAgnoCourses();
  list.splice(index, 1);
  saveAgnoCourses(list);
  renderAgnoUI();
  showPortalToast("Ders kaldırıldı.");
}

function renderAgnoUI() {
  var tbody = document.getElementById("agno-courses-tbody");
  var emptyAlert = document.getElementById("agno-empty-alert");
  var valDisplay = document.getElementById("agno-display-val");
  var creditsDisplay = document.getElementById("agno-total-credits");
  var honorStatus = document.getElementById("agno-honor-status");

  if (!tbody) return;
  tbody.innerHTML = "";

  var list = getAgnoCourses();

  if (list.length === 0) {
    if (emptyAlert) emptyAlert.style.display = "block";
    if (valDisplay) valDisplay.textContent = "0.00";
    if (creditsDisplay) creditsDisplay.textContent = "0";
    if (honorStatus) {
      honorStatus.textContent = "Ders ekleyin";
      honorStatus.style.color = "var(--text-muted)";
    }
    return;
  }
  if (emptyAlert) emptyAlert.style.display = "none";

  var totalCredits = 0;
  var weightedGpaSum = 0;

  list.forEach(function(c, idx) {
    var credit = parseFloat(c.credit) || 0;
    var score = (c.score !== undefined && c.score !== null) ? c.score : (c.avg !== undefined ? c.avg : 0);
    var gpa = (c.gpa !== undefined && c.gpa !== null) ? parseFloat(c.gpa) : (c.point !== undefined ? parseFloat(c.point) : 0);
    if (isNaN(gpa)) gpa = 0;

    totalCredits += credit;
    weightedGpaSum += (gpa * credit);

    var tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <strong>${escapeAiHtml(c.name)}</strong>
        <div style="font-size:0.7rem; color:var(--text-muted);">${c.isRelative ? "Bağıl (≥30)" : "Mutlak (<30)"}</div>
      </td>
      <td>${escapeAiHtml(credit)} AKTS</td>
      <td>${escapeAiHtml(score)}</td>
      <td><strong style="color:var(--primary); font-size:0.95rem;">${escapeAiHtml(c.letter)}</strong> <span style="font-size:0.75rem; color:var(--text-muted);">(${gpa.toFixed(1)})</span></td>
      <td>
        <button type="button" class="btn-agno-delete" aria-label="Dersi sil: ${escapeAiHtml(c.name)}" style="background:none; border:none; color:var(--danger); cursor:pointer; font-size:1.1rem;" title="Sil">×</button>
      </td>
    `;
    var delBtn = tr.querySelector(".btn-agno-delete");
    if (delBtn) {
      delBtn.addEventListener("click", function() { deleteAgnoCourse(idx); });
    }
    tbody.appendChild(tr);
  });

  var agno = totalCredits > 0 ? (weightedGpaSum / totalCredits) : 0;
  agno = Math.round(agno * 100) / 100;

  valDisplay.textContent = agno.toFixed(2);
  creditsDisplay.textContent = totalCredits;

  if (agno >= 3.50) {
    honorStatus.textContent = "🏆 Yüksek Onur Öğrencisi";
    honorStatus.style.color = "var(--success)";
  } else if (agno >= 3.00) {
    honorStatus.textContent = "🎖️ Onur Öğrencisi";
    honorStatus.style.color = "var(--primary)";
  } else if (agno >= 2.00) {
    honorStatus.textContent = "✓ Başarılı";
    honorStatus.style.color = "var(--success)";
  } else {
    honorStatus.textContent = "⚠️ Sınamalı / Koşullu Durum";
    honorStatus.style.color = "var(--danger)";
  }
}

// 4. KULLANICI DERS PROGRAMI YÖNETİMİ
var SCH_KEY = "akademix_schedule_items_v1";
var LEGACY_SCH_KEY = "campusflow_schedule_items_v3";

function getScheduleStorageKey() {
  return SCH_KEY + getUserStorageSuffix();
}

function toggleAddCourseForm() {
  var f = document.getElementById("course-add-form");
  if (!f) return;
  f.style.display = f.style.display === "none" ? "block" : "none";
}

function getSchedule() {
  try {
    var key = getScheduleStorageKey();
    var d = localStorage.getItem(key);
    if (!d && getUserStorageSuffix() === "") {
      d = localStorage.getItem(LEGACY_SCH_KEY);
    }
    var parsed = d ? JSON.parse(d) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch(e) { return []; }
}

function saveSchedule(list) {
  try {
    localStorage.setItem(getScheduleStorageKey(), JSON.stringify(list));
  } catch(e) {
    console.warn("Ders programı kaydedilemedi:", e);
  }
}

function renderScheduleUI() {
  var tbody = document.getElementById("schedule-table-body");
  var emptyAlert = document.getElementById("schedule-empty-alert");
  if (!tbody) return;
  var list = getSchedule();
  tbody.innerHTML = "";

  if (list.length === 0) {
    if (emptyAlert) emptyAlert.style.display = "block";
    return;
  }
  if (emptyAlert) emptyAlert.style.display = "none";

  list.forEach(function(item, idx) {
    var tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${escapeAiHtml(item.day)}</strong></td>
      <td style="font-size:0.8rem;">${escapeAiHtml(item.time)}</td>
      <td><strong>${escapeAiHtml(item.name)}</strong></td>
      <td><span style="background:var(--bg-hover); padding:0.2rem 0.5rem; border-radius:4px; font-size:0.8rem; font-weight:700;">${escapeAiHtml(item.room)}</span></td>
      <td><button type="button" class="btn-schedule-delete" aria-label="Dersi sil: ${escapeAiHtml(item.name)}" style="background:none; border:none; cursor:pointer; font-size:1.1rem; color:var(--danger);" title="Sil">×</button></td>
    `;
    var delBtn = tr.querySelector(".btn-schedule-delete");
    if (delBtn) {
      delBtn.addEventListener("click", function() { deleteCourse(idx); });
    }
    tbody.appendChild(tr);
  });
}

function submitNewCourse(e) {
  e.preventDefault();
  var day = document.getElementById("course-day").value;
  var time = document.getElementById("course-time").value.trim();
  var name = document.getElementById("course-name").value.trim();
  var room = document.getElementById("course-room").value.trim();

  if (time && name && room) {
    var list = getSchedule();
    list.push({ day: day, time: time, name: name, room: room });
    saveSchedule(list);
    renderScheduleUI();
    document.getElementById("course-add-form").reset();
    toggleAddCourseForm();
    showPortalToast("Ders programa eklendi! 📅");
  }
}

function deleteCourse(idx) {
  var list = getSchedule();
  list.splice(idx, 1);
  saveSchedule(list);
  renderScheduleUI();
  showPortalToast("Ders silindi.");
}

// 5. GÖREV YÖNETİMİ & İLERLEME
function escapeAiHtml(text) {
  if (text === null || text === undefined) return "";
  var map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
  return String(text).replace(/[&<>"']/g, function(m) { return map[m]; });
}

function escapeAiQuotes(text) {
  if (text === null || text === undefined) return "";
  return String(text).replace(/'/g, "\\'");
}

function toggleTaskStatus(chk) {
  var row = chk.closest(".task-row");
  if (!row) return;
  var isDone = chk.checked;
  row.classList.toggle("completed", isDone);
  row.setAttribute("data-status", isDone ? "completed" : "in-progress");
  updateAllStats();
  filterTasks();
  renderTaskCards(currentCardsFilterWeek || "all");
  showPortalToast(isDone ? "Görev tamamlandı! 🎉" : "Görev devam ediyor durumuna alındı.");
}

// =========================================================================
// DİNAMİK GÖREV KARTLARI VE SİLME/EKLEME MOTORU
// =========================================================================
var currentCardsFilterWeek = "all";
var isTaskCardsPanelOpen = false;

function updateTaskCardsCounter() {
  var rows = document.querySelectorAll(".task-row");
  var totalCount = rows.length;

  var btn = document.getElementById("btn-toggle-task-cards");
  if (btn) {
    if (isTaskCardsPanelOpen) {
      btn.innerHTML = '▲ Görev Kartlarını Kapat (<span id="cards-count-badge">' + totalCount + '</span>)';
    } else {
      btn.innerHTML = '📋 Görev Kartlarını Aç (<span id="cards-count-badge">' + totalCount + '</span>) ▼';
    }
  }

  var badgeAll = document.getElementById("badge-all-cards");
  if (badgeAll) badgeAll.textContent = totalCount;

  ['1', '2', '3', '4'].forEach(function(w) {
    var wCount = document.querySelectorAll('.task-row[data-week="' + w + '"]').length;
    var wBtn = document.getElementById('cards-filter-btn-' + w);
    if (wBtn) {
      wBtn.textContent = w + ". Hafta (" + wCount + ")";
    }
  });
}

function toggleTaskCardsPanel(forceState) {
  if (typeof forceState === "boolean") {
    isTaskCardsPanelOpen = forceState;
  } else {
    isTaskCardsPanelOpen = !isTaskCardsPanelOpen;
  }

  var panel = document.getElementById("task-cards-collapsible");
  if (!panel) return;

  if (isTaskCardsPanelOpen) {
    panel.style.display = "block";
    updateTaskCardsCounter();
    renderTaskCards(currentCardsFilterWeek || "all");
    panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  } else {
    panel.style.display = "none";
    updateTaskCardsCounter();
  }
}

function filterTaskCards(week, btn) {
  currentCardsFilterWeek = week || "all";
  document.querySelectorAll("#cards-filter-bar .btn-filter-tag").forEach(function(b) {
    b.classList.remove("active");
  });
  if (btn) {
    btn.classList.add("active");
  } else {
    var targetBtn = document.getElementById(week === "all" ? "cards-filter-btn-all" : "cards-filter-btn-" + week);
    if (targetBtn) targetBtn.classList.add("active");
  }
  renderTaskCards(currentCardsFilterWeek);
}

var taskIdCounter = 1;
function ensureTaskRowIds() {
  document.querySelectorAll("#tasks-list-container .task-row").forEach(function(r) {
    if (!r.getAttribute("data-task-id")) {
      r.setAttribute("data-task-id", "task-" + (taskIdCounter++));
    }
  });
}

function renderTaskCards(weekFilter) {
  if (!weekFilter) weekFilter = currentCardsFilterWeek || "all";
  currentCardsFilterWeek = weekFilter;

  var grid = document.getElementById("task-cards-grid");
  if (!grid) return;
  grid.innerHTML = "";

  ensureTaskRowIds();
  var rows = document.querySelectorAll(".task-row");
  var matchedCount = 0;

  rows.forEach(function(r, idx) {
    var w = String(r.getAttribute("data-week") || "1").trim();
    if (weekFilter !== "all" && weekFilter !== w) {
      return;
    }
    matchedCount++;

    var taskId = r.getAttribute("data-task-id");
    var isDone = r.classList.contains("completed") || r.getAttribute("data-status") === "completed";
    var priority = r.getAttribute("data-priority") || "Orta";
    var titleEl = r.querySelector(".task-title");
    var title = titleEl ? titleEl.textContent.trim() : ("Görev " + (idx + 1));
    var descEl = r.querySelector(".task-desc");
    var desc = descEl ? descEl.textContent.trim() : "";

    var card = document.createElement("div");
    card.className = "task-card-item" + (isDone ? " completed" : "");
    card.setAttribute("data-week", w);
    card.setAttribute("data-priority", priority);
    card.setAttribute("data-task-id", taskId);
    card.setAttribute("data-task-title", title);

    var pBadgeClass = priority === "Yüksek" ? "badge-p-high" : (priority === "Düşük" ? "badge-p-low" : "badge-p-mid");

    card.innerHTML = `
      <div class="task-card-top">
        <div class="task-card-badges">
          <span class="mini-badge">${escapeAiHtml(w)}. Hafta</span>
          <span class="mini-badge ${pBadgeClass}">${escapeAiHtml(priority)}</span>
        </div>
        <button class="btn-task-delete" type="button" title="Görevi Sil" aria-label="Görevi sil: ${escapeAiHtml(title)}">🗑️</button>
      </div>
      <div>
        <h4 class="task-card-title">${escapeAiHtml(title)}</h4>
        <p class="task-card-desc">${escapeAiHtml(desc)}</p>
      </div>
      <div class="task-card-footer">
        <label class="task-card-status-label" style="cursor:pointer; display:flex; align-items:center; gap:0.4rem;">
          <input type="checkbox" class="task-card-checkbox" ${isDone ? 'checked' : ''} />
          <span class="task-card-status-text" style="font-size:0.8rem; font-weight:600; color:${isDone ? 'var(--success)' : 'var(--text-muted)'};">${isDone ? '✅ Tamamlandı' : '⏳ Devam Ediyor'}</span>
        </label>
        <button class="btn-action btn-action-focus" style="font-size:0.75rem; padding:0.25rem 0.55rem;" type="button">Listede Gör ↓</button>
      </div>
    `;

    // Doğrudan benzersiz taskId üzerinden olay dinleyicileri
    var delBtn = card.querySelector(".btn-task-delete");
    if (delBtn) {
      delBtn.addEventListener("click", function(e) {
        e.stopPropagation();
        deleteTaskById(taskId);
      });
    }

    var chk = card.querySelector(".task-card-checkbox");
    if (chk) {
      chk.addEventListener("change", function() {
        toggleTaskFromCardById(taskId, this.checked);
      });
    }

    var focusBtn = card.querySelector(".btn-action-focus");
    if (focusBtn) {
      focusBtn.addEventListener("click", function(e) {
        e.stopPropagation();
        focusTaskInListById(taskId);
      });
    }

    grid.appendChild(card);
  });

  if (matchedCount === 0) {
    grid.innerHTML = '<div style="grid-column: 1 / -1; text-align:center; padding:2.5rem 1rem; color:var(--text-muted); font-size:0.92rem; background:var(--bg-surface); border-radius:var(--radius-md); border:1px dashed var(--border-color);">Bu hafta veya kriter için henüz görev bulunmuyor.</div>';
  }

  updateTaskCardsCounter();
}

function findTaskRowById(taskId) {
  var rows = document.querySelectorAll("#tasks-list-container .task-row");
  for (var i = 0; i < rows.length; i++) {
    if (rows[i].getAttribute("data-task-id") === taskId) return rows[i];
  }
  return null;
}

function toggleTaskFromCardById(taskId, isChecked) {
  var row = findTaskRowById(taskId);
  if (!row) return;
  var chk = row.querySelector(".task-checkbox-input");
  if (chk) chk.checked = isChecked;
  row.classList.toggle("completed", isChecked);
  row.setAttribute("data-status", isChecked ? "completed" : "in-progress");
  updateAllStats();
  filterTasks();
  renderTaskCards(currentCardsFilterWeek || "all");
  showPortalToast(isChecked ? "Görev tamamlandı! 🎉" : "Görev devam ediyor durumuna alındı.");
}

function toggleTaskFromCard(taskTitle, isChecked) {
  var cleanTarget = normalizeTrSearch(taskTitle).trim();
  var rows = document.querySelectorAll(".task-row");
  for (var i = 0; i < rows.length; i++) {
    var t = rows[i].querySelector(".task-title");
    if (t && normalizeTrSearch(t.textContent).trim() === cleanTarget) {
      toggleTaskFromCardById(rows[i].getAttribute("data-task-id"), isChecked);
      return;
    }
  }
}

function focusTaskInListById(taskId) {
  var row = findTaskRowById(taskId);
  if (!row) return;
  row.style.display = "flex";
  row.scrollIntoView({ behavior: "smooth", block: "center" });
  row.classList.add("task-focus-glow");
  setTimeout(function() { row.classList.remove("task-focus-glow"); }, 2400);
}

function focusTaskInList(taskTitle) {
  var cleanTarget = normalizeTrSearch(taskTitle).trim();
  var rows = document.querySelectorAll(".task-row");
  for (var i = 0; i < rows.length; i++) {
    var t = rows[i].querySelector(".task-title");
    if (t && normalizeTrSearch(t.textContent).trim() === cleanTarget) {
      focusTaskInListById(rows[i].getAttribute("data-task-id"));
      return;
    }
  }
}

// GÖREV SİLME FONKSİYONLARI
function deleteTaskRow(btn) {
  var row = btn.closest(".task-row");
  if (row) {
    var title = row.querySelector(".task-title") ? row.querySelector(".task-title").textContent.trim() : "Görev";
    row.remove();
    updateAllStats();
    filterTasks();
    renderTaskCards(currentCardsFilterWeek || "all");
    showPortalToast("'" + title + "' görevi silindi! 🗑️");
  }
}

function deleteTaskById(taskId) {
  var row = findTaskRowById(taskId);
  if (!row) return false;
  var title = row.querySelector(".task-title") ? row.querySelector(".task-title").textContent.trim() : "Görev";
  row.remove();
  updateAllStats();
  filterTasks();
  renderTaskCards(currentCardsFilterWeek || "all");
  showPortalToast("'" + title + "' görevi silindi! 🗑️");
  return true;
}

function deleteTaskByTitle(taskTitle) {
  var rows = Array.prototype.slice.call(document.querySelectorAll("#tasks-list-container .task-row"));
  var cleanTarget = normalizeTrSearch(taskTitle).trim();
  if (!cleanTarget) return false;

  // Önce birebir eşleşme ara; yoksa yalnızca ilk kısmi eşleşmeyi sil (toplu yanlış silmeyi önler)
  var targetRow = rows.find(function(r) {
    var t = r.querySelector(".task-title");
    return t && normalizeTrSearch(t.textContent).trim() === cleanTarget;
  });
  if (!targetRow) {
    targetRow = rows.find(function(r) {
      var t = r.querySelector(".task-title");
      return t && normalizeTrSearch(t.textContent).trim().includes(cleanTarget);
    });
  }

  if (targetRow) {
    var removedTitle = targetRow.querySelector(".task-title") ? targetRow.querySelector(".task-title").textContent.trim() : taskTitle;
    targetRow.remove();
    updateAllStats();
    filterTasks();
    renderTaskCards(currentCardsFilterWeek || "all");
    showPortalToast("'" + removedTitle + "' görevi silindi! 🗑️");
    return true;
  }
  return false;
}

// =========================================================================
// GÖREV KALICILIĞI (localStorage) - Issue #2
// Görev listesi her değişiklikte kaydedilir, sayfa açılışında geri yüklenir.
// =========================================================================
var TASKS_STORAGE_KEY = "akademix_tasks_v1";
var tasksRestored = false; // Geri yükleme bitmeden kayıt yapılıp veri ezilmesin

function getTasksStorageKey() {
  return TASKS_STORAGE_KEY + getUserStorageSuffix();
}

// Ekrandaki görev satırlarını düz veri nesnelerine çevirir
function readTasksFromDom() {
  ensureTaskRowIds();
  var list = [];
  document.querySelectorAll("#tasks-list-container .task-row").forEach(function(r) {
    var badges = r.querySelectorAll(".task-badges .mini-badge");
    var titleEl = r.querySelector(".task-title");
    var descEl = r.querySelector(".task-desc");
    list.push({
      id: r.getAttribute("data-task-id") || ("task-" + (taskIdCounter++)),
      title: titleEl ? titleEl.textContent.trim() : "",
      desc: descEl ? descEl.textContent.trim() : "",
      week: r.getAttribute("data-week") || "1",
      priority: r.getAttribute("data-priority") || "Orta",
      category: badges[1] ? badges[1].textContent.trim() : "Genel",
      status: r.getAttribute("data-status") === "completed" ? "completed" : "in-progress"
    });
  });
  return list;
}

function saveTasksToStorage() {
  if (!tasksRestored) return;
  try {
    localStorage.setItem(getTasksStorageKey(), JSON.stringify(readTasksFromDom()));
  } catch (e) {
    // Kota dolu veya gizli pencere: uygulama çalışmaya devam eder, kullanıcı uyarılır
    console.error("Görevler kaydedilemedi:", e);
    setTimeout(function() {
      showPortalToast("⚠️ Görevler tarayıcıya kaydedilemedi. Değişiklikler yenilemede kaybolabilir.");
    }, 50);
  }
}

function loadTasksFromStorage() {
  try {
    var raw = localStorage.getItem(getTasksStorageKey());
    if (!raw) return null;
    var data = JSON.parse(raw);
    if (!Array.isArray(data)) return null;
    // Geçersiz kayıtları ayıkla
    return data.filter(function(t) { return t && typeof t.title === "string" && t.title.trim() !== ""; });
  } catch (e) {
    console.error("Kayıtlı görevler okunamadı, varsayılan görevler kullanılacak:", e);
    return null;
  }
}

// Tek bir görev satırı (DOM öğesi) oluşturur
function buildTaskRow(task) {
  var week = String(task.week || "2");
  var priority = task.priority || "Orta";
  var category = task.category || "Genel";
  var isDone = task.status === "completed";
  var taskId = task.id || ("task-" + Date.now() + "-" + (taskIdCounter++));

  var row = document.createElement("div");
  row.className = "task-row" + (isDone ? " completed" : "");
  row.setAttribute("data-task-id", taskId);
  row.setAttribute("data-week", week);
  row.setAttribute("data-status", isDone ? "completed" : "in-progress");
  row.setAttribute("data-priority", priority);

  var pBadgeClass = priority === "Yüksek" ? "badge-p-high" : (priority === "Orta" ? "badge-p-mid" : "");

  row.innerHTML = `
    <input type="checkbox" class="task-checkbox-input" aria-label="Tamamlandı olarak işaretle: ${escapeAiHtml(task.title)}" ${isDone ? "checked" : ""} onchange="toggleTaskStatus(this)" />
    <div class="task-body">
      <div class="task-badges">
        <span class="mini-badge">${escapeAiHtml(week)}. Hafta</span>
        <span class="mini-badge">${escapeAiHtml(category)}</span>
        <span class="mini-badge ${pBadgeClass}">${escapeAiHtml(priority)} Öncelik</span>
      </div>
      <div class="task-title">${escapeAiHtml(task.title)}</div>
      <div class="task-desc">${escapeAiHtml(task.desc || "")}</div>
    </div>
    <button class="btn-task-delete" onclick="deleteTaskRow(this)" title="Görevi Sil" aria-label="Görevi sil: ${escapeAiHtml(task.title)}">🗑️</button>
  `;
  return row;
}

// Kayıtlı görev varsa listeyi onlarla yeniden kurar; yoksa varsayılan görevleri yükler
function restoreTasksFromStorage() {
  var saved = loadTasksFromStorage();
  var container = document.getElementById("tasks-list-container");
  if (container) {
    if (saved) {
      container.innerHTML = "";
      saved.forEach(function(t) { container.appendChild(buildTaskRow(t)); });
    } else if (DEFAULT_TASKS_HTML) {
      container.innerHTML = DEFAULT_TASKS_HTML;
    }
    ensureTaskRowIds();
  }
  tasksRestored = true;
}

// YENİ GÖREV DOĞRUDAN EKLEME (UI & AI ÇAĞRISI)
function addNewTaskDirectly(title, desc, week, priority, category) {
  var cleanTitle = String(title || "").trim();
  if (!cleanTitle) return false;
  var container = document.getElementById("tasks-list-container");
  var newRow = buildTaskRow({
    title: cleanTitle,
    desc: desc || "Öğrenci tarafından tanımlanan mini etkinlik.",
    week: week || "2",
    priority: priority || "Yüksek",
    category: category || "Geliştirme",
    status: "in-progress"
  });

  container.prepend(newRow);
  updateAllStats();
  filterTasks();
  renderTaskCards(currentCardsFilterWeek || "all");

  // Göreve kaydır ve parlat
  newRow.scrollIntoView({ behavior: "smooth", block: "center" });
  newRow.classList.add("task-focus-glow");
  setTimeout(function() { newRow.classList.remove("task-focus-glow"); }, 2400);

  showPortalToast("'" + cleanTitle + "' görevi başarıyla eklendi! ✨");
  return true;
}

function updateWeekSummaryCards() {
  var cards = document.querySelectorAll("#weeks-modules-grid .week-card");
  cards.forEach(function(card, idx) {
    var wNo = String(idx + 1);
    var weekRows = document.querySelectorAll('#tasks-list-container .task-row[data-week="' + wNo + '"]');
    var total = weekRows.length;
    var done = 0;
    weekRows.forEach(function(r) {
      if (r.classList.contains("completed") || r.getAttribute("data-status") === "completed") done++;
    });

    var badge = card.querySelector(".badge-status");
    if (badge) {
      badge.classList.remove("badge-done", "badge-active", "badge-future");
      if (total > 0 && done === total) {
        badge.classList.add("badge-done");
        badge.textContent = wNo + ". Hafta • Tamamlandı";
      } else if (done > 0) {
        badge.classList.add("badge-active");
        badge.textContent = wNo + ". Hafta • Devam Ediyor";
      } else {
        badge.classList.add("badge-future");
        badge.textContent = wNo + ". Hafta • Planlandı";
      }
    }

    var footer = card.querySelector(".week-card-footer");
    if (footer) {
      var topicCount = (WEEK_MODAL_DATA[idx + 1] && WEEK_MODAL_DATA[idx + 1].topics) ? WEEK_MODAL_DATA[idx + 1].topics.length : 4;
      footer.textContent = topicCount + " Hedef • " + done + "/" + total + " Görev Tamamlandı →";
    }
  });
}

function updateAllStats() {
  var rows = document.querySelectorAll(".task-row");
  var total = rows.length;
  var done = 0;
  var pending = 0;
  var high = 0;

  rows.forEach(function(r) {
    var isDone = r.classList.contains("completed") || r.getAttribute("data-status") === "completed";
    if (isDone) done++;
    else pending++;

    if (r.getAttribute("data-priority") === "Yüksek" && !isDone) high++;
  });

  var pct = total > 0 ? Math.round((done / total) * 100) : 0;
  var fillEl = document.getElementById("portal-progress-fill");
  if (fillEl) fillEl.style.width = pct + "%";
  var valEl = document.getElementById("progress-val-text");
  if (valEl) valEl.textContent = "%" + pct;

  var updateEl = document.getElementById("progress-update-time");
  if (updateEl) {
    var now = new Date();
    updateEl.textContent = "Son Güncelleme: " + now.toLocaleDateString("tr-TR") + " " + now.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
  }

  var elTotal = document.getElementById("stat-total-tasks");
  if (elTotal) elTotal.textContent = total;
  var elDone = document.getElementById("stat-done-tasks");
  if (elDone) elDone.textContent = done;
  var elPending = document.getElementById("stat-pending-tasks");
  if (elPending) elPending.textContent = pending;
  var elHigh = document.getElementById("stat-high-tasks");
  if (elHigh) elHigh.textContent = high;

  updateWeekSummaryCards();
  updateTaskCardsCounter();
  saveTasksToStorage();
}

var taskStatusFilter = "all";
function setTaskStatusFilter(status, btn) {
  taskStatusFilter = status;
  document.querySelectorAll(".filter-btn-group .btn-filter-tag").forEach(function(b) {
    b.classList.remove("active");
  });
  if (btn) btn.classList.add("active");
  filterTasks();
}

function filterByStatCard(type) {
  var btn = null;
  if (type === 'all') {
    btn = document.getElementById("btn-filter-all");
  } else if (type === 'completed') {
    btn = document.getElementById("btn-filter-completed");
  } else if (type === 'in-progress') {
    btn = document.getElementById("btn-filter-in-progress");
  } else if (type === 'high-priority') {
    btn = document.getElementById("btn-filter-high");
  }
  setTaskStatusFilter(type, btn);

  // Smooth scroll to tasks section
  var sec = document.getElementById("tasks-section");
  if (sec) {
    sec.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

// Türkçe karakter duyarlı (İ/i, I/ı) arama metni normalleştirici (Issue #6)
function normalizeTrSearch(str) {
  return String(str || "")
    .replace(/İ/g, "i")
    .replace(/I/g, "ı")
    .replace(/Ç/g, "ç")
    .replace(/Ğ/g, "ğ")
    .replace(/Ö/g, "ö")
    .replace(/Ş/g, "ş")
    .replace(/Ü/g, "ü")
    .toLowerCase();
}

// Boş arama / filtre sonucunda kullanıcıya mesaj gösterir veya gizler (Issue #6)
function updateTasksEmptyMessage(visibleCount) {
  var msgEl = document.getElementById("tasks-empty-message");
  if (!msgEl) {
    var tasksSec = document.getElementById("tasks-section");
    if (!tasksSec) return;
    msgEl = document.createElement("div");
    msgEl.id = "tasks-empty-message";
    msgEl.className = "tasks-empty-message";
    msgEl.setAttribute("role", "status");
    msgEl.setAttribute("aria-live", "polite");
    tasksSec.appendChild(msgEl);
  }
  msgEl.textContent = "Aramanızla eşleşen görev bulunamadı";
  if (typeof visibleCount !== "number") {
    var rows = document.querySelectorAll("#tasks-list-container .task-row");
    visibleCount = 0;
    rows.forEach(function(r) {
      if (r.style.display !== "none") visibleCount++;
    });
  }
  msgEl.hidden = visibleCount > 0;
}

function filterTasks() {
  var qInput = document.getElementById("task-search-input");
  var q = normalizeTrSearch(qInput ? qInput.value.trim() : "");
  var wSelect = document.getElementById("filter-week-select");
  var w = wSelect ? wSelect.value : "all";

  var rows = document.querySelectorAll("#tasks-list-container .task-row");
  var visibleCount = 0;
  rows.forEach(function(r) {
    var rowWeek = r.getAttribute("data-week");
    var rowStatus = r.getAttribute("data-status");
    var rowPriority = r.getAttribute("data-priority");
    var text = normalizeTrSearch(r.textContent);

    var matchW = (w === "all" || w === rowWeek);
    var matchS = true;
    if (taskStatusFilter === "all") {
      matchS = true;
    } else if (taskStatusFilter === "high-priority") {
      matchS = (rowPriority === "Yüksek" && rowStatus !== "completed");
    } else {
      matchS = (taskStatusFilter === rowStatus);
    }
    var matchQ = (q === "" || text.includes(q));
    var isVisible = (matchW && matchS && matchQ);

    r.style.display = isVisible ? "flex" : "none";
    if (isVisible) visibleCount++;
  });

  updateTasksEmptyMessage(visibleCount);
}

// Görev ekleme formunda boş başlık uyarısını gösterir veya gizler (Issue #6)
function showTaskTitleError(show, message) {
  var errEl = document.getElementById("modal-t-title-error");
  var titleInput = document.getElementById("modal-t-title");
  var shouldShow = (show !== false);
  if (errEl) {
    if (message) errEl.textContent = message;
    else if (!errEl.textContent.trim()) errEl.textContent = "Lütfen geçerli bir görev başlığı giriniz (boş bırakılamaz).";
    errEl.hidden = !shouldShow;
  }
  if (titleInput) {
    titleInput.classList.toggle("input-invalid", shouldShow);
    titleInput.setAttribute("aria-invalid", shouldShow ? "true" : "false");
  }
}

function openCreateTaskModal() {
  showTaskTitleError(false);
  var m = document.getElementById("modal-create-task");
  if (m) m.style.display = "flex";
  var titleInput = document.getElementById("modal-t-title");
  if (titleInput) titleInput.focus();
}

function closeCreateTaskModal() {
  showTaskTitleError(false);
  var m = document.getElementById("modal-create-task");
  if (m) m.style.display = "none";
}

function saveNewTask(e) {
  if (e && e.preventDefault) e.preventDefault();
  var titleInput = document.getElementById("modal-t-title");
  var title = titleInput ? titleInput.value.trim() : "";
  var descInput = document.getElementById("modal-t-desc");
  var desc = descInput ? descInput.value.trim() : "";
  var weekSelect = document.getElementById("modal-t-week");
  var week = weekSelect ? weekSelect.value : "2";
  var prioritySelect = document.getElementById("modal-t-priority");
  var priority = prioritySelect ? prioritySelect.value : "Orta";
  var catInput = document.getElementById("modal-t-cat");
  var cat = (catInput ? catInput.value.trim() : "") || "Genel";

  if (!title) {
    showTaskTitleError(true, "Lütfen geçerli bir görev başlığı giriniz (boş bırakılamaz).");
    if (titleInput) titleInput.focus();
    return false;
  }

  showTaskTitleError(false);
  var container = document.getElementById("tasks-list-container");
  var newRow = buildTaskRow({ title: title, desc: desc, week: week, priority: priority, category: cat, status: "in-progress" });

  container.prepend(newRow);
  closeCreateTaskModal();
  updateAllStats();
  filterTasks();
  renderTaskCards(currentCardsFilterWeek || "all");
  showPortalToast("Yeni görev başarıyla eklendi! ✨");

  // Clear modal form
  if (titleInput) titleInput.value = "";
  if (descInput) descInput.value = "";
  return true;
}

// 6. HAFTA DETAY MODALI
var WEEK_MODAL_DATA = {
  1: {
    title: "1. Hafta: Yazılım Yaşam Döngüsü & İhtiyaç Analizi",
    desc: "Proje gereksinimlerinin belirlenmesi, 17 FR ve 10 NFR kullanıcı hikâyelerinin çıkarılması.",
    topics: [
      "Yazılım geliştirme süreç modelleri (Agile, Scrum)",
      "İhtiyaç analizi ve fonksiyonel (17 FR) gereksinimler",
      "Fonksiyonel olmayan (10 NFR) kalite kriterleri",
      "Git & GitHub repo kurulumu ve rol paylaşımı"
    ]
  },
  2: {
    title: "2. Hafta: Arayüz Tasarımı & Temel İskelet",
    desc: "Akış şeması ve ER diyagramı doğrultusunda öğrenci paneli iskeletinin kurulması.",
    topics: [
      "Giriş & Kayıt akışı ve yetkilendirme simülasyonu",
      "Responsive mobil uyumlu grid ve kart mimarisi",
      "İlerleme çubuğu, sayaçlar ve dinamik görev durumu",
      "KTÜ not sistemi entegrasyonu ve ders programı takibi"
    ]
  },
  3: {
    title: "3. Hafta: İleri Etkileşim & KTÜ Not Entegrasyonu",
    desc: "Dinamik görev filtreleme, anlık metin araması, durum yönetimi ve görsel geri bildirimler.",
    topics: [
      "JavaScript dinamik filtreleme ve çoklu kriter süzme",
      "Anlık başlık ve açıklama arama motoru",
      "İnteraktif sınav ortalaması ve harf notu hesaplayıcı",
      "Birim test senaryolarının kodlanması ve doğrulanması"
    ]
  },
  4: {
    title: "4. Hafta: Kalite Güvencesi, Dokümantasyon ve Canlı Demo",
    desc: "Proje 1 kapsamındaki son kullanıcı testleri, kapsamlı dokümantasyon, sunum hazırlığı ve canlı demo.",
    topics: [
      "Çapraz tarayıcı (cross-browser) ve mobil uyumluluk testleri",
      "Test matrisi doğrulama raporu (%100 PASS)",
      "Proje teknik raporu ve kullanıcı dokümantasyonunun tamamlanması",
      "Canlı demo sunumu ve akran değerlendirmesi"
    ]
  }
};

var currentModalWeek = 1;
function showWeekModal(wNo) {
  currentModalWeek = wNo;
  var d = WEEK_MODAL_DATA[wNo];
  if (!d) return;
  document.getElementById("modal-week-title-text").textContent = d.title;
  document.getElementById("modal-week-desc-text").textContent = d.desc;
  
  var ul = document.getElementById("modal-week-topics-list");
  ul.innerHTML = "";
  d.topics.forEach(function(t) {
    var li = document.createElement("li");
    li.textContent = t;
    ul.appendChild(li);
  });

  var taskContainer = document.getElementById("modal-week-tasks-list");
  taskContainer.innerHTML = "";
  var weekRows = document.querySelectorAll('.task-row[data-week="' + wNo + '"]');
  weekRows.forEach(function(r) {
    var title = r.querySelector(".task-title") ? r.querySelector(".task-title").textContent : "";
    var isDone = r.classList.contains("completed");
    var priority = r.getAttribute("data-priority") || "Orta";
    var div = document.createElement("div");
    div.style.cssText = "display:flex; justify-content:space-between; align-items:center; background:var(--bg-hover); padding:0.45rem 0.75rem; border-radius:8px; font-size:0.83rem;";
    div.innerHTML = `
      <span>${isDone ? '✅' : '⏳'} <strong>${escapeAiHtml(title)}</strong></span>
      <span style="font-size:0.75rem; color:${priority === 'Yüksek' ? 'var(--danger)' : 'var(--text-muted)'}; font-weight:700;">${escapeAiHtml(priority)}</span>
    `;
    taskContainer.appendChild(div);
  });

  var filterBtn = document.getElementById("modal-week-filter-btn");
  if (filterBtn) {
    filterBtn.textContent = "🔍 " + wNo + ". Haftanın Görevlerini Filtrele ve Gör (" + weekRows.length + " Görev)";
  }

  document.getElementById("modal-week-view").style.display = "flex";
}

function filterWeekAndGo() {
  document.getElementById("filter-week-select").value = currentModalWeek;
  filterTasks();
  closeWeekModal();
  var sec = document.getElementById("tasks-section");
  if (sec) {
    sec.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  showPortalToast(currentModalWeek + ". Hafta görevleri listelendi! 📋");
}

function closeWeekModal() {
  document.getElementById("modal-week-view").style.display = "none";
}

// 7. KİŞİSEL NOTLAR (LOCALSTORAGE KALICILIK)
var PERSONAL_NOTES_KEY = "akademix_personal_notes_v1";
var DEFAULT_PERSONAL_NOTES = [
  {
    id: "pnote-default-1",
    title: "Grup Toplantısı",
    content: "Perşembe 14:00 ER diyagramı ve arayüz entegrasyonu kontrol edilecek.",
    createdAt: "2026-11-09T14:00:00"
  }
];

function getPersonalNotesStorageKey() {
  return PERSONAL_NOTES_KEY + getUserStorageSuffix();
}

function getStoredPersonalNotes() {
  try {
    var raw = localStorage.getItem(getPersonalNotesStorageKey());
    if (!raw) return DEFAULT_PERSONAL_NOTES.slice();
    var parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_PERSONAL_NOTES.slice();
  } catch(e) {
    return DEFAULT_PERSONAL_NOTES.slice();
  }
}

function savePersonalNotesToStorage(notes) {
  try {
    localStorage.setItem(getPersonalNotesStorageKey(), JSON.stringify(notes));
  } catch(e) {
    console.warn("Kişisel notlar kaydedilemedi:", e);
  }
}

function renderPersonalNotes() {
  var cont = document.getElementById("personal-notes-container");
  if (!cont) return;

  var notes = getStoredPersonalNotes();
  if (notes.length === 0) {
    cont.innerHTML = `
      <div style="font-size:0.82rem; color:var(--text-muted); text-align:center; padding:0.75rem; font-style:italic;">
        Henüz bir çalışma notu eklemediniz.
      </div>
    `;
    return;
  }

  cont.innerHTML = notes.map(function(n) {
    var safeId = escapeAiQuotes(n.id || "");
    var safeTitle = escapeAiHtml(n.title || "");
    var safeContent = escapeAiHtml(n.content || "");
    return `
      <div class="side-card" data-note-id="${safeId}" style="padding:0.75rem; background:var(--bg-hover);">
        <div style="display:flex; justify-content:space-between; font-weight:800; font-size:0.88rem; align-items:flex-start; gap:0.5rem;">
          <span>${safeTitle}</span>
          <button type="button" aria-label="Notu sil: ${safeTitle}" onclick="deletePersonalNote('${safeId}')" style="background:none; border:none; cursor:pointer; color:var(--danger); font-size:1.1rem; line-height:1; padding:0 2px;">×</button>
        </div>
        <div style="font-size:0.82rem; color:var(--text-muted); margin-top:0.25rem; white-space:pre-wrap; word-break:break-word;">${safeContent}</div>
      </div>
    `;
  }).join("");
}

function restorePersonalNotes() {
  renderPersonalNotes();
}

function submitPersonalNote(e) {
  if (e && e.preventDefault) e.preventDefault();
  var titleEl = document.getElementById("p-note-title");
  var contentEl = document.getElementById("p-note-content");
  if (!titleEl || !contentEl) return;

  var t = titleEl.value.trim();
  var c = contentEl.value.trim();

  if (t && c) {
    var notes = getStoredPersonalNotes();
    var newNote = {
      id: "pnote-" + Date.now() + "-" + Math.random().toString(36).substr(2, 4),
      title: t,
      content: c,
      createdAt: new Date().toISOString()
    };
    notes.unshift(newNote);
    savePersonalNotesToStorage(notes);
    renderPersonalNotes();

    titleEl.value = "";
    contentEl.value = "";
    showPortalToast("Not kaydedildi! 📝");
  }
}

function deletePersonalNote(noteId) {
  var notes = getStoredPersonalNotes();
  var updated = notes.filter(function(n) { return n.id !== noteId; });
  savePersonalNotesToStorage(updated);
  renderPersonalNotes();
  showPortalToast("Not silindi 🗑️");
}

// 8. TOAST BİLDİRİMİ
var toastTimer = null;
function showPortalToast(msg) {
  var t = document.getElementById("portal-toast");
  if (!t) return;
  if (toastTimer) clearTimeout(toastTimer);
  t.textContent = msg;
  t.style.display = "block";
  toastTimer = setTimeout(function() {
    t.style.display = "none";
    toastTimer = null;
  }, 2400);
}

// BAŞLANGIÇ ÇALIŞTIRICISI
window.addEventListener("DOMContentLoaded", function() {
  var tasksCont = document.getElementById("tasks-list-container");
  if (tasksCont) DEFAULT_TASKS_HTML = tasksCont.innerHTML;

  initTheme();
  updateAiProviderBadge();

  var session = localStorage.getItem("portal_session_user");
  if (session) {
    try {
      currentUser = JSON.parse(session);
      restoreTasksFromStorage();
      restorePersonalNotes();
      launchPortalApp();
    } catch(e) {
      currentUser = null;
      restoreTasksFromStorage();
      restorePersonalNotes();
      document.getElementById("auth-section").style.display = "flex";
      document.getElementById("student-portal-app").style.display = "none";
    }
  } else {
    currentUser = null;
    restoreTasksFromStorage();
    restorePersonalNotes();
    updateAllStats();
    document.getElementById("auth-section").style.display = "flex";
    document.getElementById("student-portal-app").style.display = "none";
    var aiW = document.querySelector(".ai-widget-wrapper");
    if (aiW) aiW.style.display = "block";
    var speechBubble = document.getElementById("ai-speech-bubble");
    if (speechBubble) {
      var spanEl = speechBubble.querySelector("span:nth-child(2)");
      if (spanEl) spanEl.textContent = "👋 Giriş ve kayıt asistanı için tıkla!";
    }
  }
  renderTaskCards("all");
});


// =========================================================================
// AI AGENTIC AKSİYON FONKSİYONLARI (Ders Programı, AGNO, Notlar, Görevler)
// =========================================================================
function clearScheduleDirectly() {
  saveSchedule([]);
  renderScheduleUI();
  showPortalToast("Haftalık ders programı temizlendi 🧹");
  return true;
}

function quickDemoLogin() {
  currentUser = { name: "İsmail Korkmaz", email: "ismail@ktu.edu.tr", studentNo: "444082", dept: "Yazılım Geliştirme" };
  localStorage.setItem("portal_session_user", JSON.stringify(currentUser));
  restoreTasksFromStorage();
  launchPortalApp();
  toggleAiDrawer(false);
  showPortalToast("Hızlı giriş yapıldı! Hoş geldin İsmail Korkmaz 🎉");
}

function addScheduleCourseDirectly(day, time, name, room) {
  day = day || "Pazartesi";
  time = time || "10:00 - 12:00";
  name = name || "Yeni Ders";
  room = room || "D101";

  var list = getSchedule();
  list.push({ day: day, time: time, name: name, room: room });
  saveSchedule(list);
  renderScheduleUI();
  showPortalToast("'" + name + "' dersi programa eklendi! 📅");
  return true;
}

function createDefaultScheduleDirectly() {
  var sample = [
    { day: "Pazartesi", time: "09:00 - 12:00", name: "Yazılım Geliştirme", room: "D201" },
    { day: "Salı", time: "10:00 - 12:00", name: "Veritabanı Sistemleri", room: "LAB-2" },
    { day: "Çarşamba", time: "13:00 - 16:00", name: "Algoritma Analizi", room: "D104" },
    { day: "Perşembe", time: "09:00 - 11:00", name: "Web Programlama", room: "LAB-1" },
    { day: "Cuma", time: "14:00 - 16:00", name: "Yazılım Kalite & Test", room: "D303" }
  ];
  saveSchedule(sample);
  renderScheduleUI();
  showPortalToast("Örnek haftalık ders programı oluşturuldu! 📅✨");
  return true;
}

function deleteCourseByName(courseName) {
  var list = getSchedule();
  var origLen = list.length;
  var cleanTarget = normalizeTrSearch(courseName);
  list = list.filter(function(item) {
    return !normalizeTrSearch(item.name).includes(cleanTarget);
  });
  if (list.length < origLen) {
    saveSchedule(list);
    renderScheduleUI();
    showPortalToast("'" + courseName + "' dersi programdan silindi! 🗑️");
    return true;
  }
  return false;
}

function addAgnoCourseDirectly(name, credit, score, letter, gpa, isRelative) {
  var list = getAgnoCourses();
  list.push({
    id: "c-" + Date.now(),
    name: name,
    credit: parseFloat(credit) || 4,
    score: parseFloat(score) || 0,
    letter: letter || "FF",
    gpa: parseFloat(gpa) || 0,
    isRelative: !!isRelative
  });
  saveAgnoCourses(list);
  renderAgnoUI();
  showPortalToast("'" + name + "' (" + letter + ") AGNO tablosuna eklendi! 🎓");
  return true;
}

function addPersonalNoteDirectly(title, content) {
  var t = String(title || "").trim();
  var c = String(content || "").trim();
  if (!t) return false;

  var notes = getStoredPersonalNotes();
  var newNote = {
    id: "pnote-" + Date.now() + "-" + Math.random().toString(36).substr(2, 4),
    title: t,
    content: c,
    createdAt: new Date().toISOString()
  };
  notes.unshift(newNote);
  savePersonalNotesToStorage(notes);
  renderPersonalNotes();

  var cont = document.getElementById("personal-notes-container");
  if (cont) cont.scrollIntoView({ behavior: "smooth", block: "center" });
  showPortalToast("'" + t + "' kişisel notlara kaydedildi! 📝");
  return true;
}

function markTaskCompletedDirectly(taskTitle, isDone) {
  isDone = (isDone !== false);
  var rows = document.querySelectorAll(".task-row");
  var found = false;
  rows.forEach(function(r) {
    var t = r.querySelector(".task-title");
    if (t && t.textContent.trim().toLowerCase().includes(taskTitle.toLowerCase())) {
      var chk = r.querySelector(".task-checkbox-input");
      if (chk) chk.checked = isDone;
      r.classList.toggle("completed", isDone);
      r.setAttribute("data-status", isDone ? "completed" : "in-progress");
      found = true;
    }
  });
  if (found) {
    updateAllStats();
    renderTaskCards(currentCardsFilterWeek || "all");
    showPortalToast(isDone ? "Görev tamamlandı! 🎉" : "Görev devam ediyor durumuna alındı.");
    return true;
  }
  return false;
}

// AKADEMİX AI ASSISTANT KONTROLÖRÜ & MOTORU
// =========================================================================
var aiDrawerOpen = false;

function toggleAiDrawer(forceOpen) {
  aiDrawerOpen = (typeof forceOpen === 'boolean') ? forceOpen : !aiDrawerOpen;
  var drawer = document.getElementById("ai-chat-drawer");
  var bubble = document.getElementById("ai-speech-bubble");
  
  if (aiDrawerOpen) {
    drawer.classList.add("open");
    if (bubble) bubble.style.display = "none";
    document.getElementById("ai-user-input").focus();
    
    var cont = document.getElementById("ai-messages-container");
    if (cont.children.length === 0) {
      sendInitialAiGreeting();
    }
  } else {
    drawer.classList.remove("open");
  }
}

function dismissAiBubble() {
  var bubble = document.getElementById("ai-speech-bubble");
  if (bubble) bubble.style.display = "none";
}

function sendInitialAiGreeting() {
  var isLogged = !!currentUser;
  var bubbleText = isLogged ? "👋 Sana nasıl yardımcı olabilirim?" : "👋 Giriş yardımcısı için tıkla!";
  var speechBubble = document.getElementById("ai-speech-bubble");
  if (speechBubble) {
    speechBubble.querySelector("span:nth-child(2)").textContent = bubbleText;
  }

  if (!isLogged) {
    // GİRİŞ EKRANINDAKİ ÖZEL KARŞILAMA VE REHBERLİK
    appendAiBotMessage({
      text: "👋 Merhaba! Ben **AkademiX Asistanı**. Şu anda giriş ekranındasın.\n\nÖğrenci paneline nasıl giriş yapabileceğin, kayıt olma veya sistem akışı hakkında merak ettiğin her şeyi bana sorabilirsin! İstersen tek tıkla test girişi de yapabilirsin:",
      actions: [
        { label: "🚀 Hızlı Demo Girişi (İsmail Korkmaz)", action: "quick_demo_login" },
        { label: "🔐 Nasıl Giriş Yapılır?", action: "quick_prompt", param: "nasıl giriş yapılır" },
        { label: "📝 Yeni Hesap Nasıl Açılır?", action: "quick_prompt", param: "nasıl kayıt olunur" },
        { label: "🎓 AkademiX & KTÜ Kuralları", action: "quick_prompt", param: "akademix nedir" }
      ]
    });
  } else {
    // PANEL İÇİNDEKİ AKTİF ÖĞRENCİ DANIŞMANI
    var userName = currentUser.name || "Öğrenci";
    var welcomeText = "Merhaba **" + userName + "**! Ben **AkademiX AI**, KTÜ öğrenci başarı ve ders danışmanınım. 🏔️✨\n\nEkranda gördüğün her şeyi benimle yönetebilirsin: Ders programı oluşturabilir, vize/final notunu hesaplayıp AGNO'ya ekleyebilir, görev veya kişisel not ekleyebilirsin!";
    appendAiBotMessage({
      text: welcomeText,
      actions: [
        { label: "📅 Örnek Ders Programı Oluştur", action: "quick_prompt", param: "bana ders programı oluştur" },
        { label: "🧮 Vize 70 Final 80 Notumu Hesapla", action: "quick_prompt", param: "vize 70 final 80 harf notum ne olur" },
        { label: "🎯 2. Hafta Görevlerim Neler?", action: "quick_prompt", param: "2. hafta görevlerim neler?" },
        { label: "📊 KTÜ 30 Kişi Kuralı Nedir?", action: "quick_prompt", param: "KTÜ 30 kişi kuralı nedir?" }
      ]
    });
  }
}

function resetAiChat() {
  var cont = document.getElementById("ai-messages-container");
  cont.innerHTML = "";
  sendInitialAiGreeting();
}

function sendAiQuickPrompt(promptText) {
  document.getElementById("ai-user-input").value = promptText;
  handleAiUserSubmit(new Event('submit'));
}


// =========================================================================
// GERÇEK YAPAY ZEKA API ENTEGRASYONU (GOOGLE GEMINI & OPENAI)
// =========================================================================
var AI_CONFIG_KEY_PROVIDER = "akx_ai_provider";
var AI_CONFIG_KEY_KEY = "akx_ai_key";
var AI_CONFIG_KEY_MODEL = "akx_ai_model";

function getAiProvider() {
  return localStorage.getItem(AI_CONFIG_KEY_PROVIDER) || "gemini";
}

var DEFAULT_AI_KEY = "";

function getAiApiKey() {
  var saved = localStorage.getItem(AI_CONFIG_KEY_KEY);
  if (saved !== null && saved !== undefined) return saved.trim();
  return DEFAULT_AI_KEY;
}

function getAiModel() {
  var p = getAiProvider();
  var def = p === "openai" ? "gpt-4o-mini" : "gemini-flash-latest";
  return localStorage.getItem(AI_CONFIG_KEY_MODEL) || def;
}

function updateAiProviderBadge() {
  var badge = document.getElementById("ai-provider-badge");
  if (!badge) return;

  var p = getAiProvider();
  var key = getAiApiKey();

  if (p !== "local" && key) {
    badge.className = "ai-provider-badge active-api";
    var label = p === "openai" ? "🌐 ChatGPT (Canlı)" : "🌐 Gemini AI (Canlı)";
    badge.innerHTML = `<span style="font-size:0.8rem;">●</span> ${label}`;
    badge.title = "Canlı Yapay Zeka API bağlı (" + getAiModel() + ") - Değiştirmek için tıkla";
  } else {
    badge.className = "ai-provider-badge";
    badge.innerHTML = `<span>⚡</span> Yerel Motor`;
    badge.title = "Dahili KTÜ kural motoru devrede - Gerçek API bağlamak için tıkla";
  }
}

function openAiApiSettingsModal() {
  var modal = document.getElementById("modal-ai-api-settings");
  if (!modal) return;

  var selP = document.getElementById("ai-settings-provider");
  var inpK = document.getElementById("ai-settings-key");
  var selM = document.getElementById("ai-settings-model");
  var fb = document.getElementById("ai-test-feedback");
  if (fb) fb.style.display = "none";

  if (selP) selP.value = getAiProvider();
  if (inpK) inpK.value = getAiApiKey();

  handleAiProviderChange();

  if (selM) selM.value = getAiModel();

  modal.style.display = "flex";
}

function closeAiApiSettingsModal() {
  var modal = document.getElementById("modal-ai-api-settings");
  if (modal) modal.style.display = "none";
}

function handleAiProviderChange() {
  var selP = document.getElementById("ai-settings-provider");
  var p = selP ? selP.value : "gemini";
  var keyGrp = document.getElementById("ai-key-group");
  var modelGrp = document.getElementById("ai-model-group");
  var selM = document.getElementById("ai-settings-model");
  var link = document.getElementById("ai-key-link");
  var inpK = document.getElementById("ai-settings-key");

  if (p === "local") {
    if (keyGrp) keyGrp.style.display = "none";
    if (modelGrp) modelGrp.style.display = "none";
  } else {
    if (keyGrp) keyGrp.style.display = "block";
    if (modelGrp) modelGrp.style.display = "block";

    if (p === "openai") {
      if (link) {
        link.href = "https://platform.openai.com/api-keys";
        link.textContent = "🔑 OpenAI API Key Al ↗";
      }
      if (inpK) inpK.placeholder = "sk-...";
      if (selM) {
        selM.innerHTML = `
          <option value="gpt-4o-mini">gpt-4o-mini (Hızlı & Ekonomik)</option>
          <option value="gpt-4o">gpt-4o (En Yetenekli)</option>
        `;
      }
    } else {
      // Gemini
      if (link) {
        link.href = "https://aistudio.google.com/app/apikey";
        link.textContent = "🔑 Ücretsiz Gemini API Key Al ↗";
      }
      if (inpK) inpK.placeholder = "AIzaSy...";
      if (selM) {
        selM.innerHTML = `
          <option value="gemini-flash-latest">gemini-flash-latest (En Güncel Flash - Önerilen)</option>
          <option value="gemini-pro-latest">gemini-pro-latest (En Güncel Pro Model)</option>
          <option value="gemini-1.5-flash">gemini-1.5-flash (Hızlı & Kararlı)</option>
          <option value="gemini-2.0-flash">gemini-2.0-flash (Yeni Nesil)</option>
        `;
      }
    }
  }
}

function toggleApiKeyVisibility() {
  var inp = document.getElementById("ai-settings-key");
  if (!inp) return;
  inp.type = inp.type === "password" ? "text" : "password";
}

function saveAiApiSettings() {
  var p = document.getElementById("ai-settings-provider").value;
  var k = document.getElementById("ai-settings-key").value.trim();
  var m = document.getElementById("ai-settings-model").value;

  localStorage.setItem(AI_CONFIG_KEY_PROVIDER, p);
  localStorage.setItem(AI_CONFIG_KEY_KEY, k);
  localStorage.setItem(AI_CONFIG_KEY_MODEL, m);

  updateAiProviderBadge();
  closeAiApiSettingsModal();

  if (p !== "local" && k) {
    showPortalToast("🎉 " + (p === "openai" ? "OpenAI" : "Google Gemini") + " API başarıyla bağlandı!");
  } else {
    showPortalToast("Dahili yerel yapay zeka motoru devrede ⚡");
  }
}

function clearAiApiKey() {
  localStorage.setItem(AI_CONFIG_KEY_PROVIDER, "local");
  localStorage.removeItem(AI_CONFIG_KEY_KEY);
  localStorage.removeItem(AI_CONFIG_KEY_MODEL);

  var inpK = document.getElementById("ai-settings-key");
  var selP = document.getElementById("ai-settings-provider");
  if (inpK) inpK.value = "";
  if (selP) selP.value = "local";
  handleAiProviderChange();

  updateAiProviderBadge();
  var fb = document.getElementById("ai-test-feedback");
  if (fb) {
    fb.style.display = "block";
    fb.style.background = "rgba(239,68,68,0.1)";
    fb.style.color = "var(--danger)";
    fb.style.border = "1px solid var(--danger)";
    fb.innerHTML = "🧹 API anahtarı temizlendi. Sistem yerel akıllı motora geçirildi.";
  }
  showPortalToast("API anahtarı sıfırlandı. Yerel mod devrede.");
}

async function testAiApiConnection() {
  var p = document.getElementById("ai-settings-provider").value;
  var k = document.getElementById("ai-settings-key").value.trim();
  var m = document.getElementById("ai-settings-model").value;
  var fb = document.getElementById("ai-test-feedback");
  if (!fb) return;

  if (p === "local") {
    fb.style.display = "block";
    fb.style.background = "rgba(99,102,241,0.1)";
    fb.style.color = "var(--primary)";
    fb.style.border = "1px solid var(--primary)";
    fb.innerHTML = "⚡ Yerel mod seçili: Herhangi bir API anahtarına gerek olmadan doğrudan çalışır!";
    return;
  }

  if (!k) {
    fb.style.display = "block";
    fb.style.background = "rgba(239,68,68,0.1)";
    fb.style.color = "var(--danger)";
    fb.style.border = "1px solid var(--danger)";
    fb.innerHTML = "❌ Lütfen önce bir API anahtarı giriniz!";
    return;
  }

  fb.style.display = "block";
  fb.style.background = "rgba(245,158,11,0.1)";
  fb.style.color = "var(--warning)";
  fb.style.border = "1px solid var(--warning)";
  fb.innerHTML = "⏳ Bağlantı test ediliyor, lütfen bekleyiniz...";

  try {
    var reply = "";
    if (p === "openai") {
      reply = await callOpenAiApi("Test bağlantısı, lütfen sadece 'OK' yaz.", k, m);
    } else {
      reply = await callGeminiApi("Test ping, cevap olarak sadece 'Hazırım' de.", k, m);
    }

    fb.style.background = "rgba(16,185,129,0.12)";
    fb.style.color = "#059669";
    fb.style.border = "1px solid #10b981";
    fb.innerHTML = `✅ <strong>Bağlantı Başarılı!</strong> (${p.toUpperCase()} - ${m})<br/><small style="opacity:0.85;">Model Yanıtı: "${escapeAiHtml(reply.slice(0, 80))}"</small>`;
  } catch(err) {
    fb.style.background = "rgba(239,68,68,0.12)";
    fb.style.color = "var(--danger)";
    fb.style.border = "1px solid var(--danger)";
    fb.innerHTML = `❌ <strong>Bağlantı Hatası:</strong> ${escapeAiHtml(err.message || "Bilinmeyen hata")}<br/><small style="opacity:0.8;">Lütfen API anahtarınızı ve internet bağlantınızı kontrol ediniz.</small>`;
  }
}

async function callGeminiApi(promptText, apiKey, model) {
  model = model || "gemini-flash-latest";
  var candidateModels = [model];
  if (model !== "gemini-flash-latest") candidateModels.push("gemini-flash-latest");
  if (model !== "gemini-pro-latest") candidateModels.push("gemini-pro-latest");
  if (model !== "gemini-1.5-flash") candidateModels.push("gemini-1.5-flash");

  var lastErr = null;
  for (var i = 0; i < candidateModels.length; i++) {
    var curModel = candidateModels[i];
    var url = "https://generativelanguage.googleapis.com/v1beta/models/" + curModel + ":generateContent";
    try {
      return await executeGeminiRequest(url, promptText, apiKey);
    } catch(e) {
      lastErr = e;
      // 404 ise sıradaki adayı dene
      if (String(e.message).indexOf("404") === -1 && String(e.message).indexOf("not found") === -1) {
        throw e;
      }
    }
  }
  throw lastErr || new Error("Gemini API yanıt vermedi.");
}

async function executeGeminiRequest(url, promptText, apiKey) {

  var systemContext = "Sen Karadeniz Teknik Üniversitesi (KTÜ) Fen Fakültesi Yazılım Geliştirme Bölümü Öğrenci Başarı ve Ders Paneli 'AkademiX'in sevimli, zeki yapay zeka danışmanısın. Nilay Sezin Yalçın (444090), Oğuzhan İnce (444083), İsmail Korkmaz (444082) ve Onur Uzun (444101) (Grup 4) tarafından geliştirildin. Görevin öğrencilere ders içerikleri, haftalık görevler, KTÜ 30 kişi kuralı (30'dan azsa MDS mutlak harf notları, 30 ve üzeriyse BDS çan eğrisi; final barajı en az 50), ders programı ve sınav notu hesaplama konularında samimi, motive edici, nazik ve emojili Türkçe rehberlik etmektir. Yanıtlarını kısa, net, samimi ve markdown formatında ver.";

  var payload = {
    contents: [
      {
        role: "user",
        parts: [{ text: systemContext + "\n\nÖğrenci: " + promptText }]
      }
    ],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 800
    }
  };

  var resp = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey
    },
    body: JSON.stringify(payload)
  });

  if (!resp.ok) {
    var errData = await resp.json().catch(function() { return {}; });
    var msg = (errData && errData.error && errData.error.message) ? errData.error.message : ("HTTP " + resp.status);
    throw new Error(msg);
  }

  var data = await resp.json();
  var text = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0] ? data.candidates[0].content.parts[0].text : null;
  if (!text) throw new Error("Gemini API'den geçerli metin yanıtı alınamadı.");
  return text;
}

async function callOpenAiApi(promptText, apiKey, model) {
  model = model || "gpt-4o-mini";
  var url = "https://api.openai.com/v1/chat/completions";

  var systemPrompt = "Sen KTÜ Fen Fakültesi Yazılım Geliştirme Bölümü AkademiX panelinin yapay zeka danışmanısın. İsmail Korkmaz ve Grup 4 tarafından geliştirildin. Öğrencilere KTÜ dersleri, 30 kişi kuralı, BDS çan eğrisi, ders programı ve not hesaplama konularında samimi, emojili ve yardımcı Türkçe cevaplar verirsin.";

  var payload = {
    model: model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: promptText }
    ],
    temperature: 0.7
  };

  var resp = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + apiKey
    },
    body: JSON.stringify(payload)
  });

  if (!resp.ok) {
    var errData = await resp.json().catch(function() { return {}; });
    var msg = (errData && errData.error && errData.error.message) ? errData.error.message : ("HTTP " + resp.status);
    throw new Error(msg);
  }

  var data = await resp.json();
  return (data && data.choices && data.choices[0] && data.choices[0].message) ? data.choices[0].message.content : "Yanıt alınamadı.";
}

function detectExtraActionsForPrompt(query) {
  var raw = query.toLowerCase().trim();
  var actions = [];
  var cards = [];

  var vizeMatch = raw.match(/vize[a-z]*\s*[:=\s]?\s*(\d+)/);
  var finalMatch = raw.match(/final[a-z]*\s*[:=\s]?\s*(\d+)/);
  if (vizeMatch && finalMatch) {
    var vize = parseFloat(vizeMatch[1]);
    var fin = parseFloat(finalMatch[1]);
    var avg = Math.round(((vize * 0.4) + (fin * 0.6)) * 10) / 10;
    var grade = calculateKtuLetter(avg, fin, false, 55);
    var paramStr = "Yazılım Geliştirme|4|" + avg + "|" + grade.letter + "|" + grade.gpa;
    actions.push({ label: "➕ Bu Notu AGNO Tabloma Ekle (" + grade.letter + ")", action: "add_agno_course", param: paramStr });
    actions.push({ label: "📊 Not Panosuna Git", action: "goto_grades" });
  }

  if (raw.includes("ders program") || raw.includes("program")) {
    actions.push({ label: "📅 Ders Programına Git", action: "goto_schedule" });
    actions.push({ label: "🧹 Programı Sıfırla", action: "clear_schedule" });
  }

  if (raw.includes("görev") || raw.includes("ödev") || raw.includes("hafta")) {
    actions.push({ label: "📋 Tüm Görevleri Gör", action: "filter_all" });
  }

  return { actions: actions, cards: cards };
}

async function handleAiUserSubmit(e) {
  if (e) e.preventDefault();
  var input = document.getElementById("ai-user-input");
  var text = input.value.trim();
  if (!text) return;

  appendAiUserMessage(text);
  input.value = "";

  showAiTypingIndicator();

  var provider = getAiProvider();
  var apiKey = getAiApiKey();

  // Eğer kullanıcı doğrudan bir ders ekleme / silme / hesap komutu vermediyse ve API key varsa canlı API'ye sor
  var isDirectScheduleAdd = /pazartesi|salı|sali|çarşamba|carsamba|perşembe|persembe|cuma/i.test(text) && /\d{1,2}[:.]\d{2}/.test(text);

  if (provider !== "local" && apiKey && !isDirectScheduleAdd) {
    try {
      var model = getAiModel();
      var realText = "";
      if (provider === "openai") {
        realText = await callOpenAiApi(text, apiKey, model);
      } else {
        realText = await callGeminiApi(text, apiKey, model);
      }

      hideAiTypingIndicator();

      var extras = detectExtraActionsForPrompt(text);
      extras.actions.push({ label: "⚙️ API Ayarları", action: "open_ai_settings" });

      appendAiBotMessage({
        text: realText,
        actions: extras.actions,
        cards: extras.cards,
        tag: provider === "openai" ? "🌐 ChatGPT (Canlı)" : "🌐 Gemini AI (Canlı)"
      });
      return;
    } catch(apiErr) {
      console.warn("Canlı AI API hatası, yerel motora geçiliyor:", apiErr);
      showPortalToast("⚠️ API yanıt vermedi (" + (apiErr.message || "Hata") + "). Yerel motor yanıtlıyor.");
    }
  }

  // Dahili Yerel Akıllı Motor (Fallback)
  setTimeout(function() {
    hideAiTypingIndicator();
    var response = generateAiAssistantResponse(text);
    if (!response.actions) response.actions = [];
    if (!apiKey) {
      response.actions.push({ label: "⚙️ Gerçek AI API Bağla", action: "open_ai_settings" });
    }
    response.tag = "⚡ Yerel Motor";
    appendAiBotMessage(response);
  }, 350);
}

function appendAiUserMessage(text) {
  var cont = document.getElementById("ai-messages-container");
  var d = document.createElement("div");
  d.className = "ai-message user";
  d.innerHTML = '<div class="ai-msg-bubble">' + escapeAiHtml(text) + '</div>';
  cont.appendChild(d);
  cont.scrollTop = cont.scrollHeight;
}

function appendAiBotMessage(res) {
  var cont = document.getElementById("ai-messages-container");
  if (!cont) return;

  var d = document.createElement("div");
  d.className = "ai-message bot";

  var avatar = document.createElement("div");
  avatar.className = "ai-avatar";
  avatar.style.cssText = "width:28px; height:28px; font-size:0.9rem; flex-shrink:0;";
  avatar.textContent = "🤖";

  var bubble = document.createElement("div");
  bubble.className = "ai-msg-bubble";

  var textWrap = document.createElement("div");
  textWrap.innerHTML = formatAiMarkdown(res.text || "");
  bubble.appendChild(textWrap);

  if (res.cards && res.cards.length > 0) {
    var cardsStack = document.createElement("div");
    cardsStack.className = "ai-cards-stack";

    res.cards.forEach(function(c) {
      var card = document.createElement("div");
      card.className = "ai-mini-card";
      if (c.type === "week_card") {
        card.style.borderLeft = "3px solid var(--primary)";
      } else if (c.type === "calculator_card") {
        card.style.borderLeft = "3px solid var(--primary)";
        card.style.background = "var(--primary-light)";
      }

      var titleEl = document.createElement("div");
      titleEl.className = "ai-card-title";
      titleEl.textContent = c.type === "calculator_card" ? ("🧮 " + (c.title || "")) : (c.title || "");
      card.appendChild(titleEl);

      if (c.type === "calculator_card" && c.subtitle) {
        var subEl = document.createElement("div");
        subEl.style.cssText = "font-size:0.76rem; color:var(--text-muted);";
        subEl.textContent = c.subtitle;
        card.appendChild(subEl);
      }

      var footer = document.createElement("div");
      footer.className = "ai-card-footer";
      if (c.type === "calculator_card") {
        footer.style.justifyContent = "flex-end";
      } else {
        var meta = document.createElement("span");
        meta.style.cssText = "font-size:0.75rem; color:var(--text-muted);";
        meta.textContent = c.type === "task_card" ? ((c.badge || "") + " • " + (c.status || "")) : (c.stats || "");
        footer.appendChild(meta);
      }

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ai-card-btn";
      btn.textContent = c.actionLabel || "Aç";
      btn.addEventListener("click", function() {
        executeAiAction(c.actionType, c.actionParam || "");
      });
      footer.appendChild(btn);

      card.appendChild(footer);
      cardsStack.appendChild(card);
    });

    bubble.appendChild(cardsStack);
  }

  if (res.actions && res.actions.length > 0) {
    var actionsStack = document.createElement("div");
    actionsStack.className = "ai-actions-stack";

    res.actions.forEach(function(a) {
      var chip = document.createElement("button");
      chip.type = "button";
      chip.className = "ai-chip-btn";
      chip.textContent = a.label || "";
      chip.addEventListener("click", function() {
        executeAiAction(a.action, a.param || "");
      });
      actionsStack.appendChild(chip);
    });

    bubble.appendChild(actionsStack);
  }

  if (res.tag) {
    var tagEl = document.createElement("div");
    tagEl.className = "ai-api-tag" + (String(res.tag).includes("Canlı") ? " real" : "");
    tagEl.textContent = res.tag;
    bubble.appendChild(tagEl);
  }

  d.appendChild(avatar);
  d.appendChild(bubble);
  cont.appendChild(d);
  cont.scrollTop = cont.scrollHeight;
}

function showAiTypingIndicator() {
  var cont = document.getElementById("ai-messages-container");
  var d = document.createElement("div");
  d.id = "ai-typing-temp";
  d.className = "ai-message bot";
  d.innerHTML = `
    <div class="ai-avatar" style="width:28px; height:28px; font-size:0.9rem; flex-shrink:0;">🤖</div>
    <div class="ai-typing-indicator">
      <div class="ai-typing-dot"></div>
      <div class="ai-typing-dot"></div>
      <div class="ai-typing-dot"></div>
    </div>
  `;
  cont.appendChild(d);
  cont.scrollTop = cont.scrollHeight;
}

function hideAiTypingIndicator() {
  var el = document.getElementById("ai-typing-temp");
  if (el) el.remove();
}

function formatAiMarkdown(text) {
  var s = escapeAiHtml(text);
  s = s.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\*(.*?)\*/g, '<em>$1</em>');
  s = s.replace(/^-\s+(.*$)/gm, '<li>$1</li>');
  s = s.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
  s = s.replace(/\n/g, '<br/>');
  return s;
}

// AI AKSİYON YÖNLENDİRİCİSİ (ACTION DISPATCHER)
var aiConversationState = null; // 'building_schedule' | 'calculating_grade'
var aiPendingCourseName = null; // if user said course name first without day/time

function generateAiAssistantResponse(query) {
  var raw = query.toLowerCase().trim();
  var isLogged = !!currentUser;

  // -----------------------------------------------------------------------
  // 0. GİRİŞ EKRANINDA ÖZEL REHBERLİK (Giriş Yapmadan Önce)
  // -----------------------------------------------------------------------
  if (!isLogged) {
    if (raw.includes("nasıl") || raw.includes("giriş") || raw.includes("giris") || raw.includes("kayıt") ||
        raw.includes("kayit") || raw.includes("hesap") || raw.includes("şifre") || raw.includes("sifre") ||
        raw.includes("öğrenci no") || raw.includes("444082") || raw.includes("yardım") || raw.includes("giremiyorum")) {
      return {
        text: `**🔐 AkademiX Giriş & Kayıt Rehberi:**\n\n1. **Kayıtlı Hesabın Varsa:**\n   - Ortadaki formdan KTÜ e-postan (\`ismail@ktu.edu.tr\`) veya Öğrenci Numaran (\`444082\`) ve şifrenle giriş yapabilirsin.\n2. **Hesabın Yoksa:**\n   - **'Kayıt Ol'** sekmesine geçip Öğrenci No, Ad-Soyad, Bölüm, E-Posta ve Şifre girerek anında hesabını oluşturabilirsin.\n3. **Hızlı Giriş:**\n   - Sistemi hemen test etmek için aşağıdaki butona tıklayabilirsin:`,
        actions: [
          { label: "🚀 Hızlı Demo Girişi (İsmail Korkmaz)", action: "quick_demo_login" },
          { label: "🎓 AkademiX Nedir?", action: "quick_prompt", param: "akademix nedir" }
        ]
      };
    }

    if (raw.includes("akademix") || raw.includes("nedir") || raw.includes("ne işe yarar") || raw.includes("özellik") || raw.includes("bu ne")) {
      return {
        text: `**🏔️ AkademiX • KTÜ Öğrenci Başarı ve Ders Deneyimi Portalı**\n\nAkademiX; KTÜ Fen Fakültesi Yazılım Geliştirme Bölümü öğrencileri için tasarlanmış bütünleşik bir akademik platformdur:\n- 4 haftalık modüler teknik müfredat ve görev kartları\n- KTÜ 30 kişi kuralı & BDS/MDS çan eğrisi not simülatörü\n- İnteraktif haftalık ders programı\n- Kişisel çalışma notları\n\nTüm özellikleri canlı deneyimlemek için hemen giriş yapabilirsin:`,
        actions: [
          { label: "🚀 Hızlı Giriş Yap ve İncele", action: "quick_demo_login" },
          { label: "🔐 Nasıl Giriş Yapılır?", action: "quick_prompt", param: "nasıl giriş yapılır" }
        ]
      };
    }

    // Genel karşılama veya diğer sorular
    return {
      text: `👋 Merhaba! Ben **AkademiX Asistanı**. Şu anda giriş ekranındasın.\n\nÖğrenci paneline giriş yapmak için **444082** öğrenci numarası veya KTÜ e-postan ile şifreni girebilir, ya da aşağıdaki butona basarak **İsmail Korkmaz** olarak tek tıkla test girişi yapabilirsin:`,
      actions: [
        { label: "🚀 Hızlı Demo Girişi (İsmail Korkmaz)", action: "quick_demo_login" },
        { label: "🔐 Nasıl Giriş Yapılır?", action: "quick_prompt", param: "nasıl giriş yapılır" },
        { label: "🎓 AkademiX Nedir?", action: "quick_prompt", param: "akademix nedir" }
      ]
    };
  }

  // =======================================================================
  // LOGGED IN USER HANDLERS (AKTİF ÖĞRENCİ ASİSTANI)
  // =======================================================================

  // -----------------------------------------------------------------------
  // 1. SAMİMİ VE ZEKİ SELAMLAMA / SOHBET
  // -----------------------------------------------------------------------
  if (/^(merhaba|selam|selamlar|günaydın|gunaydin|iyi günler|iyi gunler|iyi akşamlar|iyi aksamlar|naber|nasılsın|nasilsin|hey|naptın|napıyorsun)[\s!.]*$/i.test(raw) ||
      raw === "merhaba" || raw === "selam" || raw === "naber" || raw === "nasılsın" || raw === "hey") {
    var uName = currentUser ? currentUser.name : "İsmail";
    return {
      text: `Harika bir gün **${uName}**! 😊 Ben **AkademiX AI**, KTÜ öğrenci başarı ve ders danışmanınım.\n\nSeninle birlikte ders programını düzenleyebilir, vize/final notunu hesaplayıp AGNO'na ekleyebilir, görevlerini ve kişisel notlarını yönetebiliriz.\n\nBugün ne yapmak istersin?`,
      actions: [
        { label: "📅 Ders Programı Oluştur", action: "quick_prompt", param: "ders programı oluşturcaz" },
        { label: "🧮 Sınav Notu Hesapla", action: "quick_prompt", param: "sınav puanı hesaplıcaz" },
        { label: "🎯 2. Hafta Görevlerim", action: "quick_prompt", param: "2. hafta görevlerim neler?" }
      ]
    };
  }

  // -----------------------------------------------------------------------
  // 2. KİMLİK & YETENEK SORULARI ("sen kimsin", "adın ne", "ne yapabilirsin")
  // -----------------------------------------------------------------------
  if (raw.includes("sen kimsin") || raw.includes("kimsin sen") || raw.includes("kimsin") ||
      raw.includes("adın ne") || raw.includes("ismin ne") || raw.includes("ne yapabilirsin") ||
      raw.includes("neler yapabilirsin") || raw.includes("ne yaparsın") || raw.includes("yeteneklerin")) {
    return {
      text: `🤖 Ben **AkademiX Akıllı Asistanı**! Göğsümdeki AkademiX logosuyla KTÜ Fen Fakültesi Yazılım Geliştirme Bölümü platformunda sana rehberlik etmek için buradayım.\n\n**Ekranda gördüğün her şeyi benimle yapabilirsin:**\n- 📅 **Ders Programı:** Birlikte adım adım oluşturabilir veya ders ekleyip silebiliriz.\n- 🧮 **Sınav & AGNO:** Vize-final notunu girip harf notunu (KTÜ MDS/BDS ve 50 final barajı) anında hesaplatıp dönem notlarına ekleyebilirsin.\n- 🎯 **Görevler:** Görev ekleyebilir, silebilir veya tamamlandı olarak işaretleyebilirsin.\n- 📝 **Not Defteri:** Kişisel çalışma notlarına anında kayıt alabilirsin.`,
      actions: [
        { label: "📅 Ders Programı Oluştur", action: "quick_prompt", param: "ders programı oluşturcaz" },
        { label: "🧮 Vize 70 Final 80 Hesapla", action: "quick_prompt", param: "vize 70 final 80 harf notumu hesapla" },
        { label: "🎯 Görevlerimi Gör", action: "filter_all" }
      ]
    };
  }

  // -----------------------------------------------------------------------
  // 3. KULLANICI DÜZELTMESİ: "sen kafana göre yapma", "ben söylicem", vb.
  // -----------------------------------------------------------------------
  if (raw.includes("kafana göre") || raw.includes("kafahan göre") || raw.includes("sen yapma") ||
      raw.includes("kendin yapma") || raw.includes("ben söylicem") || raw.includes("ben söyleyeceğim") ||
      raw.includes("ben dicem") || raw.includes("ben eklicem") || raw.includes("sen kafana") ||
      (raw.includes("dur") && raw.length < 10) || raw.includes("öyle değil") || raw.includes("ben söyleyim")) {
    aiConversationState = "building_schedule";
    aiPendingCourseName = null;
    return {
      text: `Haklısın, kusura bakma! 🙏 Kesinlikle kafama göre değil, **tamamen senin söyleyeceğin derslere göre** adım adım oluşturalım.\n\nİstersen mevcut tabloyu sıfırlayalım ve ilk dersinle başlayalım.\n\nİlk dersin nedir? (Örn: **'Pazartesi 09:00 Yazılım Geliştirme D201'**):`,
      actions: [
        { label: "🧹 Tabloyu Temizle & Baştan Başla", action: "clear_schedule" },
        { label: "📅 Ders Programına Git", action: "goto_schedule" }
      ]
    };
  }

  // -----------------------------------------------------------------------
  // 4. DERS PROGRAMI OLUŞTURMA BAŞLANGICI: "ders programı oluşturcaz", "yapalım"
  // -----------------------------------------------------------------------
  if ((raw.includes("ders programı") || raw.includes("program")) &&
      (raw.includes("oluşturcaz") || raw.includes("oluşturalım") || raw.includes("yapalım") ||
       raw.includes("yapcaz") || raw.includes("hazırlayalım") || raw.includes("oluştur") ||
       raw.includes("yap") || raw.includes("birlikte"))) {
    aiConversationState = "building_schedule";
    aiPendingCourseName = null;
    return {
      text: `Harika, birlikte oluşturalım! 📅 Hangi dersleri eklemek istersin?\n\nDerslerini gün, saat, ders adı ve varsa derslik belirterek bana yazabilirsin. Örneğin:\n👉 **'Pazartesi 09:00 Yazılım Geliştirme D201'** veya\n👉 **'Salı 10:00 Veritabanı Sistemleri'**\n\nSeni dinliyorum, ilk dersin hangisi?`,
      actions: [
        { label: "🧹 Mevcut Programı Temizle", action: "clear_schedule" },
        { label: "✨ Otomatik Örnek Doldur", action: "create_sample_schedule" }
      ]
    };
  }

  // -----------------------------------------------------------------------
  // 5. DERS PROGRAMINI TEMİZLE / SIFIRLA
  // -----------------------------------------------------------------------
  if ((raw.includes("temizle") || raw.includes("sıfırla") || raw.includes("sifirla") || raw.includes("sil")) &&
      (raw.includes("program") || raw.includes("bütün dersleri") || raw.includes("tüm dersleri") || raw.includes("tabloyu"))) {
    clearScheduleDirectly();
    aiConversationState = "building_schedule";
    aiPendingCourseName = null;
    return {
      text: `🧹 Haftalık ders programın sıfırlandı! Şimdi derslerini tek tek bana söyleyebilirsin (Örn: **'Pazartesi 09:00 Yazılım Geliştirme D201'**):`,
      actions: [
        { label: "📅 Ders Programını Gör", action: "goto_schedule" }
      ]
    };
  }

  // -----------------------------------------------------------------------
  // 6. TEK BİR DERSİ SİLME (Örn: "Yazılım Geliştirme dersini sil")
  // -----------------------------------------------------------------------
  if (raw.includes("sil") && (raw.includes("ders") || raw.includes("programdan"))) {
    var cleanTarget = query.replace(/(?:lütfen\s+)?(?:şu\s+)?dersini\s+sil/gi, "")
                           .replace(/(?:lütfen\s+)?(?:şu\s+)?dersi\s+sil/gi, "")
                           .replace(/programdan\s+sil/gi, "")
                           .replace(/dersi|ders/gi, "")
                           .replace(/sil/gi, "").trim();
    if (cleanTarget.length > 2) {
      var okD = deleteCourseByName(cleanTarget);
      if (okD) {
        return {
          text: `🗑️ **'${cleanTarget}'** dersi programdan başarıyla silindi!`,
          actions: [
            { label: "📅 Ders Programını Gör", action: "goto_schedule" }
          ]
        };
      }
    }
  }

  // -----------------------------------------------------------------------
  // 7. DERS PROGRAMINI GÖSTER / AÇ
  // -----------------------------------------------------------------------
  if (raw.includes("ders program") || raw.includes("programı göster") || raw.includes("programa bak") ||
      raw.includes("programımı aç") || raw.includes("ders saatleri")) {
    return {
      text: `📅 İşte haftalık ders programın! Sağ paneldeki tablodan inceleyebilir veya istediğin an yeni ders söyleyebilirsin:`,
      actions: [
        { label: "📅 Ders Programına Git", action: "goto_schedule" },
        { label: "➕ Yeni Ders Ekle", action: "open_add_course" }
      ]
    };
  }

  // -----------------------------------------------------------------------
  // 8. KULLANICININ DİKTE ETTİĞİ DERSİ EKLEME (GÜN / SAAT VE DERS ADI)
  // (Örn: "Pazartesi 09:00 Yazılım Geliştirme D201" veya "Salı 10:00 Veritabanı")
  // -----------------------------------------------------------------------
  var hasDay = /pazartesi|salı|sali|çarşamba|carsamba|perşembe|persembe|cuma/i.test(raw);
  var hasTime = /\d{1,2}[:.]\d{2}/.test(raw);

  // Durum 8A: Gün belirtilmiş (ve saat veya ders modu açık)
  if (hasDay && (hasTime || raw.includes("ders") || aiConversationState === "building_schedule" || aiPendingCourseName)) {
    var daysMap = { "pazartesi": "Pazartesi", "salı": "Salı", "sali": "Salı", "çarşamba": "Çarşamba", "carsamba": "Çarşamba", "perşembe": "Perşembe", "persembe": "Perşembe", "cuma": "Cuma" };
    var detectedDay = "Pazartesi";
    for (var dKey in daysMap) {
      if (raw.includes(dKey)) { detectedDay = daysMap[dKey]; break; }
    }

    var timeM = raw.match(/(\d{1,2}[:.]\d{2})/);
    var detectedTime = "10:00 - 12:00";
    if (timeM) {
      var st = timeM[1].replace(".", ":");
      var sParts = st.split(":");
      var h = parseInt(sParts[0], 10);
      var m = sParts[1];
      var endH = Math.min(23, h + 2);
      detectedTime = (h < 10 ? "0" + h : h) + ":" + m + " - " + (endH < 10 ? "0" + endH : endH) + ":" + m;
    }

    var roomM = raw.match(/([dD]\s*\d+|[lL][aA][bB][-\s]*\d+|[aA][mM][fF][iİ][-\s]*\d+)/);
    var detectedRoom = roomM ? roomM[1].toUpperCase().replace(/\s+/g, "") : "D101";

    var cleanCourse = query.replace(/pazartesi|salı|sali|çarşamba|carsamba|perşembe|persembe|cuma/gi, "")
                           .replace(/\d{1,2}[:.]\d{2}/g, "")
                           .replace(/([dD]\s*\d+|[lL][aA][bB][-\s]*\d+|[aA][mM][fF][iİ][-\s]*\d+)/gi, "")
                           .replace(/\s+(saat|günü|gunu|derslik|dersliğinde|dersliginde|dersi|ders|ekle|koy)\s+/gi, "")
                           .replace(/^[\s,:\-]+|[\s,:\-]+$/g, "").trim();

    if (cleanCourse.length < 2 && aiPendingCourseName) {
      cleanCourse = aiPendingCourseName;
    } else if (cleanCourse.length < 2) {
      cleanCourse = "Yazılım Dersi";
    }
    // Baş harfleri büyüt
    cleanCourse = cleanCourse.charAt(0).toUpperCase() + cleanCourse.slice(1);
    aiPendingCourseName = null;

    addScheduleCourseDirectly(detectedDay, detectedTime, cleanCourse, detectedRoom);
    aiConversationState = "building_schedule";

    return {
      text: `✅ **'${cleanCourse}'** dersi programa başarıyla eklendi! 📅\n- **Gün:** ${detectedDay}\n- **Saat:** ${detectedTime}\n- **Derslik:** ${detectedRoom}\n\nSırada hangi ders var? (Bitirmek istersen **'bu kadar'** veya **'tamam'** diyebilirsin.)`,
      actions: [
        { label: "📅 Ders Programını İncele", action: "goto_schedule" },
        { label: "✅ Program Bitti / Tamamla", action: "finish_schedule" }
      ]
    };
  }

  // Durum 8B: Kullanıcı yalnızca ders adı yazdı ve ders programı modundayız
  if (aiConversationState === "building_schedule" && !hasDay && raw.length > 2 &&
      !raw.includes("vize") && !raw.includes("final") && !raw.includes("görev") && !raw.includes("not")) {
    var proposedCourse = query.trim();
    proposedCourse = proposedCourse.charAt(0).toUpperCase() + proposedCourse.slice(1);
    aiPendingCourseName = proposedCourse;
    return {
      text: `Harika, **${proposedCourse}** dersini hangi gün ve saatte ekleyelim?\n(Örn: **'Pazartesi 09:00'** veya **'Salı 14:00 D201'**):`,
      actions: [
        { label: "Pazartesi 09:00 D201", action: "quick_prompt", param: "Pazartesi 09:00 " + proposedCourse + " D201" },
        { label: "Salı 10:00 LAB-2", action: "quick_prompt", param: "Salı 10:00 " + proposedCourse + " LAB-2" }
      ]
    };
  }

  // -----------------------------------------------------------------------
  // 9. BİTİRME / TAMAMLAMA ONAYI: "tamam", "bitti", "bu kadar"
  // -----------------------------------------------------------------------
  if (raw === "tamam" || raw === "bitti" || raw === "bu kadar" || raw === "yeterli" ||
      raw.includes("program bitti") || raw.includes("tamamdır") || raw.includes("tamamdir")) {
    aiConversationState = null;
    aiPendingCourseName = null;
    return {
      text: `Harika! 🎓 Ders programın başarıyla hazırlandı ve sisteme kaydedildi. Sağ paneldeki tablodan inceleyebilir veya istediğin an yeni dersler ekleyebilirsin.\n\nŞimdi sınav notu hesaplama veya haftalık görevler hakkında yardımcı olmamı ister misin?`,
      actions: [
        { label: "🧮 Sınav Notu Hesapla", action: "quick_prompt", param: "sınav puanı hesaplıcaz" },
        { label: "🎯 2. Hafta Görevleri", action: "quick_prompt", param: "2. hafta görevlerim neler?" },
        { label: "📅 Ders Programına Git", action: "goto_schedule" }
      ]
    };
  }

  // -----------------------------------------------------------------------
  // 10. SINAV PUANI VE HARF NOTU HESAPLAMA (Örn: "vize 70 final 80")
  // -----------------------------------------------------------------------
  var vizeMatch = raw.match(/vize[a-z]*\s*[:=\s]?\s*(\d+)/);
  var finalMatch = raw.match(/final[a-z]*\s*[:=\s]?\s*(\d+)/);

  // Sayılar doğrudan verilmişse (Örn: "vize 70 final 80" veya "70 ve 80")
  if ((vizeMatch && finalMatch) || (aiConversationState === "calculating_grade" && /\b\d{1,3}\s+(?:ve\s+)?\d{1,3}\b/.test(raw))) {
    var vize = 0;
    var fin = 0;
    if (vizeMatch && finalMatch) {
      vize = parseFloat(vizeMatch[1]);
      fin = parseFloat(finalMatch[1]);
    } else {
      var nums = raw.match(/\d{1,3}/g);
      vize = parseFloat(nums[0]);
      fin = parseFloat(nums[1]);
    }

    var avg = Math.round(((vize * 0.4) + (fin * 0.6)) * 10) / 10;

    var cName = "Yazılım Geliştirme";
    if (raw.includes("mimar")) cName = "Yazılım Mimarisi";
    else if (raw.includes("veri")) cName = "Veritabanı Sistemleri";
    else if (raw.includes("algo")) cName = "Algoritma Analizi";
    else if (raw.includes("web")) cName = "Web Programlama";
    else if (raw.includes("test") || raw.includes("kalite")) cName = "Yazılım Test & QA";

    var gradeRes = calculateKtuLetter(avg, fin, false, 55);
    var letter = gradeRes.letter;
    var point = gradeRes.gpa;
    var statusDesc = gradeRes.statusDesc;

    var agnoParam = cName + "|4|" + avg + "|" + letter + "|" + point;
    aiConversationState = null;

    return {
      text: `🧮 **KTÜ Sınav & Not Hesaplama Sonucu:**\n\n- **Ders:** ${cName}\n- **Vize (%40):** ${vize}\n- **Final (%60):** ${fin}\n- **Ağırlıklı Ortalama:** **${avg}**\n- **Harf Notu:** **${letter}** (${point.toFixed(2)})\n- **Durum:** ${statusDesc}\n\nBu notu dönem AGNO hesaplamana eklemek için aşağıdaki butona basabilirsin:`,
      cards: [
        {
          type: "calculator_card",
          title: `${cName}: ${letter} (${avg})`,
          subtitle: `4 Kredi • Katsayı: ${point.toFixed(2)} • ${statusDesc}`,
          actionLabel: "➕ AGNO Tabloma Ekle",
          actionType: "add_agno_course",
          actionParam: agnoParam
        }
      ],
      actions: [
        { label: "➕ Bu Notu AGNO'ya Ekle", action: "add_agno_course", param: agnoParam },
        { label: "📊 Panodaki Notlara Git", action: "goto_grades" }
      ]
    };
  }

  // Sayı verilmemişse kullanıcıya sor
  if ((raw.includes("not") || raw.includes("sınav") || raw.includes("sinav") || raw.includes("agno")) &&
      (raw.includes("hesapla") || raw.includes("hesaplıcaz") || raw.includes("hesaplayalım") || raw.includes("hesaplayalim"))) {
    aiConversationState = "calculating_grade";
    return {
      text: `Memnuniyetle! 🧮 Hangi dersin notunu hesaplayacağız?\n\nBana vize ve final notlarını söyleyebilirsin. Örneğin:\n👉 **'vize 70 final 80'** veya\n👉 **'Yazılım Geliştirme vize 65 final 75'**`,
      actions: [
        { label: "🧮 Vize 70 Final 80 Örneği", action: "quick_prompt", param: "vize 70 final 80 harf notumu hesapla" },
        { label: "📊 AGNO Simülatörünü Aç", action: "open_grade_wizard" }
      ]
    };
  }

  // -----------------------------------------------------------------------
  // 11. NOTLAR VE AGNO TABLOSUNA GİT
  // -----------------------------------------------------------------------
  if (raw.includes("notlarımı göster") || raw.includes("notlarıma bak") || raw.includes("agno") ||
      raw.includes("ortalamam") || raw.includes("harf notları")) {
    return {
      text: `📊 İşte dönem notların ve AGNO hesaplama tablon! Sağ panelden inceleyebilir veya simülatörü açabilirsin:`,
      actions: [
        { label: "📊 Panodaki Notlara Git", action: "goto_grades" },
        { label: "🧮 AGNO Simülatörünü Aç", action: "open_grade_wizard" }
      ]
    };
  }

  // -----------------------------------------------------------------------
  // 12. KİŞİSEL NOT EKLEME & YÖNETİMİ
  // -----------------------------------------------------------------------
  if ((raw.includes("not") || raw.includes("notlar")) && (raw.includes("ekle") || raw.includes("yaz") || raw.includes("kaydet"))) {
    var cleanNote = query.replace(/(?:kişisel\s+)?not(?:lar(?:ım)?a)?\s*(?:ekle|yaz|kaydet)\s*[:\-]?\s*/i, "")
                         .replace(/notu?\s+ekle/i, "")
                         .replace(/ekle|yaz/i, "").trim();
    if (cleanNote && cleanNote.length > 2) {
      addPersonalNoteDirectly("Çalışma Notu", cleanNote);
      return {
        text: `📝 **'${cleanNote}'** kişisel çalışma notlarına kaydedildi!`,
        actions: [
          { label: "📝 Notlara Git", action: "goto_notes" }
        ]
      };
    }
  }

  // -----------------------------------------------------------------------
  // 13. GÖREV TAMAMLAMA
  // -----------------------------------------------------------------------
  if (raw.includes("görev") && (raw.includes("tamamla") || raw.includes("bitir") || raw.includes("onayla") || raw.includes("yaptım"))) {
    var cleanTaskT = query.replace(/(?:şu\s+)?görevi\s+(?:tamamla|bitir|onayla)\s*[:\-]?\s*/i, "")
                          .replace(/(?:görevini|görevi)\s+tamamla/i, "")
                          .replace(/tamamla|bitir/i, "").trim();
    if (cleanTaskT && cleanTaskT.length > 2) {
      var okT = markTaskCompletedDirectly(cleanTaskT, true);
      if (okT) {
        return {
          text: `🎉 Tebrikler! **'${cleanTaskT}'** görevi tamamlandı olarak işaretlendi!`,
          actions: [
            { label: "✅ Tamamlanan Görevler", action: "filter_completed" }
          ]
        };
      }
    }
  }

  // -----------------------------------------------------------------------
  // 14. GÖREV SİLME
  // -----------------------------------------------------------------------
  if (raw.includes("sil") && (raw.includes("görev") || raw.includes("task"))) {
    var cleanTitle = query.replace(/(?:şu\s+)?görevi\s+sil\s*[:\-]?\s*/i, "")
                          .replace(/(?:lütfen\s+)?(?:görevini|görevi)\s+sil/i, "")
                          .replace(/sil/i, "").trim();
    if (cleanTitle && cleanTitle.length > 2) {
      var ok = deleteTaskByTitle(cleanTitle);
      if (ok) {
        return {
          text: `🗑️ **'${cleanTitle}'** görevi başarıyla silindi ve sayaçlar güncellendi.`,
          actions: [
            { label: "📋 Kalan Görevleri Gör", action: "filter_all" }
          ]
        };
      }
    }
    return {
      text: `Hangi görevi silmek istiyorsun? Görevin adını yazabilir veya görev kartlarındaki çöp kutusu simgesine basabilirsin.`,
      actions: [
        { label: "📋 Görevler Tablosu", action: "filter_all" }
      ]
    };
  }

  // -----------------------------------------------------------------------
  // 15. GÖREV EKLEME
  // -----------------------------------------------------------------------
  if (raw.includes("ekle") && (raw.includes("görev") || raw.includes("task"))) {
    var newTaskTitle = query.replace(/(?:şu\s+)?görev(?:i|ini)?\s+ekle\s*[:\-]?\s*/i, "")
                            .replace(/(?:lütfen\s+)?(?:görevini|görevi)\s+ekle/i, "")
                            .replace(/(?:yeni\s+)?görev\s+ekle/i, "")
                            .replace(/ekle/i, "").trim();

    var taskWeek = "2";
    var weekDetect = raw.match(/([1-4])\s*\.?\s*hafta/);
    if (weekDetect) taskWeek = weekDetect[1];

    if (newTaskTitle && newTaskTitle.length > 2) {
      addNewTaskDirectly(newTaskTitle, "AkademiX AI tarafından tanımlanan teknik görev.", taskWeek, "Yüksek", "Geliştirme");
      return {
        text: `✨ **'${newTaskTitle}'** görevi **${taskWeek}. Hafta** planına başarıyla eklendi!`,
        actions: [
          { label: `🔍 ${taskWeek}. Hafta Görevlerini Filtrele`, action: "filter_week", param: taskWeek },
          { label: "📋 Tüm Görevleri Gör", action: "filter_all" }
        ]
      };
    }
  }

  // -----------------------------------------------------------------------
  // 16. HAFTALIK MÜFREDAT KONTROLÜ
  // -----------------------------------------------------------------------
  var weekMatch = raw.match(/([1-4])\s*\.?\s*hafta/);
  if (weekMatch) {
    var wNo = weekMatch[1];
    var weekRows = document.querySelectorAll('.task-row[data-week="' + wNo + '"]');
    var doneRows = document.querySelectorAll('.task-row[data-week="' + wNo + '"].completed');
    return {
      text: `**${wNo}. Hafta** modülünde toplam **${weekRows.length} teknik görev** var (Tamamlanan: **${doneRows.length}**).\n\nAşağıdaki kart üzerinden haftanın hedeflerini açabilir veya görev listesini filtreleyebilirsin:`,
      cards: [
        {
          type: "week_card",
          title: wNo + ". Hafta Öğrenme Modülü",
          stats: doneRows.length + "/" + weekRows.length + " Görev Tamamlandı",
          actionLabel: "📖 Haftayı İncele",
          actionType: "open_week",
          actionParam: wNo
        }
      ],
      actions: [
        { label: `🔍 ${wNo}. Hafta Görevlerini Filtrele`, action: "filter_week", param: wNo }
      ]
    };
  }

  // -----------------------------------------------------------------------
  // 17. KTÜ 30 KİŞİ KURALI & ÇAN EĞRİSİ
  // -----------------------------------------------------------------------
  if (raw.includes("30 kişi") || raw.includes("30 kisi") || raw.includes("çan") || raw.includes("can") || raw.includes("bds") || raw.includes("mds")) {
    return {
      text: `**KTÜ Senatosu Not ve Değerlendirme Kuralları:**\n\n1. **30 Kişi Kuralı:**\n   - Sınıf mevcudu **30'dan azsa** Mutlak Değerlendirme Sistemi (MDS) uygulanır; harf notları sabittir (90=AA, 80=BA, 75=BB... 40=DD).\n   - Sınıf mevcudu **30 ve üzeriyse** Bağıl Değerlendirme Sistemi (BDS / Çan Eğrisi) devreye girer; harf notları sınıf ortalamasına (HBN) göre belirlenir.\n2. **Final Barajı:** Final sınavından **en az 50** alma zorunluluğu vardır. 50'nin altı doğrudan **FF** kalır.`,
      actions: [
        { label: "🧮 AGNO Simülatörünü Aç", action: "open_grade_wizard" },
        { label: "📊 Panodaki Notlara Git", action: "goto_grades" }
      ]
    };
  }

  // -----------------------------------------------------------------------
  // 18. TEMA DEĞİŞTİRME
  // -----------------------------------------------------------------------
  if (raw.includes("karanlık") || raw.includes("aydınlık") || raw.includes("tema") || raw.includes("dark") || raw.includes("light")) {
    return {
      text: `AkademiX temasını değiştirebilirsin:`,
      actions: [
        { label: "🌙/☀️ Temayı Şimdi Değiştir", action: "toggle_theme" }
      ]
    };
  }

  // -----------------------------------------------------------------------
  // 19. AKADEMİX REHBERİ
  // -----------------------------------------------------------------------
  if (raw.includes("akademix") || raw.includes("nasıl kullanılır") || raw.includes("rehber") || raw.includes("ne işe yarar")) {
    return {
      text: `**🏔️ AkademiX • KTÜ Öğrenci Başarı ve Ders Deneyimi Portalı**\n\nAkademiX akış şemasındaki tüm özellikleri benimle yönetebilirsin:\n- 📅 *"bana ders programı oluştur"* veya *"Pazartesi 09:00 Yazılım Geliştirme D201 ekle"*\n- 🧮 *"vize 70 final 80 harf notumu hesapla"*\n- 🎯 *"2. haftaya testleri hazırla görevini ekle"*\n- 📝 *"kişisel notlarıma toplantı notu yaz"*`,
      actions: [
        { label: "📅 Ders Programı Oluştur", action: "quick_prompt", param: "ders programı oluşturcaz" },
        { label: "🧮 Sınav Notu Hesapla", action: "quick_prompt", param: "sınav puanı hesaplıcaz" },
        { label: "📋 Tüm Görevleri Gör", action: "filter_all" }
      ]
    };
  }

  // -----------------------------------------------------------------------
  // 20. FALLBACK
  // -----------------------------------------------------------------------
  var fallbackName = currentUser ? currentUser.name : "İsmail";
  return {
    text: `Merhaba **${fallbackName}**! Sana şu konularda yardımcı olabilirim:\n- 📅 *"ders programı oluşturcaz"* veya *"Salı 10:00 Veritabanı D101"*\n- 🧮 *"vize 70 final 80 harf notumu hesapla"*\n- 🎯 *"2. hafta görevlerimi göster"* veya *"görev ekle ..."*\n- 📝 *"kişisel notlarıma X yaz"*\n\nNe yapmak istersin?`,
    actions: [
      { label: "📅 Ders Programı Oluştur", action: "quick_prompt", param: "ders programı oluşturcaz" },
      { label: "🧮 Vize 70 Final 80 Hesapla", action: "quick_prompt", param: "vize 70 final 80 harf notumu hesapla" },
      { label: "🎯 2. Hafta Görevlerim", action: "quick_prompt", param: "2. hafta görevlerim neler?" }
    ]
  };
}

function executeAiAction(actionType, param) {
  if (actionType === "open_ai_settings") {
    openAiApiSettingsModal();
  } else if (actionType === "quick_demo_login") {
    quickDemoLogin();
  } else if (actionType === "filter_week") {
    document.getElementById("filter-week-select").value = param;
    filterTasks();
    document.getElementById("tasks-section").scrollIntoView({ behavior: "smooth", block: "start" });
    showPortalToast(param + ". Hafta görevleri listelendi! 📋");
  } else if (actionType === "filter_high_priority") {
    filterByStatCard('high-priority');
    showPortalToast("Yüksek öncelikli görevler filtrelendi! 🔥");
  } else if (actionType === "filter_completed") {
    filterByStatCard('completed');
    showPortalToast("Tamamlanan görevler listelendi! ✅");
  } else if (actionType === "filter_all") {
    filterByStatCard('all');
  } else if (actionType === "open_week") {
    showWeekModal(parseInt(param, 10));
  } else if (actionType === "open_grade_wizard") {
    openCourseGradeWizard();
  } else if (actionType === "add_agno_course") {
    var parts = String(param).split("|");
    var cName = parts[0] || "Yazılım Geliştirme";
    var cCredit = parseFloat(parts[1]);
    if (isNaN(cCredit)) cCredit = 4;
    var cAvg = parseFloat(parts[2]);
    if (isNaN(cAvg)) cAvg = 0;
    var cLetter = parts[3] || "FF";
    var cPoint = parseFloat(parts[4]);
    if (isNaN(cPoint)) cPoint = 0;
    addAgnoCourseDirectly(cName, cCredit, cAvg, cLetter, cPoint);
  } else if (actionType === "create_sample_schedule") {
    createDefaultScheduleDirectly();
  } else if (actionType === "clear_schedule") {
    clearScheduleDirectly();
    aiConversationState = "building_schedule";
    aiPendingCourseName = null;
    appendAiBotMessage({
      text: "🧹 Ders tablon sıfırlandı! Şimdi bana eklemek istediğin ilk dersini söyleyebilirsin (Örn: **'Pazartesi 09:00 Yazılım Geliştirme D201'**):",
      actions: [
        { label: "📅 Panodaki Tabloyu Gör", action: "goto_schedule" }
      ]
    });
  } else if (actionType === "finish_schedule") {
    aiConversationState = null;
    aiPendingCourseName = null;
    showPortalToast("Ders programı başarıyla kaydedildi! 🎓");
  } else if (actionType === "goto_grades") {
    var el = document.getElementById("grades-card") || document.querySelector(".side-stack");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  } else if (actionType === "goto_schedule") {
    var el = document.getElementById("schedule-card");
    if (!el) el = document.querySelector(".side-stack");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  } else if (actionType === "goto_notes") {
    var el = document.getElementById("personal-notes-container");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    var inp = document.getElementById("p-note-title");
    if (inp) inp.focus();
    showPortalToast("Kişisel Notlar alanına gidildi 📝");
  } else if (actionType === "open_add_course") {
    var el = document.querySelector(".side-stack");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    toggleAddCourseForm();
  } else if (actionType === "open_create_task") {
    openCreateTaskModal();
  } else if (actionType === "open_cards") {
    toggleTaskCardsPanel(true);
  } else if (actionType === "toggle_theme") {
    togglePortalTheme();
  } else if (actionType === "logout_action") {
    logoutStudent();
  } else if (actionType === "quick_prompt") {
    sendAiQuickPrompt(param);
  } else if (actionType === "focus_task") {
    var rows = document.querySelectorAll(".task-row");
    rows.forEach(function(r) {
      var title = r.querySelector(".task-title");
      if (title && title.textContent.trim().toLowerCase().includes(param.toLowerCase())) {
        r.style.display = "flex";
        r.scrollIntoView({ behavior: "smooth", block: "center" });
        r.classList.add("task-focus-glow");
        setTimeout(function() { r.classList.remove("task-focus-glow"); }, 2400);
      }
    });
  }
}
