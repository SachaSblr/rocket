import { useEffect, useRef, useState } from "react";
import { run, screen } from "./mission";
import { audio, play } from "./audio";
import Rocket from "./Rocket";
import Orbit from "./Orbit";

// Персонализация финальной страницы
const recipient: string = "";
const wish =
  "Пусть мечты становятся планами, а каждый новый год открывает целую вселенную возможностей!";
const tasks = [
  "Сборка каркаса",
  "Монтаж обшивки",
  "Установка двигателей",
  "Подключение электроники",
  "Установка иллюминаторов",
  "Диагностика систем",
];
function Title() {
  return (
    <h1 aria-label="МИССИЯ">
      <svg viewBox="0 0 756 90" role="img" aria-label="МИССИЯ">
        <defs>
          <linearGradient id="silver" x2="0" y2="1">
            <stop stopColor="#fff" />
            <stop offset=".56" stopColor="#f4f8ff" />
            <stop offset="1" stopColor="#a7bfe3" />
          </linearGradient>
        </defs>
        <g fill="url(#silver)" fillRule="evenodd">
          <path d="M0 88V2H24L58 55 92 2H116V88H96V31L66 78H50L20 31V88Z" />
          <path id="i" d="M143 2H164V61L230 2H250V88H229V29L163 88H143Z" />
          <path
            id="c"
            d="M379 2V20H307Q297 20 297 30V60Q297 70 307 70H379V88H301Q276 88 276 63V27Q276 2 301 2Z"
          />
          <use href="#c" x="126" />
          <use href="#i" x="386" />
          <path
            transform="translate(670) scale(.83 1)"
            d="M103 2V88H77V59H45L19 88H-13L17 57Q-1 54-1 35V26Q-1 2 25 2ZM77 20H34Q25 20 25 28V34Q25 42 34 42H77Z"
          />
        </g>
      </svg>
    </h1>
  );
}
function Action({
  onClick,
  repeat = false,
}: {
  onClick: () => void;
  repeat?: boolean;
}) {
  return (
    <button className="action" onClick={onClick}>
      <span>
        {repeat ? "ПОВТОРИТЬ МИССИЮ" : "НАЧАТЬ"}
        <svg
          width="23"
          height="22"
          viewBox="0 0 24 22"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <path opacity=".58" d="M3 3L11 11L3 19" />
          <path d="M12 3L20 11L12 19" />
        </svg>
      </span>
    </button>
  );
}
function Hangar() {
  return (
    <div className="hangar">
      {[-1, 1].map((n) => (
        <div
          className="tower"
          key={n}
          style={{
            left: n === -1 ? "7%" : "auto",
            right: n === 1 ? "7%" : "auto",
          }}
        >
          {Array.from({ length: 7 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
      ))}
      <div className="platform" />
    </div>
  );
}
export default function App() {
  const root = useRef<HTMLElement>(null),
    clock = useRef(0),
    [muted, mute] = useState(false),
    [{ stage, value }, update] = useState(screen(-1));
  useEffect(() => run(root.current!, clock, update), []);
  const start = () => {
    if (clock.current) return;
    audio(muted, true);
    clock.current = performance.now();
  };
  const repeat = () => {
    clock.current = 0;
    audio(muted, true);
  };
  const toggle = () => {
    audio(!muted);
    if (muted) play(640, 870, 0.18);
    mute(!muted);
  };
  const idle = stage === "IDLE",
    end = stage === "FINALE",
    count = stage === "COUNTDOWN",
    assembly = stage === "ASSEMBLY",
    age = stage === "AGE_COUNTER";
  return (
    <main
      ref={root}
      className={`${stage} ${count && !value ? "launch" : ""} ${age && value === 19 ? "boom" : ""}`}
    >
      <canvas className="sky" />
      <canvas className="horizon" />
      <canvas className="stars" />
      {(assembly || count) && <Hangar />}
      {(stage === "FLIGHT" || age) && <Orbit />}
      {!idle && (
        <div className="ship">
          <Rocket />
        </div>
      )}
      <canvas className="effects" />
      <div className="wave" />
      <div className="flash" />
      <header>
        <div className="brand">
          <svg viewBox="0 0 52 48" fill="none">
            <path d="M6 35L29 3L40 35L28 26L6 35Z" fill="currentColor" />
            <path d="M28 16L24 28L30 25Z" fill="#0b1c3d" />
            <path
              d="M16 21C-17 46 21 39 39 25Q59 10 33 16"
              stroke="#85bdff"
              strokeWidth="2.4"
            />
          </svg>
          ОРБИТА
        </div>
        <button
          className="sound"
          onClick={toggle}
          title={muted ? "Включить звук" : "Выключить звук"}
          aria-label={muted ? "Включить звук" : "Выключить звук"}
        >
          <svg
            width="23"
            height="23"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 9H7L12 5V19L7 15H3Z" />
            {muted ? (
              <path d="M16 9L22 15M22 9L16 15" />
            ) : (
              <path d="M16 8.5Q19 12 16 15.5M19 5.5Q25 12 19 18.5" />
            )}
          </svg>
        </button>
      </header>
      {idle && (
        <section className="intro">
          <div className="crest">
            <i />
            <svg viewBox="0 0 88 64" fill="none">
              <path
                d="M44 0Q46 30 68 32Q46 34 44 64Q42 34 20 32Q42 30 44 0"
                fill="white"
              />
              <ellipse
                cx="44"
                cy="32"
                rx="42"
                ry="11"
                transform="rotate(-26 44 32)"
                stroke="#accfff"
                strokeWidth="1.5"
              />
            </svg>
            <i />
          </div>
          <Title />
          <Action onClick={start} />
        </section>
      )}
      {assembly && (
        <div className="task">
          <span key={value}>{tasks[value]}</span>
          <b />
        </div>
      )}
      {count && value > 0 && (
        <div className="digit" key={value} data-value={value}>
          {value}
        </div>
      )}
      {age && (
        <div className="counter">
          <b key={value}>{value}</b>
        </div>
      )}
      {end && (
        <section className="greeting">
          <div className="label">МИССИЯ ВЫПОЛНЕНА</div>
          <h2>С 19-летием{recipient ? ", " + recipient : ""}!</h2>
          <p>{wish}</p>
          <Action onClick={repeat} repeat />
        </section>
      )}
      <footer>
        <span>
          <i />
          {idle
            ? "СИСТЕМА ГОТОВА"
            : assembly
              ? "СБОРКА"
              : count
                ? "ЗАПУСК"
                : end
                  ? "НА ОРБИТЕ"
                  : "В ПОЛЁТЕ"}
        </span>
        <span>
          <svg
            width="23"
            height="16"
            viewBox="0 0 23 16"
            stroke="currentColor"
            strokeWidth="2.6"
          >
            <path d="M2 16V12 M8 16V9 M14 16V5 M20 16V1" />
          </svg>
          СВЯЗЬ СТАБИЛЬНА
        </span>
      </footer>
    </main>
  );
}
