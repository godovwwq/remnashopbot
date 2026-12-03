import type { CSSProperties, FC, ReactElement, ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { AgentFace } from "../faces";
import { FONT_MONO } from "../fonts";
import { rand, typed } from "../fx";
import { Corridor, DataStream, EyeShot, Officer } from "../scenes_a";
import { FlashT, GlitchT, mix, p, shakeXY } from "../tfx";
import { ACT, BLAST, realActStart } from "./content";
import {
  CYAN,
  Dim,
  GREEN,
  Hero0,
  Panel,
  RED,
  Rain,
  Txt,
  YELLOW,
  clock,
  lin,
  money,
} from "./parts";
import { endOf, startOf } from "./timeline";

/** Все суммы пишем «РУБ»: знак ₽ вне кириллического набора шрифта. */
const rub = (n: number): string => `${money(n)} РУБ`;

const Center: FC<{
  top: number;
  size?: number;
  color?: string;
  weight?: number;
  spacing?: string;
  glow?: boolean;
  opacity?: number;
  style?: CSSProperties;
  children: ReactNode;
}> = ({
  top,
  size = 40,
  color = "#FFFFFF",
  weight = 700,
  spacing = "0.06em",
  glow = false,
  opacity = 1,
  style,
  children,
}) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top,
      textAlign: "center",
      opacity,
      textShadow: glow ? `0 0 34px ${color}` : "0 4px 18px rgba(0, 0, 0, 0.7)",
    }}
  >
    <Txt size={size} color={color} weight={weight} spacing={spacing} style={style}>
      {children}
    </Txt>
  </div>
);

const Bar: FC<{
  left: number;
  top: number;
  width: number;
  value: number;
  color: string;
  height?: number;
}> = ({ left, top, width, value, color, height = 26 }) => (
  <div
    style={{
      position: "absolute",
      left,
      top,
      width,
      height,
      boxSizing: "border-box",
      border: `3px solid ${color}`,
      backgroundColor: "rgba(0, 0, 0, 0.6)",
    }}
  >
    <div
      style={{
        width: `${Math.max(0, Math.min(1, value)) * 100}%`,
        height: "100%",
        backgroundColor: color,
        boxShadow: `0 0 24px ${color}`,
      }}
    />
  </div>
);

/* ------------------------------------------------------------------ */
/* 0:00 ХУК. Таймер до ошибки, который замирает на 00:00:07            */
/* ------------------------------------------------------------------ */

