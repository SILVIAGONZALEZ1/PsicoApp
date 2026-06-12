// emotions.js — integración con modelo de análisis emocional y render simple
import { detectEmotion } from "./api.js";
import { saveDiary, loadDiary } from "./storage.js";

const EMOTION_MODEL = "bhadresh-savani/distilbert-base-uncased-emotion"; // placeholder

async function analyzeEmotion(text) {
  const result = await detectEmotion(EMOTION_MODEL, text, {
    timeout: 12000,
    retries: 1,
  });
  return result; // array [{label,score},...]
}

function renderEmotionCard(parent, labels) {
  parent.innerHTML = "";
  if (!labels || labels.length === 0) {
    parent.textContent = "No se detectó emoción.";
    return;
  }
  const top = labels[0];
  const title = document.createElement("h4");
  title.textContent = `Emoción principal: ${top.label} (${Math.round(top.score * 100)}%)`;
  parent.appendChild(title);
  const bar = document.createElement("div");
  bar.className = "card";
  labels.slice(0, 5).forEach((l) => {
    const row = document.createElement("div");
    row.style.display = "flex";
    row.style.justifyContent = "space-between";
    row.style.margin = "6px 0";
    const name = document.createElement("div");
    name.textContent = l.label;
    const pct = document.createElement("div");
    pct.textContent = Math.round(l.score * 100) + "%";
    row.appendChild(name);
    row.appendChild(pct);
    bar.appendChild(row);
  });
  parent.appendChild(bar);
}

export { analyzeEmotion, renderEmotionCard };
