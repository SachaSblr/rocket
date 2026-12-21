import type { CSSProperties } from "react";
const delay = (t: number) => ({ "--t": `${t}s` }) as CSSProperties;
const metal = "url(#metal)",
  steel = "url(#steel)",
  red = "url(#red)";
export default function Rocket() {
  return (
    <svg className="rocket" viewBox="0 0 2000 2000" aria-label="Ракета">
      <defs>
        {[
          [
            "metal",
            "#324464",
            "#aebdd0",
            "#fff",
            "#c4d6ec",
            "#627590",
            "#24334d",
          ],
          [
            "steel",
            "#10172a",
            "#49556d",
            "#a5bad2",
            "#54667e",
            "#21293e",
            "#070f23",
          ],
          [
            "red",
            "#60131b",
            "#fa5425",
            "#ffad65",
            "#ed4013",
            "#9e2017",
            "#390916",
          ],
        ].map(([id, ...colors]) => (
          <linearGradient id={id} key={id}>
            {colors.map((color, i) => (
              <stop key={i} offset={i / 5} stopColor={color} />
            ))}
          </linearGradient>
        ))}
        <radialGradient id="glass" cx="35%" cy="20%" r="80%">
          <stop stopColor="#d7ffff" />
          <stop offset=".22" stopColor="#46cbff" />
          <stop offset=".65" stopColor="#085bc6" />
          <stop offset="1" stopColor="#081638" />
        </radialGradient>
        <linearGradient id="fire" x2="0" y2="1">
          <stop stopColor="white" />
          <stop offset=".3" stopColor="#fffbb7" />
          <stop offset=".65" stopColor="#ffa508" />
          <stop offset="1" stopColor="#fa2e06" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="beam" x2="0" y2="1">
          <stop stopColor="#a5eeff" />
          <stop offset="1" stopColor="#5dcaff" stopOpacity="0" />
        </linearGradient>
        <pattern
          id="brush"
          width="74"
          height="13"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 1h74M4 7h53"
            stroke="#162238"
            opacity=".19"
            strokeWidth="2"
          />
          <path d="M18 5h45" stroke="white" opacity=".38" />
        </pattern>
        <g id="bolt">
          <circle r="13" fill={steel} stroke="#182334" strokeWidth="3" />
          <path d="M-7 0H7" stroke="#111a29" strokeWidth="4" />
        </g>
      </defs>
      <g id="frame" fill={steel}>
        {[810, 950, 1080, 1190].map((x, i) => (
          <rect
            key={i}
            className="rise"
            style={delay(i * 0.22)}
            x={x - 18}
            y="458"
            width="36"
            height="1150"
          />
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <g key={i} className="snap" style={delay(1 + i * 0.25)}>
            <rect x="782" y={1550 - i * 175} width="436" height="47" rx="9" />
            <path
              d={`M812 ${1555 - i * 175}l375 -135`}
              stroke={steel}
              strokeWidth="17"
            />
          </g>
        ))}
      </g>
      <g id="hull" stroke="#2a3749" strokeWidth="4">
        {[-1, 1].map((f, i) => (
          <g key={i} transform={`translate(1000 0) scale(${f} 1)`}>
            <g className="snap" style={delay(4.9 + i * 0.36)}>
              <path
                d="M140 938Q245 938 442 1510L490 1770 338 1710 130 1500Z"
                fill={red}
              />
              <path d="M190 1120L386 1550 414 1680 180 1490Z" fill={steel} />
              <path d="M395 1460l52 270" stroke="#ff9561" strokeWidth="16" />
            </g>
          </g>
        ))}
        {[
          "M780 1180H1220V1540L1160 1640H840L780 1540Z",
          "M780 804H1220V1180H780Z",
          "M780 805V570Q780 340 1000 68Q1220 340 1220 570V805Z",
        ].map((d, i) => (
          <g
            key={i}
            className={i % 2 ? "right" : "left"}
            style={delay(3 + i * 0.72)}
          >
            <path d={d} fill={metal} />
            <path d={d} fill="url(#brush)" />
            <rect
              x="780"
              y={1500 - i * 360}
              width="440"
              height="38"
              fill={i === 1 ? red : steel}
            />
            {[805, 852, 950, 1050, 1148, 1195].map((x, j) => (
              <use
                className="bolt"
                key={j}
                href="#bolt"
                x={x}
                y={1470 - i * 360}
                style={delay(3.65 + i * 0.72 + j * 0.037)}
              />
            ))}
          </g>
        ))}
        <g className="snap" style={delay(5.27)}>
          <path fill={red} d="M839 334Q885 211 1000 68Q1115 211 1161 334Z" />
          <path stroke={steel} strokeWidth="17" d="M814 401H1186" />
          <path stroke={red} strokeWidth="47" d="M780 1370H1220" />
          <path d="M1000 854l72 161-72-45-72 45Z" fill="#223756" />
        </g>
      </g>
      <rect
        className="shine"
        x="785"
        y="570"
        width="48"
        height="950"
        fill="white"
      />
      <g id="engines">
        {[-1, 1, 0].map((n, i) => (
          <g
            key={i}
            transform={`translate(${1000 + n * 165} ${1610 - Math.abs(n) * 50})`}
          >
            <g className="drop" style={delay(6 + i * 0.72)}>
              <path
                d="M-46 0H46L99 248H-99Z"
                fill={steel}
                stroke="#121526"
                strokeWidth="7"
              />
              {Array.from({ length: 11 }, (_, j) => (
                <rect
                  key={j}
                  x={-53 - j * 5}
                  y={35 + j * 21}
                  width={106 + j * 10}
                  height="8"
                  fill={metal}
                />
              ))}
              <rect
                className="snap"
                style={delay(6.8 + i * 0.72)}
                x="-88"
                width="176"
                height="63"
                rx="15"
                fill={metal}
              />
              <g className="plume">
                <path
                  d="M-97 247Q-93 605 0 963Q86 612 97 247Z"
                  fill="url(#fire)"
                />
                <path d="M-75 247L0 676L75 247Z" fill="url(#fire)" />
              </g>
            </g>
          </g>
        ))}
      </g>
      <g id="electronics">
        {[825, 1048].map((x, i) => (
          <g key={i} transform={`translate(${x} 1202)`}>
            <g className={i ? "right" : "left"} style={delay(9 + i * 0.72)}>
              <rect
                width="127"
                height="124"
                rx="14"
                fill="#101f2f"
                stroke={steel}
                strokeWidth="12"
              />
              <rect
                className="snap"
                style={delay(10 + i * 0.6)}
                x="47"
                y="22"
                width="52"
                height="65"
                fill={steel}
              />
              {["#ff5836", "#38ffa3", "#27bcff"].map((color, j) => (
                <g key={j}>
                  <path
                    className="wire"
                    style={delay(10 + i * 0.4 + j * 0.23)}
                    d={`M${20 + j * 13} 2v${34 + j * 27}h64`}
                    pathLength="1"
                    stroke={color}
                    strokeWidth="5"
                    fill="none"
                  />
                  <path
                    className="pulse"
                    style={delay(10.6 + i * 0.4 + j * 0.23)}
                    d={`M${20 + j * 13} 2v${34 + j * 27}h64`}
                    pathLength="1"
                    stroke="white"
                    strokeWidth="6"
                    fill="none"
                  />
                  <circle
                    className="led"
                    style={{
                      ...delay(10 + i * 0.5 + j * 0.2),
                      color,
                      animationDuration: `${0.4 + j * 0.19}s`,
                    }}
                    cx={29 + j * 35}
                    cy="106"
                    r="9"
                    fill={color}
                  />
                </g>
              ))}
            </g>
          </g>
        ))}
      </g>
      <g id="windows">
        {[570, 1030].map((y, i) => (
          <g key={i} transform={`translate(1000 ${y}) scale(${i ? 0.38 : 1})`}>
            <g className="seal" style={delay(12 + i * 0.8)}>
              <circle r="154" fill={steel} />
              <circle
                className="snap"
                style={delay(12.5 + i * 0.8)}
                r="138"
                fill={metal}
              />
              <circle
                r="109"
                fill="url(#glass)"
                stroke="#152238"
                strokeWidth="13"
              />
              <path
                className="beam"
                style={delay(12.55 + i * 0.8)}
                d="M-85 0H85L245 470H-245Z"
                fill="url(#beam)"
              />
              <path
                className="reflection"
                style={delay(12.5 + i * 0.8)}
                d="M-90 0Q-68 -114 52 -77L-53 35Z"
                fill="white"
              />
              {Array.from({ length: 12 }, (_, j) => (
                <use
                  key={j}
                  href="#bolt"
                  transform={`rotate(${j * 30}) translate(0 126) scale(.68)`}
                />
              ))}
            </g>
          </g>
        ))}
      </g>
      <g className="scan">
        <rect x="545" width="910" height="15" fill="currentColor" />
      </g>
      {[740, 1340].map((y, i) => (
        <circle
          key={i}
          className="warning"
          style={delay(14.35 + i * 0.33)}
          cx={i ? 1180 : 803}
          cy={y}
          r="44"
          stroke="#ffcd44"
          strokeWidth="18"
          fill="none"
        />
      ))}
    </svg>
  );
}