export const Hook: FC<{ t: number }> = ({ t }) => {
  const left = 14 - Math.min(7, Math.floor(Math.max(0, t - 0.3)));
  const pulse = t >= 7.7 ? 1 : Math.max(0, 1 - ((t - 0.3) % 1) / 0.25);
  const trace = p(t, 0.5, 7.5, lin) * 0.93;
  const amp = p(t, 3, 7.7, lin) * 14;
  const f = Math.floor(t * 60);
  const alt = Math.floor(t * 4) % 2 === 0;

  return (
    <AbsoluteFill
      style={{ translate: `${(rand(f) - 0.5) * 2 * amp}px ${(rand(f + 99) - 0.5) * 2 * amp}px` }}
    >
      <Dim tint={alt ? "#3a0610" : "#1a0408"}>
        <Hero0
          t={t}
          width={820}
          y={470}
          rim={RED}
          face={{ eye: 1.5, brow: 0.7, gaze: Math.sin(t * 3) * 0.6 }}
        />
      </Dim>
      <Center top={150} size={34} color="#FFFFFFB0" spacing="0.4em">
        ДО ОШИБКИ
      </Center>
      <Center top={215} size={150} color={RED} weight={900} glow style={{ scale: 1 + 0.04 * pulse }}>
        {clock(left)}
      </Center>
      <Panel left={90} top={1130} width={900} height={110} color={RED}>
        <Txt size={26} color={RED} style={{ position: "absolute", left: 24, top: 10 }}>
          {`ТРАССИРОВКА: ${Math.round(trace * 100)}%`}
        </Txt>
        <Bar left={24} top={58} width={852} value={trace} color={RED} height={30} />
      </Panel>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 0:08 ДНО: 214 рублей, долг, пять дней                               */
/* ------------------------------------------------------------------ */

const Calendar: FC<{ t: number; top: number; size: number }> = ({ t, top, size }) => {
  const crossed = Math.floor(p(t, 15.9, 18.7, lin) * 5 + 0.0001);
  const gap = (900 - 5 * size) / 4;

  return (
    <>
      {Array.from({ length: 5 }, (_, i) => {
        const done = i < crossed;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 90 + i * (size + gap),
              top,
              width: size,
              height: size,
              boxSizing: "border-box",
              border: `3px solid ${done ? RED : "#FFFFFF80"}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONT_MONO,
              fontWeight: 700,
              fontSize: size * 0.5,
              color: done ? RED : "#FFFFFF",
              backgroundColor: done ? "rgba(255, 51, 85, 0.15)" : "transparent",
            }}
          >
            {done ? "×" : i + 1}
          </div>
        );
      })}
    </>
  );
};

export const Floor: FC<{ t: number }> = ({ t }) => {
  const heroStart = startOf("h1", 17.5);
  let shot: ReactElement;

  if (t < 9.3) {
    shot = (
      <AbsoluteFill style={{ backgroundColor: "#000" }}>
        <Center top={760} size={76} glow>
          {typed("ЗА 3 ГОДА\nДО ОШИБКИ", t, 8.1, 22)}
        </Center>
      </AbsoluteFill>
    );
  } else if (t < 12.5) {
    const jolt = t < 9.8 ? (rand(Math.floor(t * 60)) - 0.5) * 24 : 0;
    shot = (
      <Dim tint="#2a0a12">
        <Rain t={t} />
        <Center top={300} size={34} color="#FFFFFFA0" spacing="0.35em">
          СЧЁТ
        </Center>
        <Center
          top={370}
          size={150}
          color={RED}
          weight={900}
          glow
          style={{ translate: `${jolt}px 0px` }}
        >
          214 РУБ
        </Center>
        {t >= 10.6 ? (
          <>
            <Center top={720} size={34} color="#FFFFFFA0" spacing="0.2em">
              ДОЛГ ЗА КВАРТИРУ
            </Center>
            <Center top={790} size={96} color={YELLOW} weight={900} glow>
              {`−${rub(38000)}`}
            </Center>
          </>
        ) : null}
      </Dim>
    );
  } else if (t < 15.4) {
    const rejected = 40 + Math.floor((t - 12.5) * 8);
    shot = (
      <Dim tint="#0b2a3c">
        <Rain t={t} />
        <Hero0 t={t} width={820} y={300} face={{ eye: 0.65, down: 0.35, brow: -0.1 }} />
        <Center top={130} size={28} color="#FFFFFF90" spacing="0.25em">
          {`21 ГОД · ДОХОД 0 · ОТКАЗОВ ${rejected}`}
        </Center>
      </Dim>
    );
  } else if (t < heroStart) {
    const k = p(t, 15.4, 15.65);
    shot = (
      <Dim tint="#2a1f06">
        <Rain t={t} />
        <Panel
          left={90}
          top={300}
          width={900}
          height={420}
          color={YELLOW}
          style={{ translate: `0px ${(1 - k) * -200}px`, opacity: k }}
        >
          <Txt size={28} color={YELLOW} style={{ position: "absolute", left: 30, top: 28 }}>
            ХОЗЯЙКА КВАРТИРЫ
          </Txt>
          <Txt size={46} style={{ position: "absolute", left: 30, top: 110, lineHeight: 1.3 }}>
            {"До пятницы.\nИначе вещи —\nна лестницу."}
          </Txt>
        </Panel>
        <Center top={800} size={34} color={RED} spacing="0.2em">
          ДО ВЫСЕЛЕНИЯ: 5 ДНЕЙ
        </Center>
        <Calendar t={t} top={900} size={150} />
      </Dim>
    );
  } else {
    shot = (
      <Dim tint="#0b2a3c">
        <Rain t={t} />
        <Hero0 t={t} width={900} y={300} face={{ eye: 0.7, down: 0.5, brow: -0.1 }} />
        <Calendar t={t} top={130} size={120} />
      </Dim>
    );
  }

  return <AbsoluteFill>{shot}</AbsoluteFill>;
};

/* ------------------------------------------------------------------ */
/* 0:19 ФОРУМ: задача, три минуты, три правила                        */
/* ------------------------------------------------------------------ */

const PATH_CELLS = [0, 1, 7, 8, 14, 15, 21, 22, 28, 29, 35];
const HEX = "0123456789ABCDEF";

const RANKS: [string, string][] = [
  ["null_pointer", "26:04:00"],
  ["kr0t", "23:58:12"],
  ["vandal", "19:20:44"],
  ["silent_fox", "11:02:09"],
];

const RuleCard: FC<{
  t: number;
  at: number;
  top: number;
  num: string;
  title: string;
  color: string;
  hot?: boolean;
}> = ({ t, at, top, num, title, color, hot = false }) => {
  if (t < at) {
    return null;
  }
  const k = p(t, at, at + 0.18);
  const beat = hot ? 0.6 + 0.4 * Math.abs(Math.sin(t * 7)) : 0.5;

  return (
    <Panel
      left={90}
      top={top}
      width={900}
      height={220}
      color={color}
      style={{
        scale: 1 + (1 - k) * 0.3,
        opacity: k,
        boxShadow: `0 0 ${hot ? 100 : 40}px ${color}${hot ? "99" : "44"}`,
        backgroundColor: hot ? `rgba(60, 4, 14, ${beat})` : "rgba(3, 9, 14, 0.88)",
      }}
    >
      <Txt size={120} color={color} weight={900} style={{ position: "absolute", left: 30, top: 38 }}>
        {num}
      </Txt>
      <Txt size={46} color="#FFFFFF" weight={900} style={{ position: "absolute", left: 230, top: 48, lineHeight: 1.25 }}>
        {title}
      </Txt>
    </Panel>
  );
};

export const Forum: FC<{ t: number }> = ({ t }) => {
  let shot: ReactElement;

  if (t < 22.6) {
    shot = (
      <AbsoluteFill style={{ backgroundColor: "#01060a" }}>
        <div style={{ opacity: 0.35 }}>
          <DataStream t={t} top={100} rows={56} color="#2a8fb0" />
        </div>
        <Hero0 t={t} width={760} y={380} face={{ eye: 0.8, down: 0.1, gaze: 0.5 }} />
        <Panel left={90} top={140} width={900} height={110}>
          <Txt size={32} color={CYAN} style={{ position: "absolute", left: 26, top: 32 }}>
            {`> ${typed("закрытые сообщества...", t, 19.3, 16)}`}
          </Txt>
        </Panel>
        {t >= 21.2 ? (
          <Panel left={90} top={1010} width={900} height={170} color={GREEN}>
            <Txt size={40} color={GREEN} style={{ position: "absolute", left: 26, top: 30 }}>
              НАЙДЕН: ЗАКРЫТЫЙ ФОРУМ
            </Txt>
            <Txt size={28} color="#FFFFFF" style={{ position: "absolute", left: 26, top: 100 }}>
              вход только через задачу
            </Txt>
          </Panel>
        ) : null}
      </AbsoluteFill>
    );
  } else if (t < 25.1) {
    const elapsed = p(t, 22.6, 25.1, lin) * 161;
    const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
    const ss = String(Math.floor(elapsed % 60)).padStart(2, "0");
    const solved = Math.floor(p(t, 23.0, 24.9, lin) * PATH_CELLS.length);
    const tick = Math.floor(t * 6);

    shot = (
      <Dim tint="#0b2a3c">
        <Center top={150} size={38} color={YELLOW} spacing="0.2em">
          ВХОД ТОЛЬКО ЧЕРЕЗ ЗАДАЧУ
        </Center>
        <Center top={230} size={90} color={CYAN} glow>
          {`${mm}:${ss}`}
        </Center>
        {Array.from({ length: 36 }, (_, i) => {
          const done = PATH_CELLS.indexOf(i) >= 0 && PATH_CELLS.indexOf(i) < solved;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 150 + (i % 6) * 130,
                top: 400 + Math.floor(i / 6) * 130,
                width: 116,
                height: 116,
                boxSizing: "border-box",
                border: `3px solid ${done ? GREEN : "#2a4a5c"}`,
                backgroundColor: done ? "rgba(60, 255, 122, 0.18)" : "rgba(3, 9, 14, 0.8)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONT_MONO,
                fontWeight: 700,
                fontSize: 40,
                color: done ? GREEN : "#6fa8c4",
              }}
            >
              {HEX[Math.floor(rand(tick * 37 + i) * 16)]}
              {HEX[Math.floor(rand(tick * 17 + i * 3) * 16)]}
            </div>
          );
        })}
      </Dim>
    );
  } else if (t < 28.5) {
    const shift = p(t, 26.2, 26.7) * 110;
    const heroK = p(t, 26.2, 26.5);
    shot = (
      <Dim tint="#082a1a">
        <Center top={140} size={70} color={GREEN} weight={900} glow>
          {"ДОСТУП\nРАЗРЕШЁН"}
        </Center>
        <Panel left={90} top={470} width={900} height={640} color={GREEN}>
          <Txt size={24} color="#FFFFFF90" style={{ position: "absolute", left: 26, top: 24 }}>
            РЕЙТИНГ · ВРЕМЯ РЕШЕНИЯ
          </Txt>
          {RANKS.map(([nick, time], i) => (
            <div
              key={nick}
              style={{ position: "absolute", left: 26, right: 26, top: 80 + i * 110 + shift, height: 90 }}
            >
              <Txt size={36} color="#FFFFFFB0" style={{ position: "absolute", left: 0, top: 22 }}>
                {nick}
              </Txt>
              <Txt size={36} color="#FFFFFF80" style={{ position: "absolute", right: 0, top: 22 }}>
                {time}
              </Txt>
            </div>
          ))}
          <div
            style={{
              position: "absolute",
              left: 14,
              right: 14,
              top: 74,
              height: 100,
              opacity: heroK,
              border: `3px solid ${YELLOW}`,
              backgroundColor: "rgba(255, 228, 94, 0.12)",
              boxShadow: `0 0 50px ${YELLOW}66`,
            }}
          >
            <Txt size={42} color={YELLOW} weight={900} style={{ position: "absolute", left: 14, top: 24 }}>
              ПРИЗРАК
            </Txt>
            <Txt size={42} color={YELLOW} weight={900} style={{ position: "absolute", right: 14, top: 24 }}>
              00:02:41
            </Txt>
          </div>
        </Panel>
      </Dim>
    );
  } else {
    shot = (
      <Dim tint="#2a0610">
        <Center top={160} size={44} color="#FFFFFFB0" spacing="0.3em">
          ТРИ ПРАВИЛА
        </Center>
        <RuleCard t={t} at={28.6} top={330} num="01" title={"НЕ ЗНАТЬ\nИМЁН"} color={CYAN} />
        <RuleCard t={t} at={29.5} top={600} num="02" title={"НЕ\nЖАДНИЧАТЬ"} color={CYAN} />
        <RuleCard t={t} at={30.3} top={870} num="03" title={"НИКОГДА\nБЕЗ МАСКИ"} color={RED} hot />
      </Dim>
    );
  }

  return <AbsoluteFill>{shot}</AbsoluteFill>;
};

/* ------------------------------------------------------------------ */
/* 0:31 ЗАКАЗЫ: деньги идут, но их мало                                */
/* ------------------------------------------------------------------ */

const ORDERS: [number, string, number][] = [
  [32.4, "СТРАНИЦА В СОЦСЕТИ", 1500],
  [34.8, "САЙТ КОФЕЙНИ", 3000],
  [36.9, "МАГАЗИН ОБУВИ", 6500],
];

export const Orders: FC<{ t: number }> = ({ t }) => {
  const heroStart = startOf("h2", 37.6);
  const balance =
    214 +
    ORDERS.reduce((sum, [at, , amount]) => sum + amount * p(t, at, at + 0.5, lin), 0);
  let shot: ReactElement;

  if (t < heroStart) {
    shot = (
      <Dim tint="#082a1a">
        <Center top={100} size={28} color="#FFFFFF90" spacing="0.4em">
          БАЛАНС
        </Center>
        <Center top={150} size={92} color={GREEN} weight={900} glow>
          {rub(balance)}
        </Center>
        {ORDERS.map(([at, name, amount], i) => {
          if (t < at) {
            return null;
          }
          const k = p(t, at, at + 0.3);
          return (
            <Panel
              key={name}
              left={90}
              top={380 + i * 260}
              width={900}
              height={220}
              color={CYAN}
              style={{ translate: `${(1 - k) * 1000}px 0px` }}
            >
              <Txt size={32} color="#FFFFFFB0" style={{ position: "absolute", left: 30, top: 34 }}>
                {name}
              </Txt>
              <Txt size={72} color={GREEN} weight={900} style={{ position: "absolute", left: 30, top: 100 }}>
                {`+${rub(amount)}`}
              </Txt>
            </Panel>
          );
        })}
      </Dim>
    );
  } else if (t < 38.5) {
    shot = (
      <Dim tint="#0b2a3c">
        <Hero0 t={t} width={900} y={300} face={{ eye: 0.85, smile: 0.35, down: 0.15 }} />
      </Dim>
    );
  } else {
    const stamp = p(t, 38.5, 38.7);
    shot = (
      <Dim tint="#2a0610">
        <Panel left={90} top={330} width={900} height={620} color={YELLOW}>
          <Txt size={30} color={YELLOW} style={{ position: "absolute", left: 30, top: 30 }}>
            КВАРТИРА · НА ОПЛАТУ
          </Txt>
          <Txt size={84} color="#FFFFFF" weight={900} style={{ position: "absolute", left: 30, top: 100 }}>
            {rub(38000)}
          </Txt>
          <Txt size={30} color="#FFFFFFB0" style={{ position: "absolute", left: 30, top: 230 }}>
            {`ЕСТЬ: ${rub(11214)}`}
          </Txt>
          <Bar left={30} top={300} width={840} value={11214 / 38000} color={GREEN} height={40} />
          <Txt size={30} color={RED} style={{ position: "absolute", left: 30, top: 380 }}>
            {`НЕ ХВАТАЕТ: ${rub(26786)}`}
          </Txt>
        </Panel>
        {t >= 38.5 ? (
          <div
            style={{
              position: "absolute",
              left: 130,
              top: 560,
              padding: "16px 34px",
              border: `10px solid ${RED}`,
              color: RED,
              fontFamily: FONT_MONO,
              fontWeight: 900,
              fontSize: 110,
              letterSpacing: "0.04em",
              rotate: "-8deg",
              scale: 3 - 2 * stamp,
              opacity: stamp,
              backgroundColor: "rgba(0, 0, 0, 0.55)",
              textShadow: `0 0 30px ${RED}`,
            }}
          >
            НЕ ХВАТАЕТ
          </div>
        ) : null}
      </Dim>
    );
  }

  return <AbsoluteFill>{shot}</AbsoluteFill>;
};

/* ------------------------------------------------------------------ */
/* 0:40 ВЗЛОМ ФОРУМА: база участников и заказчик №017                  */
/* ------------------------------------------------------------------ */

const NICKS = [
  "kr0t",
  "silent_fox",
  "null_pointer",
  "vandal",
  "marlboro",
  "tr1ck",
  "ghost_7",
  "hexenwolf",
  "rat_king",
  "zer0cool",
  "paradox",
  "mirage",
  "cipher_x",
  "nomad",
];

const TERMINAL = [
  { at: 40.6, text: "$ scan forum.onion" },
  { at: 41.8, text: "порт 8443 открыт" },
  { at: 43.0, text: "уязвимость найдена" },
  { at: 43.9, text: "$ exploit --root" },
];

export const Breach: FC<{ t: number }> = ({ t }) => {
  let shot: ReactElement;

  if (t < 44.6) {
    const text = TERMINAL.map((line) => typed(line.text, t, line.at, 34))
      .filter(Boolean)
      .join("\n");
    shot = (
      <Dim tint="#0b2a3c">
        <Hero0 t={t} width={760} y={170} face={{ eye: 0.9, down: 0.05, brow: -0.2 }} />
        <Panel left={90} top={1010} width={900} height={240} color={GREEN}>
          <Txt size={30} color={GREEN} style={{ position: "absolute", left: 26, top: 22, lineHeight: 1.45 }}>
            {text}
          </Txt>
        </Panel>
      </Dim>
    );
  } else if (t < 47.2) {
    shot = (
      <Dim tint="#082a1a">
        <Center top={260} size={118} color={GREEN} weight={900} glow>
          {"ROOT\nДОСТУП"}
        </Center>
        <Hero0
          t={t}
          width={700}
          y={640}
          rim={GREEN}
          face={{ eye: 1.4, brow: 0.2, smile: 0.7 }}
        />
        <FlashT t={t} at={44.6} dur={0.2} peak={0.9} />
      </Dim>
    );
  } else if (t < 50.0) {
    const offset = (t - 47.2) * 900;
    const base = Math.floor(offset / 70);
    const count = Math.round(p(t, 47.2, 48.6, lin) * 4211);
    shot = (
      <Dim tint="#0b2a3c">
        <Center top={130} size={36} color="#FFFFFFB0" spacing="0.2em">
          БАЗА ПОЛЬЗОВАТЕЛЕЙ
        </Center>
        <Center top={190} size={110} color={CYAN} weight={900} glow>
          {money(count)}
        </Center>
        <Panel left={90} top={380} width={900} height={760} color={CYAN}>
          {Array.from({ length: 12 }, (_, k) => {
            const n = k + base;
            return (
              <Txt
                key={k}
                size={34}
                color={k === 5 ? YELLOW : "#6fa8c4"}
                style={{
                  position: "absolute",
                  left: 26,
                  top: 20 + k * 62 - (offset % 70) * 0.89,
                }}
              >
                {`#${String(1000 + n * 7).padStart(4, "0")}  ${NICKS[n % NICKS.length]}`}
              </Txt>
            );
          })}
        </Panel>
      </Dim>
    );
  } else {
    const jitter = t < 50.5 ? (rand(Math.floor(t * 60)) - 0.5) * 22 : 0;
    shot = (
      <Dim tint="#2a0610">
        <Center top={280} size={44} color="#FFFFFFB0" spacing="0.35em">
          ЗАКАЗЧИК
        </Center>
        <Center top={350} size={220} color={RED} weight={900} glow style={{ translate: `${jitter}px 0px` }}>
          №017
        </Center>
        <Panel left={90} top={700} width={900} height={400} color={RED}>
          <Txt size={34} color="#FFFFFF" style={{ position: "absolute", left: 30, top: 34, lineHeight: 1.6 }}>
            {"ИМЯ: [ЗАСЕКРЕЧЕНО]\nЗАКАЗОВ: 212\nВЫПЛАЧЕНО: 41 МЛН РУБ\nПОСЛЕДНИЙ ВХОД: СЕГОДНЯ"}
          </Txt>
        </Panel>
      </Dim>
    );
  }

  return (
    <AbsoluteFill>
      {shot}
      <GlitchT t={t} at={50.0} dur={0.3} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 0:52 УТРО: чёрная машина, стук, дорога                              */
/* ------------------------------------------------------------------ */

const Car: FC<{ x: number; y: number }> = ({ x, y }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 700, height: 300 }}>
    <div
      style={{
        position: "absolute",
        left: 120,
        top: 0,
        width: 430,
        height: 150,
        borderRadius: "60px 70px 10px 10px",
        backgroundColor: "#04070a",
        border: "3px solid #1c2a36",
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 160,
        top: 24,
        width: 350,
        height: 90,
        borderRadius: "40px 50px 6px 6px",
        backgroundColor: "#0a1520",
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 110,
        width: 700,
        height: 130,
        borderRadius: 38,
        backgroundColor: "#03060a",
        border: "3px solid #1c2a36",
      }}
    />
    {[110, 520].map((cx) => (
      <div
        key={cx}
        style={{
          position: "absolute",
          left: cx - 55,
          top: 190,
          width: 110,
          height: 110,
          borderRadius: 60,
          backgroundColor: "#010203",
          border: "10px solid #1a232b",
        }}
      />
    ))}
    <div
      style={{
        position: "absolute",
        left: -90,
        top: 120,
        width: 220,
        height: 80,
        background: "radial-gradient(closest-side, rgba(255, 250, 210, 0.9), transparent)",
      }}
    />
  </div>
);

