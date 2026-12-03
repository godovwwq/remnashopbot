#!/usr/bin/env node
/**
 * Процедурный саунд-трек ЭПИЗОДА 0 (106 с), без внешних сервисов.
 * Запускается, когда Music API ElevenLabs недоступен (бесплатный тариф).
 *
 *   0:00–0:08  тревожный пульс, как таймер
 *   0:08–0:19  холодная пустота, редкие тона
 *   0:19–0:40  цифровой андеграунд, 105 BPM, глитч-перкуссия
 *   0:40–1:02  напряжение взлома, затем рассветная тревога
 *   1:02–1:16  стерильный дрон чёрной базы
 *   1:16–1:26  монтаж взломов, 130 BPM
 *   1:26–1:46  райзер к 1:40 и полная тишина после обрыва
 *
 * Ducking под голос и обрывы делает src/ep0/levels.ts.
 */
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MANIFEST = path.join(ROOT, "src", "ep0", "manifest.json");
const OUT = "audio-ep0/music/score.wav";
const OUT_PATH = path.join(ROOT, "public", OUT);

const manifest = JSON.parse(await readFile(MANIFEST, "utf8"));

if (manifest.music && existsSync(path.join(ROOT, "public", manifest.music.file))) {
  console.log(`= музыка уже есть (${manifest.music.file}), пропускаю`);
  process.exit(0);
}

console.log("+ синтезирую процедурный саунд-трек эпизода 0, 106 с");

const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};
const nz = (n) => hash(n) * 2 - 1;
const TAU = Math.PI * 2;

const SR = 44100;
const DURATION = 106;
const BLAST = 100.5;
const N = SR * DURATION;

const sectionAt = (t) => {
  if (t < 8) return { rate: 1.0, sub: 55, gain: 0.8, pad: 0.8, tex: 0.02 };
  if (t < 19) return { rate: 0.4, sub: 41, gain: 0.45, pad: 1.3, tex: 0.008 };
  if (t < 40) return { rate: 105 / 60, sub: 49, gain: 0.7, pad: 0.7, tex: 0.035 };
  if (t < 52.5) return { rate: 1.5, sub: 55, gain: 0.85, pad: 0.8, tex: 0.04 };
  if (t < 62.5) return { rate: 0.5, sub: 41, gain: 0.55, pad: 1.2, tex: 0.012 };
  if (t < 78.8) return { rate: 0.35, sub: 36, gain: 0.5, pad: 1.5, tex: 0.006 };
  if (t < 86.5) return { rate: 130 / 60, sub: 49, gain: 0.95, pad: 0.5, tex: 0.05 };
  if (t < BLAST) return { rate: 1.5 + ((t - 86.5) / 14) * 3.5, sub: 55, gain: 0.9, pad: 0.7, tex: 0.04 };
  return { rate: 0, sub: 0, gain: 0, pad: 0, tex: 0 };
};

const IMPACTS = [
  { at: 7.7, dur: 0.7, freq: 70, amp: 0.4 },
  { at: 28.6, dur: 0.5, freq: 80, amp: 0.25 },
  { at: 50.0, dur: 1.8, freq: 55, amp: 0.45 },
  { at: 75.4, dur: 1.4, freq: 60, amp: 0.5 },
  { at: 78.3, dur: 1.0, freq: 65, amp: 0.4 },
  { at: 96.3, dur: 1.0, freq: 72, amp: 0.4 },
];

const left = new Float64Array(N);
const right = new Float64Array(N);

let prevL = 0;
let prevR = 0;

for (let i = 0; i < N; i++) {
  const t = i / SR;
  const s = sectionAt(t);

  const beatPhase = s.rate > 0 ? (t * s.rate) % 1 : 1;
  const pulse = Math.exp(-beatPhase * 5);
  const sub = Math.sin(TAU * s.sub * t) * pulse * 0.55 + Math.sin(TAU * s.sub * 2 * t) * pulse * 0.1;

  const pad =
    0.06 *
    (Math.sin(TAU * 110 * t + 3 * Math.sin(0.13 * t)) +
      Math.sin(TAU * 110.55 * t) +
      Math.sin(TAU * 82.4 * t) * 0.6) *
    (0.5 + 0.5 * Math.sin(0.09 * t + 1)) *
    s.pad;

  const rawL = nz(i);
  const rawR = nz(i + 911);
  const texture = (rawL - prevL) * s.tex + (rawR - prevR) * s.tex;
  prevL = rawL;
  prevR = rawR;

  // райзер к ошибке: 90.5 → 100.5
  const riserEnv = t >= 90.5 && t < BLAST ? (t - 90.5) / 10 : 0;
  const riser =
    riserEnv > 0
      ? (rawL * 0.16 + Math.sin(TAU * (180 + 520 * riserEnv * riserEnv) * t) * 0.1) *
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

  const shaped = Math.tanh((sub * 0.9 + pad + texture + riser + booms) * 1.1) * s.gain;

  left[i] = shaped;
  right[i] = shaped * 0.97 + (rawR - prevR) * 0.004;
}

// Цифровые щелчки: гуще на форуме и во взломах.
for (let k = 0; k < 600; k++) {
  const at = hash(k * 3.7) * BLAST;
  const dense = (at >= 19 && at < 52.5) || (at >= 78.8 && at < BLAST);
  if (hash(k * 9.1) > (dense ? 0.55 : 0.85)) {
    continue;
  }
  const amp = (dense ? 0.06 : 0.02) * (0.4 + hash(k * 5.3));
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
  "Music API ElevenLabs недоступен на бесплатном тарифе (402): вместо него процедурный саунд-трек scripts/make-score-ep0.mjs.",
);

await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`= готово: ${OUT}, manifest эпизода 0 обновлён`);
