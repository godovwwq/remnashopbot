#!/usr/bin/env node
/**
 * Процедурный саунд-трек: синтезирует 60 секунд тёмного электро-пульса
 * прямо в WAV, без внешних сервисов. Запускается, когда Music API
 * ElevenLabs недоступен (бесплатный тариф).
 *
 * Структура повторяет музыкальную карту ТЗ:
 *   0–10  Dark Electronic Investigation   (пульс 105 BPM, текстуры, щелчки)
 *   10–22 Hybrid Action Trailer           (жёсткие удары)
 *   22–39 Dark Ambient Suspense           (низкий дрон, редкий пульс)
 *   39–51 Cyber Thriller Pulse            (ускоряющийся ритм, райзер к 0:48)
 *   51–60 Minimal Electronic Tension      (редкие сигналы, затухание)
 *
 * Ducking под голос и режиссёрские обрывы делает src/mix.ts поверх этого файла.
 * Если позже появится платный ключ — с FORCE=1 вернётся музыка music_v2_5.
 */
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MANIFEST = path.join(ROOT, "src", "manifest.json");
const OUT = "audio/music/score.wav";
const OUT_PATH = path.join(ROOT, "public", OUT);

const manifest = JSON.parse(await readFile(MANIFEST, "utf8"));

if (manifest.music && existsSync(path.join(ROOT, "public", manifest.music.file))) {
  console.log(`= музыка уже есть (${manifest.music.file}), пропускаю`);
  process.exit(0);
}

console.log("+ синтезирую процедурный саунд-трек, 60 с");

const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};
const nz = (n) => hash(n) * 2 - 1;
const TAU = Math.PI * 2;

const SR = 44100;
const DURATION = 60;
const N = SR * DURATION;

const pulseRate = (t) => {
  if (t < 10) return 105 / 60;
  if (t < 22) return 2.1;
  if (t < 39) return 0.55;
  if (t < 48) return 1.2 + ((t - 39) / 9) * 3.0;
  if (t < 51) return 1.0;
  return 0.7;
};

const subFreq = (t) => {
  if (t < 10) return 55;
  if (t < 22) return 49;
  if (t < 39) return 41;
  if (t < 48) return 55;
  return 49;
};

const sectionGain = (t) => {
  if (t < 10) return 0.75;
  if (t < 22) return 0.95;
  if (t < 39) return 0.5;
  if (t < 48) return 0.85;
  if (t < 59) return 0.5 * (1 - ((t - 51) / 8) * 0.4);
  return 0;
};

const textureLevel = (t) => {
  if (t < 10) return 0.03;
  if (t < 22) return 0.05;
  if (t < 39) return 0.012;
  if (t < 48) return 0.04;
  return 0.02;
};

const IMPACTS = [
  { at: 10.0, dur: 1.6, freq: 64, amp: 0.5 },
  { at: 14.0, dur: 1.4, freq: 72, amp: 0.55 },
  { at: 18.0, dur: 1.0, freq: 80, amp: 0.3 },
  { at: 43.5, dur: 0.8, freq: 90, amp: 0.25 },
  { at: 48.0, dur: 1.5, freq: 60, amp: 0.5 },
  { at: 59.3, dur: 1.2, freq: 55, amp: 0.4 },
];

const left = new Float64Array(N);
const right = new Float64Array(N);

let prevNoiseL = 0;
let prevNoiseR = 0;

