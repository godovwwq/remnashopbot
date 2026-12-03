#!/usr/bin/env node
/**
 * Генерация всего звука эпизода через ElevenLabs REST API.
 *
 *   node scripts/generate-audio.mjs all|voice|sfx|music
 *
 * Читает src/episode.json, пишет mp3 в public/audio/** и тайминги в src/manifest.json.
 * Уже готовые файлы не перегенерируются (экономит кредиты); FORCE=1 — пересоздать всё.
 * Ключ: переменная окружения ELEVENLABS_API_KEY (в GitHub — секрет репозитория).
 */
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const API = "https://api.elevenlabs.io";
const KEY = process.env.ELEVENLABS_API_KEY;
const FORCE = process.env.FORCE === "1";
const MODE = process.argv[2] ?? "all";

if (!KEY) {
  console.error("Нет ELEVENLABS_API_KEY. Задай ключ в окружении (в GitHub: Settings > Secrets > Actions).");
  process.exit(1);
}

if (!["all", "voice", "sfx", "music"].includes(MODE)) {
  console.error(`Неизвестный режим "${MODE}". Допустимо: all, voice, sfx, music.`);
  process.exit(1);
}

const EPISODE = process.env.EPISODE ?? "ep1";
if (!["ep0", "ep1"].includes(EPISODE)) {
  console.error(`Неизвестный EPISODE "${EPISODE}". Допустимо: ep0, ep1.`);
  process.exit(1);
}

// ep1 — прежние пути (его звук уже в кеше); ep0 — отдельная папка и манифест.
const episodePath =
  EPISODE === "ep0"
    ? path.join(ROOT, "src", "ep0", "episode.json")
    : path.join(ROOT, "src", "episode.json");
const manifestPath =
  EPISODE === "ep0"
    ? path.join(ROOT, "src", "ep0", "manifest.json")
    : path.join(ROOT, "src", "manifest.json");
const AUDIO = EPISODE === "ep0" ? "audio-ep0" : "audio";
const episode = JSON.parse(await readFile(episodePath, "utf8"));
const TOTAL = episode.totalSeconds ?? 60;
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
manifest.warnings = [];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const warn = (message) => {
  console.warn(`! ${message}`);
  manifest.warnings.push(message);
};

/** POST с повтором на 429 и 5xx. Возвращает Response или бросает ошибку с телом ответа. */
async function post(route, body, attempts = 4) {
  let lastError = "";
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const response = await fetch(`${API}${route}`, {
      method: "POST",
      headers: { "xi-api-key": KEY, "content-type": "application/json", accept: "*/*" },
      body: JSON.stringify(body),
    });
    if (response.ok) {
      return response;
    }
    lastError = `${response.status} ${(await response.text()).slice(0, 400)}`;
    if (response.status === 429 || response.status >= 500) {
      await sleep(1500 * attempt);
      continue;
    }
    break;
  }
  throw new Error(`${route}: ${lastError}`);
}

async function save(relativeFile, buffer) {
  const target = path.join(ROOT, "public", relativeFile);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, buffer);
}

const exists = (relativeFile) => existsSync(path.join(ROOT, "public", relativeFile));

/* ------------------------------ ГОЛОСА ------------------------------ */

let premadeVoices = null;

async function resolveVoice(spec) {
  if (!spec.voiceId.startsWith("auto:")) {
    return spec.voiceId;
  }
  if (!premadeVoices) {
    const response = await fetch(`${API}/v1/voices`, { headers: { "xi-api-key": KEY } });
    premadeVoices = response.ok ? (await response.json()).voices ?? [] : [];
  }
  const pick = premadeVoices.find(
    (voice) =>
      voice.category === "premade" &&
      voice.labels?.gender === "male" &&
      ["young", "middle_aged"].includes(voice.labels?.age ?? ""),
  );
  return pick?.voice_id ?? spec.fallback;
}

