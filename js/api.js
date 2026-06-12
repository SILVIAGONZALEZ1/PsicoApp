// api.js — llamadas a la API de Hugging Face con timeout, reintentos y manejo básico
const HF_TOKEN = "COLOCAR_TOKEN_AQUI"; // <-- reemplazar por su token en entorno seguro
const HF_BASE = "https://api-inference.huggingface.co/models";

async function hfRequest(
  model,
  body = {},
  { timeout = 15000, retries = 2 } = {},
) {
  if (!HF_TOKEN || HF_TOKEN === "COLOCAR_TOKEN_AQUI") {
    throw new Error("HF token no configurado. Coloque su token en js/api.js");
  }

  const url = `${HF_BASE}/${encodeURIComponent(model)}`;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${HF_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) {
        const text = await res.text().catch(() => "{}");
        throw new Error(`HF ${res.status}: ${text}`);
      }
      return await res.json();
    } catch (err) {
      clearTimeout(timer);
      if (attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    }
  }
}

// Generador de texto (chat/respuesta)
async function generateReply(model, prompt, options = {}) {
  const body = {
    inputs: prompt,
    parameters: { max_new_tokens: 250, temperature: 0.7 },
    options: { wait_for_model: true },
  };
  const json = await hfRequest(model, body, options);
  // Algunos modelos devuelven { generated_text } u otros una lista. Normalizamos.
  if (typeof json === "string") return json;
  if (Array.isArray(json) && json[0]?.generated_text)
    return json[0].generated_text;
  if (json.generated_text) return json.generated_text;
  // En caso de modelos conversacionales que devuelven tokens u objetos, extraer texto plano
  try {
    return JSON.stringify(json);
  } catch (e) {
    return String(json);
  }
}

// Detección de emociones — espera un modelo de clasificación que devuelva array {label,score}
async function detectEmotion(model, text, options = {}) {
  const body = { inputs: text, options: { wait_for_model: true } };
  const json = await hfRequest(model, body, options);
  // Normalizar respuesta esperada: [{label,score}, ...]
  if (Array.isArray(json)) return json;
  return [];
}

export { HF_TOKEN, generateReply, detectEmotion };
