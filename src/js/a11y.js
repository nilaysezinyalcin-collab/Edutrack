/**
 * AkademiX - Erişilebilirlik (a11y) yardımcıları (Issue #5)
 * - Görev onay kutularına görev adını içeren erişilebilir ad verir
 * - Sadece simge içeren butonlara (×, 🗑️) anlamlı ad verir
 * - role="button" olan öğelerin Enter / Boşluk tuşlarıyla çalışmasını sağlar
 * - Esc tuşu ile açık pencereleri (modal) kapatır
 */
(function () {
  "use strict";

  // Görev satırlarındaki onay kutusu ve silme butonlarını etiketle
  function labelTaskControls(root) {
    (root || document).querySelectorAll(".task-row").forEach(function (row) {
      var titleEl = row.querySelector(".task-title");
      var title = titleEl ? titleEl.textContent.trim() : "görev";
      var chk = row.querySelector(".task-checkbox-input");
      if (chk) chk.setAttribute("aria-label", "Tamamlandı olarak işaretle: " + title);
      var del = row.querySelector(".btn-task-delete");
      if (del) del.setAttribute("aria-label", "Görevi sil: " + title);
    });
  }

  // Metni olmayan (yalnızca simge) butonlara ad ver
  function labelIconButtons(root) {
    (root || document).querySelectorAll("button:not([aria-label])").forEach(function (btn) {
      var text = btn.textContent.trim();
      if (/[A-Za-zÇĞİÖŞÜçğıöşü]{2}/.test(text)) return; // görünür yazısı var
      if (btn.title) { btn.setAttribute("aria-label", btn.title); return; }
      if (text === "×" || text === "✕") btn.setAttribute("aria-label", "Kapat / Sil");
    });
  }

  function refresh() {
    labelTaskControls();
    labelIconButtons();
  }

  // role="button" öğeleri klavyeyle tetiklenebilsin
  document.addEventListener("keydown", function (e) {
    var el = e.target;
    if (el && el.getAttribute && el.getAttribute("role") === "button" &&
      (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      el.click();
    }
  });

  // Açık modalı bul
  function getActiveModal() {
    var modals = document.querySelectorAll('.modal-overlay[role="dialog"]');
    for (var i = modals.length - 1; i >= 0; i--) {
      if (getComputedStyle(modals[i]).display !== "none") return modals[i];
    }
    return null;
  }

  function getFocusable(container) {
    return Array.prototype.slice.call(
      container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter(function (el) {
      return el.offsetParent !== null;
    });
  }

  var lastFocusedBeforeModal = null;

  function syncModalFocus() {
    var active = getActiveModal();
    if (active && !active.contains(document.activeElement)) {
      if (document.activeElement && document.activeElement !== document.body) {
        lastFocusedBeforeModal = document.activeElement;
      }
      var items = getFocusable(active);
      if (items.length > 0) items[0].focus();
    } else if (!active && lastFocusedBeforeModal) {
      var prev = lastFocusedBeforeModal;
      lastFocusedBeforeModal = null;
      if (typeof prev.focus === "function" && document.contains(prev)) {
        try { prev.focus(); } catch (err) { /* ignore */ }
      }
    }
  }

  // Modal içinde odak hapsi (Tab / Shift+Tab)
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Tab") return;
    var active = getActiveModal();
    if (!active) return;
    var items = getFocusable(active);
    if (items.length === 0) return;
    var first = items[0];
    var last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  // Esc ile açık modalları ve AI çekmecesini kapat
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var closers = ["closeWeekModal", "closeCreateTaskModal", "closeCourseGradeWizard", "closeAiApiSettingsModal"];
    closers.forEach(function (fn) {
      if (typeof window[fn] === "function") {
        try { window[fn](); } catch (err) { /* modal zaten kapalı */ }
      }
    });
    if (typeof window.toggleAiDrawer === "function") {
      try { window.toggleAiDrawer(false); } catch (err) { /* çekmece zaten kapalı */ }
    }
    syncModalFocus();
  });

  // Görevler, notlar ve modallar dinamik değiştiği için DOM değişikliklerini izle
  document.addEventListener("DOMContentLoaded", function () {
    refresh();
    var pending = false;
    new MutationObserver(function () {
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () {
        pending = false;
        refresh();
        syncModalFocus();
      });
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["style"] });
  });
})();