/** Слова с относительным временем (мс) из посимвольного выравнивания. */
function wordsFromAlignment(alignment, prefix, text) {
  const chars = alignment.characters ?? [];
  const starts = alignment.character_start_times_seconds ?? [];
  const ends = alignment.character_end_times_seconds ?? [];
  const joined = chars.join("");

  let offset = joined.startsWith(prefix) ? prefix.length : joined.indexOf(text.slice(0, 8));
  if (offset < 0) {
    offset = 0;
  }

  const words = [];
  let current = null;

  for (let i = offset; i < chars.length; i++) {
    if (/\s/.test(chars[i])) {
      if (current) {
        words.push(current);
        current = null;
      }
      continue;
    }
    if (!current) {
      current = { text: "", startMs: Math.round(starts[i] * 1000), endMs: 0 };
    }
    current.text += chars[i];
    current.endMs = Math.round(ends[i] * 1000);
  }
  if (current) {
    words.push(current);
  }
  return words;
}

/** Запасная оценка слов, если API не вернул выравнивание. */
function estimateWords(text, durationMs) {
  const parts = text.split(/\s+/).filter(Boolean);
  const total = parts.reduce((sum, word) => sum + word.length + 1, 0);
  let cursor = 0;
  return parts.map((word) => {
    const length = ((word.length + 1) / total) * durationMs;
    const item = { text: word, startMs: Math.round(cursor), endMs: Math.round(cursor + length) };
    cursor += length;
    return item;
  });
}