for (let i = 0; i < N; i++) {
  const t = i / SR;

  const rate = pulseRate(t);
  const beatPhase = (t * rate) % 1;
  const pulse = Math.exp(-beatPhase * 5);
  const f = subFreq(t);
  const sub = Math.sin(TAU * f * t) * pulse * 0.55 + Math.sin(TAU * f * 2 * t) * pulse * 0.1;

  const padGain = t < 10 ? 1 : t < 22 ? 0.8 : t < 39 ? 1.4 : t < 48 ? 1 : 0.6;
  const pad =
    0.06 *
    (Math.sin(TAU * 110 * t + 3 * Math.sin(0.13 * t)) +
      Math.sin(TAU * 110.55 * t) +
      Math.sin(TAU * 82.4 * t) * 0.6) *
    (0.5 + 0.5 * Math.sin(0.09 * t + 1)) *
    padGain;

  const rawL = nz(i);
  const rawR = nz(i + 911);
  const texture = (rawL - prevNoiseL) * textureLevel(t) + (rawR - prevNoiseR) * textureLevel(t);
  prevNoiseL = rawL;
  prevNoiseR = rawR;

  const riserEnv = t >= 44 && t < 48 ? (t - 44) / 4 : 0;
  const riser =
    riserEnv > 0
      ? (rawL * 0.18 + Math.sin(TAU * (200 + 300 * riserEnv * riserEnv) * t) * 0.1) *
        riserEnv *
        riserEnv
      : 0;

  let booms = 0;
  for (const hit of IMPACTS) {
    const dt = t - hit.at;
    if (dt >= 0 && dt < hit.dur) {
      booms += hit.amp * Math.sin(TAU * hit.freq * dt * Math.exp(-dt * 2)) * Math.exp(-dt * 3.5);
    }
  }

  const dry = sub * 0.9 + pad + texture + riser + booms;
  const shaped = Math.tanh(dry * 1.1) * sectionGain(t);

  left[i] = shaped;
  right[i] = shaped * 0.97 + (rawR - prevNoiseR) * 0.004;
}

// Цифровые щелчки: гуще в глитч-сценах (0–10 и 39–51).
for (let k = 0; k < 420; k++) {
  const at = hash(k * 3.7) * DURATION;
  const inGlitch = at < 10 || (at >= 39 && at < 51);
  if (hash(k * 9.1) > (inGlitch ? 0.55 : 0.8)) {
    continue;
  }
  const amp = (inGlitch ? 0.06 : 0.02) * (0.4 + hash(k * 5.3));
  const length = Math.round(0.012 * SR);
  const start = Math.round(at * SR);

  for (let j = 0; j < length && start + j < N; j++) {
    const decay = 1 - j / length;
    left[start + j] += nz(k * 1000 + j) * amp * decay;
    right[start + j] += nz(k * 2000 + j) * amp * decay;
  }
}

const pcm = Buffer.alloc(44 + N * 4);
pcm.write("RIFF", 0, "ascii");
pcm.writeUInt32LE(36 + N * 4, 4);
pcm.write("WAVE", 8, "ascii");
pcm.write("fmt ", 12, "ascii");
pcm.writeUInt32LE(16, 16);
pcm.writeUInt16LE(1, 20);
pcm.writeUInt16LE(2, 22);
pcm.writeUInt32LE(SR, 24);
pcm.writeUInt32LE(SR * 4, 28);
pcm.writeUInt16LE(4, 32);
pcm.writeUInt16LE(16, 34);
pcm.write("data", 36, "ascii");
pcm.writeUInt32LE(N * 4, 40);

for (let i = 0; i < N; i++) {
  const l = Math.max(-1, Math.min(1, left[i]));
  const r = Math.max(-1, Math.min(1, right[i]));
  pcm.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
  pcm.writeInt16LE(Math.round(r * 32767), 46 + i * 4);
}

await mkdir(path.dirname(OUT_PATH), { recursive: true });
await writeFile(OUT_PATH, pcm);

manifest.music = { file: OUT };
manifest.warnings.push(
  "Music API ElevenLabs недоступен на бесплатном тарифе (402 paid_plan_required): вместо него вставлен процедурный саунд-трек scripts/make-score.mjs. На платном ключе с FORCE=1 вернётся музыка music_v2_5.",
);

await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`= готово: ${OUT} (10.6 МБ WAV), manifest обновлён`);
