import type { CSSProperties } from "react";
export default function Orbit() {
  return (
    <div className="orbit">
      {[
        "planet",
        "satellite",
        "comet",
        "moon",
        "rock",
        "rock",
        "rock",
        "rock",
        "station",
        "planet",
        "comet",
        "moon",
        "rock",
        "satellite",
        "planet",
        "comet",
        "rock",
      ].map((type, i) => {
        const k = i % 11;
        return (
        <svg
          viewBox="0 0 2000 2000"
          key={i}
          className={type}
          style={
            {
              left: `${[2, 68, 19, 74, 8, 25, 73, 84, 5, 71, 4][k]}%`,
              width: `${[27, 21, 16, 15, 12, 6, 9, 6, 30, 24, 16][k] * (i > 10 ? 0.62 : 1)}vmin`,
              animationDelay: `${i > 10 ? 1 + (i - 11) * 0.58 : [0, 0.75, 1.65, 2.35, 3.17, 3.3, 3.5, 3.68, 4.55, 6.4, 8.5][k]}s`,
              animationDuration: `${[4.1, 2.7, 1.45, 3.8, 2, 2.4, 1.9, 2.5, 3.4, 3.3, 1.2][k]}s`, 
            } as CSSProperties
          }
        >
          <defs>
            <radialGradient id={"p" + i} cx="23%" cy="15%" r="82%">
              <stop stopColor="#fff" />
              <stop
                offset=".19"
                stopColor={
                  i === 0 ? "#ffbc82" : i === 9 ? "#69ffe9" : "#94adc6"
                }
              />
              <stop
                offset=".61"
                stopColor={
                  i === 0 ? "#963855" : i === 9 ? "#1560b4" : "#39405b"
                }
              />
              <stop offset="1" stopColor="#06091f" />
            </radialGradient>
          </defs>
          {type === "planet" ? (
            <g transform="rotate(-25 1000 1000)">
              <circle
                cx="1000"
                cy="1000"
                r="640"
                fill={`url(#p${i})`}
                stroke="#e3f4ff"
                strokeWidth="9"
              />
              {[815, 840, 870, 905, 928, 960].map((r) => (
                <path
                  key={r}
                  d={`M360 860A${r} 203 0 1 0 1640 860`}
                  stroke="#ffeed6"
                  opacity=".55"
                  strokeWidth="18"
                  fill="none"
                />
              ))}
            </g>
          ) : type === "comet" ? (
            <g>
              <path d="M1700 0L555 1640 330 1450Z" fill="#70aaff" />
              <circle cx="442" cy="1538" r="134" fill="white" />
            </g>
          ) : type === "station" || type === "satellite" ? (
            <g transform="rotate(28 1000 1000)">
              <path
                d="M100 1000H1900M1000 400V1500"
                stroke="#a6bfd8"
                strokeWidth="80"
              />
              {[120, 520, 1180, 1580].map((x) => (
                <g key={x}>
                  <rect
                    x={x}
                    y="445"
                    width="330"
                    height="1110"
                    fill="#17449b"
                    stroke="#abd6ff"
                    strokeWidth="19"
                  />
                  {Array.from({ length: 13 }, (_, j) => (
                    <path
                      key={j}
                      d={`M${x} ${480 + j * 85}h330`}
                      stroke="#78a8db"
                      strokeWidth="7"
                    />
                  ))}
                </g>
              ))}
              <rect
                x="865"
                y="673"
                width="270"
                height="670"
                rx="75"
                fill="url(#metal)"
              />
              {type === "station" &&
                [670, 860, 1120].map((y) => (
                  <rect
                    key={y}
                    x="776"
                    y={y}
                    width="450"
                    height="155"
                    rx="30"
                    fill="url(#steel)"
                  />
                ))}
              <path d="M668 320Q975 895 1332 320Z" fill="url(#metal)" />
              <circle cx="1000" cy="360" r="43" fill="#ff4322" />
            </g>
          ) : (
            <g fill={`url(#p${i})`}>
              {type === "moon" ? (
                <circle cx="1000" cy="1000" r="870" />
              ) : (
                <path d="M156 898L512 326 1411 129 1850 908 1270 1697 451 1536Z" />
              )}
              {[430, 705, 960, 1460].map((x, j) => (
                <circle
                  key={x}
                  cx={x}
                  cy={[920, 611, 1150, 774][j]}
                  r={x / 8}
                  fill="#111724"
                  opacity=".37"
                />
              ))}
            </g>
          )}
        </svg>
        );
      })}
    </div>
  );
}
