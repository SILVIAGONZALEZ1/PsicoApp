// app.js — inicialización, control de vistas, PWA and settings
import {
  loadSettings,
  saveSettings,
  exportData,
  clearAll,
  loadDiary,
  saveDiary,
  loadChats,
} from "./storage.js";
import { analyzeEmotion, renderEmotionCard } from "./emotions.js";

document.addEventListener("DOMContentLoaded", () => {
  // tabs
  document.querySelectorAll(".tab").forEach((btn) =>
    btn.addEventListener("click", () => {
      document
        .querySelectorAll(".tab")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const t = btn.dataset.tab;
      document
        .querySelectorAll(".view")
        .forEach((v) => v.classList.remove("active"));
      document.getElementById("view-" + t).classList.add("active");
    }),
  );

  // settings modal open/close
  const modal = document.getElementById("settingsModal");
  document.getElementById("btnSettings").addEventListener("click", () => {
    modal.setAttribute("aria-hidden", "false");
  });
  document.getElementById("closeSettings").addEventListener("click", () => {
    modal.setAttribute("aria-hidden", "true");
  });

  // apply theme from settings
  const settings = loadSettings();
  const themeSelect = document.getElementById("themeSelect");
  const applyTheme = (val) => {
    if (val === "auto") {
      const prefers =
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;
      document.body.setAttribute("data-theme", prefers ? "dark" : "light");
    } else {
      document.body.setAttribute("data-theme", val);
    }
  };
  themeSelect.value = settings.theme || "auto";
  applyTheme(themeSelect.value);
  themeSelect.addEventListener("change", () => {
    const v = themeSelect.value;
    saveSettings(Object.assign({}, settings, { theme: v }));
    applyTheme(v);
  });

  // diary
  const diaryForm = document.getElementById("diaryForm");
  const diaryList = document.getElementById("diaryList");
  function refreshDiary() {
    const entries = loadDiary();
    diaryList.innerHTML = "";
    entries
      .slice()
      .reverse()
      .forEach((e) => {
        const card = document.createElement("div");
        card.className = "card";
        const h = document.createElement("strong");
        h.textContent = `${e.date} — ${e.mood}`;
        const p = document.createElement("p");
        p.textContent = e.notes;
        card.appendChild(h);
        card.appendChild(p);
        diaryList.appendChild(card);
      });
  }
  refreshDiary();

  diaryForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const date = document.getElementById("diaryDate").value;
    const mood = document.getElementById("diaryMood").value;
    const notes = document.getElementById("diaryNotes").value.trim();
    const list = loadDiary();
    list.push({ date, mood, notes, ts: Date.now() });
    saveDiary(list);
    diaryForm.reset();
    refreshDiary();
    refreshWellness();
    refreshHistory();
  });

  // export data
  document.getElementById("exportData").addEventListener("click", () => {
    const data = exportData();
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "psicoapp-data.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  // clear history
  document.getElementById("btnClear").addEventListener("click", () => {
    const confirmNeeded = document.getElementById("clearConfirm").checked;
    if (confirmNeeded) {
      if (
        !confirm(
          "¿Borrar todo el historial y datos? Esta acción no se puede deshacer.",
        )
      )
        return;
    }
    clearAll();
    location.reload();
  });

  // basic wellness panel: aggregate diary moods
  function refreshWellness() {
    const container = document.getElementById("wellnessStats");
    const diary = loadDiary();
    const counts = {};
    diary.forEach((d) => (counts[d.mood] = (counts[d.mood] || 0) + 1));
    container.innerHTML = "";
    Object.keys(counts).forEach((k) => {
      const p = document.createElement("div");
      p.textContent = `${k}: ${counts[k]}`;
      container.appendChild(p);
    });
  }
  refreshWellness();

  // history view: conversations + diary entries
  function refreshHistory() {
    const list = document.getElementById("historyList");
    list.innerHTML = "";
    const chats = loadChats();
    Object.keys(chats).forEach((id) => {
      const messages = chats[id] || [];
      const last = messages[messages.length - 1];
      const el = document.createElement("div");
      el.className = "card";
      const title = document.createElement("strong");
      title.textContent = `Conversación: ${id}`;
      const preview = document.createElement("div");
      preview.style.fontSize = "13px";
      preview.style.color = "#666";
      preview.textContent = last ? String(last.text).slice(0, 120) : "vacía";
      el.appendChild(title);
      el.appendChild(preview);
      list.appendChild(el);
    });
    const diary = loadDiary();
    if (diary.length) {
      const h = document.createElement("h3");
      h.textContent = "Entradas de diario";
      list.appendChild(h);
    }
    diary
      .slice()
      .reverse()
      .forEach((e) => {
        const d = document.createElement("div");
        d.className = "card";
        const h = document.createElement("strong");
        h.textContent = `${e.date} — ${e.mood}`;
        const p = document.createElement("p");
        p.textContent = e.notes;
        d.appendChild(h);
        d.appendChild(p);
        list.appendChild(d);
      });
  }
  refreshHistory();

  // Service Worker registration
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/service-worker.js").catch(() => {});
  }
});
