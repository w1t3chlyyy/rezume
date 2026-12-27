import React, { useEffect, useRef, useState } from "react";
import keys from "./keys.json";
function Keyboard() {
  const ref = useRef();
  const [lit, setLit] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setLit(e.isIntersecting), {
      threshold: 0.1,
    });
    o.observe(ref.current);
    return () => o.disconnect();
  }, []);
  return (
    <div className="keyboard-wrap" ref={ref}>
      <svg className="keyboard-art" viewBox="0 0 1754 720" aria-hidden="true">
        <foreignObject width="1754" height="720">
          <div xmlns="http://www.w3.org/1999/xhtml" className="keyboard-offset">
            <div className="keyboard">
              {keys.map((row, i) => (
                <div className="keyboard-row" key={i}>
                  {row.map((k, j) => (
                    <div
                      key={j}
                      className={
                        "key " +
                        (i === 5 && (j === 3 || j === 4) && lit
                          ? "glowing"
                          : "")
                      }
                      style={{
                        width: k.width || 110,
                        "--delay": j === 4 ? ".125s" : "0s",
                      }}
                    >
                      {k.parts.map((p, n) => (
                        <div
                          key={n}
                          className={
                            "key-part " +
                            (p.alt ? "alt" : "primary") +
                            " " +
                            p.position
                          }
                          style={{ fontSize: p.font }}
                        >
                          {p.svg ? (
                            <span
                              className="icon"
                              dangerouslySetInnerHTML={{ __html: p.svg }}
                            />
                          ) : (
                            p.text
                          )}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </foreignObject>
      </svg>
    </div>
  );
}
export default function Contact() {
  return (
    <section id="support" className="download-section">
      <Keyboard />
      <div className="invitation">
        <div className="title">
          <h2>Словим коннект?</h2>
          <p>Расскажите о проекте</p>
        </div>
        <div className="actions">
          <a href="https://t.me/w1t3chlyyy" target="_blank" rel="noreferrer">
            Telegram ↗
          </a>
          <a href="tel:+79944821648">Позвонить</a>
          <a href="mailto:w1t3chlyyy@gmail.com">Почта</a>
        </div>
      </div>
    </section>
  );
}