async function synthesize(line, spec) {
  const prefix = line.tags ? `${line.tags} ` : "";
  const sentText = `${prefix}${line.text}`;
  const body = {
    text: sentText,
    model_id: "eleven_v4",
    language_code: "ru",
    voice_settings: { stability: spec.stability, similarity_boost: spec.similarity },
  };

  const candidates = [...new Set([await resolveVoice(spec), spec.fallback])];
  let lastError = null;

  for (const voiceId of candidates) {
    try {
      const response = await post(
        `/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_128`,
        body,
      );
      const data = await response.json();
      const alignment = data.alignment ?? data.normalized_alignment;
      const ends = alignment?.character_end_times_seconds ?? [];
      const duration = ends.length > 0 ? ends[ends.length - 1] + 0.12 : 0;
      return {
        audio: Buffer.from(data.audio_base64, "base64"),
        duration,
        words: alignment ? wordsFromAlignment(alignment, prefix, line.text) : [],
      };
    } catch (error) {
      lastError = error;
    }

    try {
      const response = await post(`/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, body);
      const audio = Buffer.from(await response.arrayBuffer());
      return { audio, duration: (audio.length * 8) / 128000, words: [] };
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError ?? new Error(`Не удалось озвучить ${line.id}`);
}

async function generateVoice() {
  const sorted = [...episode.lines].sort((a, b) => a.at - b.at);
  const previous = new Map(manifest.voice.map((entry) => [entry.id, entry]));
  const result = [];
  let previousEnd = Number.NEGATIVE_INFINITY;

  for (const line of sorted) {
    const spec = episode.voices[line.speaker];
    const file = `${AUDIO}/voice/${line.id}.mp3`;
    const start = Math.max(line.at, previousEnd + line.gap);
    const old = previous.get(line.id);
    let duration;
    let relWords;

    if (!FORCE && old && exists(file)) {
      duration = old.end - old.start;
      relWords = old.words.map((word) => ({
        ...word,
        startMs: word.startMs - Math.round(old.start * 1000),
        endMs: word.endMs - Math.round(old.start * 1000),
      }));
      console.log(`= ${line.id}: уже есть, пропускаю`);
    } else {
      console.log(`+ ${line.id} (${spec.label})`);
      const made = await synthesize(line, spec);
      await save(file, made.audio);
      duration = made.duration;
      relWords = made.words.length > 0 ? made.words : estimateWords(line.text, duration * 1000);
      if (made.words.length === 0) {
        warn(`${line.id}: нет посимвольных таймингов, слова субтитров оценены на глаз`);
      }
    }

    const shift = Math.round(start * 1000);
    result.push({
      id: line.id,
      speaker: line.speaker,
      file,
      start,
      end: start + duration,
      words: relWords.map((word) => ({
        text: word.text,
        startMs: word.startMs + shift,
        endMs: word.endMs + shift,
      })),
    });
    previousEnd = start + duration;
  }

  manifest.voice = result;
  const overrun = result.find((item) => item.end > TOTAL - 0.5);
  if (overrun) {
    warn(`реплика ${overrun.id} заканчивается на ${overrun.end.toFixed(1)} с: ролик длится ${TOTAL} с`);
  }
  for (const item of result) {
    const planned = episode.lines.find((entry) => entry.id === item.id)?.at ?? item.start;
    if (item.start - planned > 1.5) {
      warn(`реплика ${item.id} сдвинулась на ${(item.start - planned).toFixed(1)} с позже плана: сократите текст предыдущей`);
    }
  }
}

/* ------------------------------- SFX -------------------------------- */

async function generateSfx() {
  const result = [];

  for (const spec of episode.sfx) {
    const file = `${AUDIO}/sfx/${spec.id}.mp3`;

    if (!FORCE && exists(file)) {
      console.log(`= ${spec.id}: уже есть`);
      result.push({ id: spec.id, file });
      continue;
    }

    console.log(`+ sfx ${spec.id}`);
    const duration = Math.min(30, Math.max(0.5, spec.duration));
    const attempts = [
      { model_id: "eleven_text_to_sound_v3" },
      { model_id: "eleven_text_to_sound_v2" },
    ];

    let saved = false;
    for (const extra of attempts) {
      try {
        const response = await post("/v1/sound-generation?output_format=mp3_44100_128", {
          text: spec.prompt,
          duration_seconds: duration,
          prompt_influence: 0.5,
          loop: spec.loop === true,
          ...extra,
        });
        await save(file, Buffer.from(await response.arrayBuffer()));
        saved = true;
        break;
      } catch (error) {
        console.warn(`  ${extra.model_id}: ${error.message}`);
      }
    }

    if (saved) {
      result.push({ id: spec.id, file });
    } else {
      warn(`sfx ${spec.id} не сгенерирован, ролик пойдёт без него`);
    }
  }

  manifest.sfx = result;
}

/* ------------------------------ МУЗЫКА ------------------------------ */

async function generateMusic() {
  const file = `${AUDIO}/music/score.mp3`;

  if (!FORCE && exists(file)) {
    console.log("= музыка уже есть");
    manifest.music = { file };
    return;
  }

  console.log("+ музыка");
  const plan = {
    chunks: episode.music.chunks.map((chunk) => ({
      text: chunk.text,
      duration_ms: chunk.duration_ms,
      positive_styles: chunk.positive_styles,
      negative_styles: chunk.negative_styles,
      context_adherence: "high",
    })),
  };

  try {
    const response = await post("/v1/music?output_format=mp3_44100_192", {
      composition_plan: plan,
      model_id: "music_v2_5",
    });
    await save(file, Buffer.from(await response.arrayBuffer()));
    manifest.music = { file };
  } catch (error) {
    warn(`музыка не сгенерирована: ${error.message}`);
  }
}

/* -------------------------------- RUN ------------------------------- */

const run = async (name, fn) => {
  try {
    await fn();
  } catch (error) {
    console.error(`Ошибка этапа "${name}": ${error.message}`);
    warn(`этап ${name} упал: ${error.message}`);
  }
};

if (MODE === "all" || MODE === "voice") {
  await run("voice", generateVoice);
}
if (MODE === "all" || MODE === "sfx") {
  await run("sfx", generateSfx);
}
if (MODE === "all" || MODE === "music") {
  await run("music", generateMusic);
}

manifest.generatedAt = new Date().toISOString();
await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

console.log(
  `\nГотово: голос ${manifest.voice.length}, sfx ${manifest.sfx.length}, музыка ${manifest.music ? "да" : "нет"}.`,
);
if (manifest.warnings.length > 0) {
  console.log(`Предупреждения (${manifest.warnings.length}):`);
  manifest.warnings.forEach((message) => console.log(`  - ${message}`));
}

// Сборка падает только когда звуковой слой пропал целиком: без реплик
// нет и субтитров. Отсутствие музыки или части эффектов не критично —
// procedural fallback (make-score.mjs) добьёт музыку, остальное не блокирует.
if (manifest.voice.length === 0) {
  console.error("Озвучка не сгенерирована вовсе — остановка.");
  process.exit(2);
}

