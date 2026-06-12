// storage.js — wrapper ligero para LocalStorage con nombrespaced keys
const KEY = "psicoapp_v1";

function _get() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch (e) {
    return {};
  }
}
function _set(obj) {
  localStorage.setItem(KEY, JSON.stringify(obj));
}

function saveChat(conversationId, messages) {
  const s = _get();
  s.chats = s.chats || {};
  s.chats[conversationId] = messages;
  _set(s);
}
function loadChats() {
  const s = _get();
  return s.chats || {};
}

function saveDiary(entries) {
  const s = _get();
  s.diary = entries;
  _set(s);
}
function loadDiary() {
  const s = _get();
  return s.diary || [];
}

function saveSettings(settings) {
  const s = _get();
  s.settings = settings;
  _set(s);
}
function loadSettings() {
  const s = _get();
  return s.settings || { theme: "auto" };
}

function exportData() {
  return JSON.stringify(_get(), null, 2);
}
function clearAll() {
  localStorage.removeItem(KEY);
}

export {
  saveChat,
  loadChats,
  saveDiary,
  loadDiary,
  saveSettings,
  loadSettings,
  exportData,
  clearAll,
};
