// chat.js — lógica del chat, renderizado y conexión con api.js y storage.js
import { generateReply } from "./api.js";
import { saveChat, loadChats } from "./storage.js";
import { analyzeEmotion } from "./emotions.js";

const CHAT_MODEL = "gpt2"; // placeholder — cambiar por modelo de Hugging Face adecuado

const chatWindow = document.getElementById("chatWindow");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");

function sanitize(s) {
  const div = document.createElement("div");
  div.textContent = s;
  return div.innerHTML;
}

function renderMessage(text, from = "bot", meta = {}) {
  const el = document.createElement("div");
  el.className = "chat-bubble " + (from === "me" ? "from-me" : "from-bot");
  el.innerHTML = sanitize(text);
  if (meta.emotions && meta.emotions.length) {
    const m = meta.emotions[0];
    const badge = document.createElement("div");
    badge.style.fontSize = "12px";
    badge.style.opacity = "0.85";
    badge.style.marginTop = "6px";
    badge.textContent = `${m.label} ${Math.round(m.score * 100)}%`;
    el.appendChild(badge);
  }
  chatWindow.appendChild(el);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

let history = loadChats();
const CONV_ID = "default";
let messages = history[CONV_ID] || [];
messages.forEach((m) => renderMessage(m.text, m.from));

chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;
  renderMessage(text, "me");
  messages.push({ from: "me", text, ts: Date.now() });
  saveChat(CONV_ID, messages);
  chatInput.value = "";

  // indicador de escritura
  const typing = document.createElement("div");
  typing.className = "chat-bubble from-bot";
  typing.id = "typing";
  typing.textContent = "Escribiendo...";
  chatWindow.appendChild(typing);
  chatWindow.scrollTop = chatWindow.scrollHeight;

  try {
    const reply = await generateReply(CHAT_MODEL, text, {
      timeout: 20000,
      retries: 2,
    });
    const r = String(reply).trim();
    const botText = r || "Lo siento, no obtuve respuesta.";
    const t = document.getElementById("typing");
    if (t) t.remove();
    let emotions = [];
    try {
      emotions = await analyzeEmotion(botText);
    } catch (e) {
      emotions = [];
    }
    renderMessage(botText, "bot", { emotions });
    messages.push({ from: "bot", text: botText, ts: Date.now(), emotions });
    saveChat(CONV_ID, messages);
  } catch (err) {
    const t = document.getElementById("typing");
    if (t) t.remove();
    renderMessage("Error al obtener respuesta: " + (err.message || err), "bot");
  }
});

export { renderMessage };