export const CarAct: FC<{ t: number }> = ({ t }) => {
  const knock0 = startOf("s0", 58.8) - 0.9;
  const knocks = [knock0 + 0.1, knock0 + 0.6, knock0 + 1.1];
  let shot: ReactElement;

  if (t < 57.5) {
    const drive = p(t, 53.0, 55.6);
    shot = (
      <AbsoluteFill
        style={{ background: "linear-gradient(180deg, #060d18 0%, #1a2b45 55%, #3a4f6b 100%)" }}
      >
        {Array.from({ length: 9 }, (_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: i * 130 - 20,
              bottom: 560,
              width: 100 + rand(i) * 40,
              height: 300 + rand(i + 4) * 520,
              backgroundColor: "#060b12",
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 1180,
            height: 800,
            backgroundColor: "#04070b",
          }}
        />
        <Car x={1250 - drive * 1000} y={900} />
        <Center top={190} size={60} color="#FFFFFFB0" spacing="0.3em">
          УТРО · 06:12
        </Center>
        {t >= 56.0 ? (
          <Center top={290} size={34} color={YELLOW} spacing="0.15em">
            {typed("ЧЁРНАЯ МАШИНА · БЕЗ НОМЕРОВ", t, 56.0, 28)}
          </Center>
        ) : null}
      </AbsoluteFill>
    );
  } else if (t < 60.6) {
    const sh = knocks.reduce(
      (acc, at) => {
        const s = shakeXY(t, at, 0.25, 22);
        return { x: acc.x + s.x, y: acc.y + s.y };
      },
      { x: 0, y: 0 },
    );
    shot = (
      <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
        <Dim tint="#0b1d2c">
          <div
            style={{
              position: "absolute",
              left: 40,
              top: 260,
              width: 36,
              height: 1000,
              background: "linear-gradient(90deg, rgba(180, 210, 255, 0.55), transparent)",
            }}
          />
          <Hero0 t={t} width={960} y={260} face={{ eye: 1.8, brow: 1, gaze: -0.3 }} />
        </Dim>
      </AbsoluteFill>
    );
  } else {
    const hours = Math.floor(p(t, 60.6, 62.4, lin) * 7);
    shot = (
      <AbsoluteFill>
        <Corridor t={t} speed={4} tint="#4aa8ff" />
        <Officer x={70} y={700} s={1.6} />
        <Officer x={790} y={700} s={1.6} />
        <Hero0 t={t} width={460} y={860} face={{ eye: 1.2, brow: 0.5, down: 0.1 }} />
        <Center top={190} size={44} color="#FFFFFFD0" spacing="0.2em">
          {`В ПУТИ: ${String(hours).padStart(2, "0")}:00 Ч`}
        </Center>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill>
      {shot}
      {knocks.map((at) => (
        <FlashT key={at} t={t} at={at} dur={0.1} peak={0.25} />
      ))}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 1:02 БАЗА: лифт вниз, куратор в тени, договор на миллион            */
/* ------------------------------------------------------------------ */

export const Base: FC<{ t: number }> = ({ t }) => {
  const h4 = startOf("h4", 73.2);
  const s2 = startOf("s2", 75.4);
  const h5 = startOf("h5", 76.9);
  const h5End = endOf("h5", 78.3);
  const stampAt = Math.min(h5End - 0.05, 78.7);
  let shot: ReactElement;

  if (t < 65.0) {
    shot = (
      <AbsoluteFill>
        <Corridor t={t} speed={1.6} tint={CYAN} />
        <Officer x={90} y={640} s={1.5} />
        <Officer x={760} y={640} s={1.5} />
        <Center top={200} size={42} color="#FFFFFFC0" spacing="0.25em">
          ПОДЗЕМНЫЙ УРОВЕНЬ
        </Center>
      </AbsoluteFill>
    );
  } else if (t < 67.6) {
    const floor = 1 + Math.floor(p(t, 65.0, 67.3, lin) * 5);
    const arrived = t >= 67.3;
    const color = arrived ? GREEN : CYAN;
    shot = (
      <Dim tint="#0b2a3c">
        <Panel left={290} top={420} width={500} height={600} color={color}>
          <Txt size={30} color="#FFFFFF90" style={{ position: "absolute", left: 0, right: 0, top: 36, textAlign: "center" }}>
            ЭТАЖ
          </Txt>
          <Txt
            size={240}
            color={color}
            weight={900}
            style={{ position: "absolute", left: 0, right: 0, top: 160, textAlign: "center" }}
          >
            {`−${floor}`}
          </Txt>
        </Panel>
        {arrived ? (
          <Center top={1090} size={40} color={YELLOW} spacing="0.15em">
            ТОЛЬКО ИЗБРАННЫЕ
          </Center>
        ) : null}
      </Dim>
    );
  } else if (t < h4) {
    shot = (
      <AbsoluteFill
        style={{ background: "radial-gradient(60% 50% at 50% 38%, #4a5c70 0%, #05080c 75%)" }}
      >
        <div
          style={{
            position: "absolute",
            left: 110,
            top: 300,
            filter: "brightness(0.12) contrast(1.4)",
            scale: 1 + (t - 67.6) * 0.008,
          }}
        >
          <AgentFace width={860} />
        </div>
        <Center top={150} size={28} color="#FFFFFF90" spacing="0.4em">
          КУРАТОР · ЛИЦО СКРЫТО
        </Center>
      </AbsoluteFill>
    );
  } else if (t < s2) {
    shot = (
      <Dim tint="#0b2a3c">
        <Hero0 t={t} width={900} y={300} face={{ eye: 0.85, brow: -0.4 }} />
      </Dim>
    );
  } else if (t < h5) {
    const sum = mix(t, s2, s2 + 1.1, 0, 1000000, lin);
    shot = (
      <Dim tint="#2a2406">
        <Center top={330} size={52} color="#FFFFFF" weight={900} spacing="0.12em">
          МИЛЛИОН. СЕГОДНЯ.
        </Center>
        <Center top={480} size={96} color={YELLOW} weight={900} glow>
          {rub(sum)}
        </Center>
        <FlashT t={t} at={s2} dur={0.15} peak={0.5} />
      </Dim>
    );
  } else {
    const sign = p(t, h5 + 0.2, h5End, lin);
    const stamp = p(t, stampAt, stampAt + 0.15);
    shot = (
      <Dim tint="#0b2a3c">
        <Panel left={90} top={280} width={900} height={700} color="#9ab0c0">
          <Txt size={40} color="#FFFFFF" weight={900} style={{ position: "absolute", left: 30, top: 30 }}>
            ДОГОВОР
          </Txt>
          {[110, 160, 210, 260].map((y) => (
            <div
              key={y}
              style={{
                position: "absolute",
                left: 30,
                top: y,
                width: 780 - (y % 100),
                height: 12,
                backgroundColor: "#2a3946",
              }}
            />
          ))}
          <svg
            width={800}
            height={200}
            viewBox="0 0 800 200"
            style={{ position: "absolute", left: 50, top: 380 }}
          >
            <path
              d="M20 140 C80 20 120 200 170 90 S260 30 300 120 S400 160 470 70 L700 120"
              stroke="#9ad0ff"
              strokeWidth={6}
              fill="none"
              strokeDasharray={1200}
              strokeDashoffset={1200 * (1 - sign)}
            />
          </svg>
        </Panel>
        {t >= stampAt ? (
          <div
            style={{
              position: "absolute",
              left: 300,
              top: 700,
              padding: "12px 30px",
              border: `10px solid ${RED}`,
              color: RED,
              fontFamily: FONT_MONO,
              fontWeight: 900,
              fontSize: 100,
              rotate: "-10deg",
              scale: 3 - 2 * stamp,
              opacity: stamp,
              backgroundColor: "rgba(0, 0, 0, 0.5)",
              textShadow: `0 0 30px ${RED}`,
            }}
          >
            ПРИНЯТ
          </div>
        ) : null}
      </Dim>
    );
  }

  return (
    <AbsoluteFill>
      {shot}
      <GlitchT t={t} at={65.0} dur={0.1} />
      <GlitchT t={t} at={67.6} dur={0.1} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 1:18 МОНТАЖ: банк, биржа, магазины, рестораны                      */
/* ------------------------------------------------------------------ */

const TARGETS = [
  { name: "КРУПНЫЙ БАНК", sub: "ПЕРЕВОДЫ · КАРТЫ", color: CYAN, amount: "4,2 МЛН" },
  { name: "ФОНДОВАЯ БИРЖА", sub: "ОРДЕРА · СЧЕТА", color: "#B58CFF", amount: "18 МЛН" },
  { name: "СЕТЬ МАГАЗИНОВ", sub: "1 200 ТОЧЕК", color: YELLOW, amount: "7 МЛН" },
  { name: "СЕТЬ РЕСТОРАНОВ", sub: "340 ТОЧЕК", color: "#FF4FA3", amount: "2,6 МЛН" },
];

export const Montage: FC<{ t: number }> = ({ t }) => {
  const shotLen = 1.9;
  const montageStart = realActStart("montage");
  const index = Math.min(3, Math.floor((t - montageStart) / shotLen));
  const u = t - montageStart - shotLen * index;
  const target = TARGETS[index];
  const progress = p(u, 0.1, 1.4, lin);

  return (
    <AbsoluteFill>
      <Dim tint="#08141f">
        <div style={{ opacity: 0.28 }}>
          <DataStream t={t} top={80} rows={50} color={target.color} />
        </div>
        <Center top={250} size={60} color={target.color} weight={900} glow>
          {target.name}
        </Center>
        <Center top={340} size={30} color="#FFFFFFA0" spacing="0.25em">
          {target.sub}
        </Center>
        <Bar left={90} top={440} width={900} value={progress} color={target.color} height={40} />
        <Center top={510} size={34} color="#FFFFFFD0" spacing="0.2em">
          {progress >= 1 ? "ВЗЛОМ ЗАВЕРШЁН" : `ВЗЛОМ ${Math.round(progress * 100)}%`}
        </Center>
        {u >= 1.3 ? (
          <Center top={600} size={104} color={GREEN} weight={900} glow>
            {`+${target.amount}`}
          </Center>
        ) : null}
        <Hero0 t={t} width={560} y={780} rim={target.color} face={{ eye: 0.9, smile: 0.25 }} />
      </Dim>
      <GlitchT t={u} at={0} dur={0.12} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 1:26 ФИНАЛ: последняя цель, ошибка, обрыв                           */
/* ------------------------------------------------------------------ */

export const Finale: FC<{ t: number }> = ({ t }) => {
  const finaleStart = realActStart("finale");
  const left = 14 - (t - finaleStart);
  const timerColor = left > 5 ? YELLOW : RED;
  const blink = left < 3 && Math.floor(t * 6) % 2 === 0 ? 0.35 : 1;
  const f = Math.floor(t * 60);
  const amp = p(t, 92.9, BLAST, lin) * 8;
  let shot: ReactElement;

  if (t < 92.9) {
    const hacks = Math.floor(p(t, 86.6, 88.5, lin) * 117);
    shot = (
      <Dim tint="#0b2a3c">
        <Panel left={90} top={330} width={900} height={330} color={CYAN}>
          <Txt size={40} color="#FFFFFF" weight={900} style={{ position: "absolute", left: 30, top: 32, lineHeight: 1.55 }}>
            {`ВЗЛОМОВ: ${hacks}\nЗАДЕРЖАННЫХ: 0\nСЛЕДОВ: 0`}
          </Txt>
        </Panel>
        <Hero0 t={t} width={600} y={700} face={{ eye: 0.95, smile: 0.2 }} />
        <Panel left={90} top={1130} width={900} height={100} color={RED} style={{ opacity: 0.6 + 0.4 * Math.abs(Math.sin(t * 5)) }}>
          <Txt size={30} color={RED} style={{ position: "absolute", left: 24, top: 32 }}>
            ПРАВИЛО 03 · НИКОГДА БЕЗ МАСКИ
          </Txt>
        </Panel>
      </Dim>
    );
  } else if (t < 96.3) {
    const value = p(t, 92.9, 96.2, lin) * 0.96;
    shot = (
      <Dim tint="#0b2a3c">
        <Center top={340} size={64} color="#FFFFFF" weight={900} glow>
          КЛИРИНГ СТРАНЫ
        </Center>
        <Bar left={90} top={470} width={900} value={value} color={YELLOW} height={50} />
        <Center top={550} size={34} color="#FFFFFFD0" spacing="0.2em">
          {`ВЗЛОМ ${Math.round(value * 100)}%`}
        </Center>
        <Panel left={90} top={650} width={900} height={120} color={GREEN}>
          <Txt size={32} color={GREEN} style={{ position: "absolute", left: 26, top: 38 }}>
            УЗЕЛ МАСКИРОВАНИЯ: АКТИВЕН
          </Txt>
        </Panel>
        <Hero0 t={t} width={520} y={850} face={{ eye: 0.9, brow: -0.1 }} />
      </Dim>
    );
  } else if (t < 98.6) {
    const alt = Math.floor(t * 8) % 2 === 0;
    shot = (
      <Dim tint={alt ? "#4a0814" : "#220409"}>
        <Center top={340} size={50} color={RED} weight={900} spacing="0.12em">
          УЗЕЛ МАСКИРОВАНИЯ
        </Center>
        <Center
          top={430}
          size={150}
          color={RED}
          weight={900}
          glow
          style={{ translate: `${(rand(f) - 0.5) * 20}px 0px` }}
        >
          ОТКАЗ
        </Center>
        <Hero0 t={t} width={720} y={700} rim={RED} face={{ eye: 1.8, brow: 1 }} />
      </Dim>
    );
  } else if (t < 99.3) {
    const pressed = t >= 98.6;
    shot = (
      <Dim tint="#220409">
        <Center top={300} size={44} color="#FFFFFF" weight={900} spacing="0.1em">
          {"ПРЯМОЕ СОЕДИНЕНИЕ\nБЕЗ МАСКИ?"}
        </Center>
        <div
          style={{
            position: "absolute",
            left: 340,
            top: 640,
            width: 400,
            height: 160,
            boxSizing: "border-box",
            border: `6px solid ${RED}`,
            borderRadius: 18,
            backgroundColor: pressed ? "rgba(255, 51, 85, 0.35)" : "rgba(0, 0, 0, 0.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: FONT_MONO,
            fontWeight: 900,
            fontSize: 60,
            color: RED,
            scale: pressed ? 0.93 : 1,
            boxShadow: `0 0 60px ${RED}88`,
          }}
        >
          ENTER
        </div>
      </Dim>
    );
  } else {
    const trace = p(t, 99.3, BLAST, lin);
    shot = (
      <AbsoluteFill>
        <EyeShot t={t} open={1.1} iris="#c93a4a" zoom={1 + trace * 0.35} />
        <Center top={260} size={56} color={RED} weight={900} glow spacing="0.1em">
          ТРАССИРОВКА
        </Center>
        <Center top={340} size={120} color={RED} weight={900} glow>
          {`${Math.round(trace * 100)}%`}
        </Center>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ translate: `${(rand(f + 7) - 0.5) * 2 * amp}px ${(rand(f + 77) - 0.5) * 2 * amp}px` }}>
      {shot}
      <Center top={90} size={26} color="#FFFFFFA0" spacing="0.4em">
        ДО ОШИБКИ
      </Center>
      <Center top={140} size={120} color={timerColor} weight={900} glow opacity={blink}>
        {clock(left)}
      </Center>
      <FlashT t={t} at={96.3} dur={0.25} color={RED} peak={0.6} />
      <GlitchT t={t} at={96.3} dur={0.3} />
      <GlitchT t={t} at={98.6} dur={0.15} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 1:40 ОБРЫВ: тишина, адрес виден, анонс эпизода 1                    */
/* ------------------------------------------------------------------ */

export const Ending: FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    {t >= 100.9 ? (
      <Center top={560} size={50} color={RED} weight={900} glow spacing="0.08em">
        {typed("ТРАССИРОВКА ЗАВЕРШЕНА\nАДРЕС: ВИДЕН", t, 100.9, 24)}
      </Center>
    ) : null}
    {t >= 103.0 ? (
      <>
        <Center top={880} size={44} color="#FFFFFFB0" spacing="0.4em">
          ЭПИЗОД
        </Center>
        <Center top={940} size={130} color={YELLOW} weight={900} glow>
          1
        </Center>
        <Center top={1100} size={40} color="#FFFFFF" weight={900} spacing="0.1em">
          ЕГО ВЫЧИСЛИЛИ
        </Center>
      </>
    ) : null}
    {t >= 104.2 ? (
      <Center top={1180} size={28} color={YELLOW} spacing="0.12em" opacity={Math.floor(t * 4) % 2 === 0 ? 1 : 0.7}>
        СЛЕДУЮЩАЯ СЕРИЯ УЖЕ В ПРОФИЛЕ
      </Center>
    ) : null}
  </AbsoluteFill>
);
