import React, { useEffect, useRef, useState } from "react";

const paths = {
  clock:
    "M8 4.75v2.836a1 1 0 0 0 .293.707l1.957 1.957m4-2.25a6.25 6.25 0 1 1-12.5 0 6.25 6.25 0 0 1 12.5 0Z",
  person:
    "M10.5 4.25a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM8 9.25c-2.245 0-4.318 1.055-5.134 3.046-.419 1.022.529 1.954 1.633 1.954h7.002c1.104 0 2.052-.932 1.633-1.954C12.318 10.305 10.245 9.25 8 9.25Z",
  bug: "M12.5 7.25a1.75 1.75 0 0 0 1.75-1.75V3.75m-12.5 0V5.5c0 .966.784 1.75 1.75 1.75m10.75 6V11.5a1.75 1.75 0 0 0-1.75-1.75m-10.75 3.5V11.5c0-.966.784-1.75 1.75-1.75m7.883 2.034C10.826 10.829 9.668 9.75 8 9.75s-2.826 1.079-3.383 2.034m6.766 0c.544-1.05.867-2.362.867-3.784 0-3.452-1.903-6.25-4.25-6.25S3.75 4.548 3.75 8c0 1.422.323 2.733.867 3.784m6.766 0C10.607 13.283 9.38 14.25 8 14.25s-2.607-.967-3.383-2.466",
};
function Icon({ name }) {
  if (name === "⇥" || name === "⇧" || name === "⌘")
    return (
      <svg viewBox="0 0 24 24" fill="none">
        <path
          d={
            name === "⇥"
              ? "M2 12h17m-7-7 7 7-7 7M20 4v16"
              : name === "⇧"
                ? "M3 11 12 2l9 9h-5v10H8V11Z"
                : "M8 8V5a3 3 0 1 0-3 3h14a3 3 0 1 0-3-3v14a3 3 0 1 0 3-3H5a3 3 0 1 0 3 3V8Z"
          }
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  return paths[name] ? (
    <svg viewBox="0 0 16 16" fill="none">
      <path
        d={paths[name]}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ) : (
    <span className="symbol">{name}</span>
  );
}
const feature = (name, body, icon, width, delay) => ({
  name,
  body,
  icon,
  width,
  delay,
});
const key = (label, width, icon) => ({ label, width, icon });
const rows = [
  [
    key("esc", 167),
    ...Array.from({ length: 12 }, (_, i) =>
      key("F" + (i + 1), 110, ["☼", "☀", "▣", "⌕", "♩", "☾"][i % 6]),
    ),
    key(""),
  ],
  [
    "±|§",
    "!|1",
    "@|2",
    "#|3",
    "$|4",
    "%|5",
    "^|6",
    "&|7",
    "*|8",
    "(|9",
    ")|0",
    "_|-",
    "+|=",
    "delete",
  ].map((x) => key(x, x === "delete" ? 168 : 110)),
  [
    key("", 167.5, "⇥"),
    feature("UI/UX", "Сайты и приложения", "⌘", 178, 0.3),
    feature("Графика", "Логотипы и баннеры", "✦", 208, 0.9),
    ..."ERTYUIOP".split("").map((x) => key(x)),
    key("{|["),
    key("}|]"),
    key("|\\"),
  ],
  [
    feature("3D", "Модели и анимация", "◇", 208, 0),
    feature("Код", "Сайты и боты", "⌘", 178, 0.6),
    ..."SDFGHJKL".split("").map((x) => key(x)),
    key(":|;"),
    key('"|,'),
    key("", 206),
  ],
  [
    key("", 137, "⇧"),
    key("~|`"),
    ..."ZXCVBNM".split("").map((x) => key(x)),
    key("<|,"),
    key(">|."),
    key("?|/"),
    key("", 262, "⇧"),
  ],
  [
    key("fn"),
    key("control", 110, "⌃"),
    key("option", 110, "⌥"),
    key("command", 138.5, "⌘"),
    key("", 599),
    key("command", 138.5, "⌘"),
    key("option", 110, "⌥"),
  ],
];
function KeyboardKey({ item, row }) {
  let labels = item.label?.split("|");
  return (
    <div
      className={`key ${item.name ? "benefit" : ""} ${row === 0 ? "function-key" : ""} ${row === 2 && !item.name ? "tab-key" : ""}`}
      style={{
        width: item.width || 110,
        opacity: item.name ? undefined : 0.2,
        "--delay": `${item.delay || 0}s`,
      }}
    >
      {item.name ? (
        <>
          <div className="alt">
            <Icon name={item.icon} />
          </div>
          <div className="primary description">
            <span>
              <strong>{item.name}</strong>
              <br />
              {item.body}
            </span>
          </div>
        </>
      ) : (
        <>
          {item.icon && (
            <div className="alt">
              <Icon name={item.icon} />
            </div>
          )}
          {labels?.length === 2 ? (
            <>
              <div className="alt centered">{labels[0]}</div>
              <div className="primary centered">{labels[1]}</div>
            </>
          ) : (
            <div
              className={`primary ${row === 0 && item.label === "esc" ? "esc" : row === 0 ? "centered" : row === 1 ? "right" : item.icon ? "" : "stretch"}`}
            >
              {item.label}
            </div>
          )}
        </>
      )}
    </div>
  );
}
export default function App() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
      },
      { threshold: 0.15 },
    );
    o.observe(ref.current);
    return () => o.disconnect();
  }, []);
  return (
    <section
      id="platform"
      ref={ref}
      className={`product-benefits ${visible ? "entered" : ""}`}
      aria-label="Скиллы"
    >
      <div className="benefits-layout">
        <div className="copy">
          <div className="title">
            <h2>Скиллы</h2>
            <p>
              От макета в Figma до работающего сайта. Для игр создаю модели и
              анимацию в Blender.
            </p>
          </div>
          <a className="download" href="#solutions">
            Смотреть кейсы ↓
          </a>
        </div>
        <div className="keyboard-window">
          <div className="keyboard" lang="ru">
            {rows.map((row, i) => (
              <div className="keyboard-row" key={i}>
                {row.map((item, j) => (
                  <KeyboardKey item={item} row={i} key={j} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
