import { useState, useEffect, useRef } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  Asterisk,
  PenTool,
  Box,
  Layers,
  Code2,
  Palette,
  Monitor,
  MousePointer2,
  Orbit,
} from "lucide-react";
import "./showcase.css";

const words =
  "Начинаю с простого вопроса. Что человек хочет сделать на сайте? От ответа зависит всё остальное — от первого экрана до подписи на кнопке.".split(
    " ",
  );
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const record = new URLSearchParams(location.search).get("rec") === "1";

function Statement() {
  const text = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = text.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const start = performance.now();
    function paint() {
      frame = 0;
      const box = el.getBoundingClientRect();
      const progress = motion.matches
        ? 1
        : record
          ? clamp((performance.now() - start - 1300) / 2900)
          : clamp(
              (innerHeight * 0.86 - box.top) /
                (innerHeight * 0.48 + box.height * 0.55),
            );
      const edge = progress * (words.length + 2);
      Array.from(el.children).forEach((word, i) => {
        const v = Math.round(111 + 144 * clamp((edge - i) / 3));
        (word as HTMLElement).style.color =
          "rgb(" + v + " " + v + " " + v + ")";
      });
      if (record && progress < 1) queue();
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting)
        window.addEventListener("scroll", queue, { passive: true });
      else window.removeEventListener("scroll", queue);
      queue();
    });
    observer.observe(el);
    window.addEventListener("resize", queue);
    motion.addEventListener("change", queue);
    paint();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      motion.removeEventListener("change", queue);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <>
      <div className="work-bar">
        <span>
          С <em>2023</em>
        </span>
        <a href="#solutions">
          К работам <ArrowDown />
        </a>
        <em>Benai Timur</em>
      </div>
      <div className="work-story">
        <p ref={text}>
          {words.map((word, i) => (
            <span key={i}>{word} </span>
          ))}
        </p>
        <div>
          Проектирую интерфейс, создаю графику
          <br />и пишу код. <em>Всё в одних руках.</em>
        </div>
      </div>
    </>
  );
}

function Total({ end, run }: { end: number; run: boolean }) {
  const [value, set] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      set(end);
      return;
    }
    const start = performance.now();
    let frame = 0;
    function tick() {
      const t = clamp((performance.now() - start) / 1400);
      set(Math.round(end * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    tick();
    return () => cancelAnimationFrame(frame);
  }, [run, end]);
  return <span>{run ? value : 0}</span>;
}

export default function Showcase() {
  const [run, play] = useState(false);
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          play(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    let timer = 0;
    if (record) timer = window.setTimeout(() => play(true), 3500);
    else observer.observe(panel.current!);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, []);
  return (
    <div className="work-home">
      <Statement />
      <section
        ref={panel}
        className={
          "work-panel" + (run ? " running" : "") + (record ? " recording" : "")
        }
        aria-labelledby="work-title"
      >
        <div className="work-intro">
          <h2 id="work-title">
            Один
            <br />
            автор<span>.</span>
            <br />
            Три грани
          </h2>
          <span className="work-glass" aria-hidden="true">
            <Asterisk />
          </span>
          <span className="work-glass dots" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          <p>Я Тимур. С 2023 года занимаюсь дизайном, 3D и разработкой.</p>
        </div>
        <div className="work-card work-tools">
          <div className="work-icons" aria-hidden="true">
            {[
              PenTool,
              Box,
              Layers,
              Code2,
              Palette,
              Monitor,
              MousePointer2,
              Orbit,
            ].map((Icon, i) => (
              <span key={i} style={{ animationDelay: i * 65 + "ms" }}>
                <Icon />
              </span>
            ))}
          </div>
          <div>
            <strong>
              <Total end={9} run={run} />+
            </strong>
            <p>инструментов</p>
          </div>
        </div>
        <div className="work-card work-award">
          <div>
            <strong>
              <Total end={3} run={run} />
            </strong>
            <p>направления</p>
          </div>
          <div className="laurel">
            <svg viewBox="0 0 200 96" aria-hidden="true" fill="currentColor">
              {[false, true].map((flip) => (
                <g
                  key={String(flip)}
                  transform={flip ? "translate(200 0) scale(-1 1)" : undefined}
                >
                  <path
                    d="M40 4 Q-28 59 68 92"
                    stroke="currentColor"
                    fill="none"
                    strokeWidth="1.6"
                  />
                  {Array.from({ length: 11 }, (_, i) => {
                    const t = 0.09 + i * 0.084,
                      x = 40 * (1 - t) ** 2 - 56 * t * (1 - t) + 68 * t * t,
                      y = 4 + 110 * t - 22 * t * t;
                    const angle =
                      (Math.atan2(110 - 44 * t, -136 + 328 * t) * 180) /
                      Math.PI;
                    return (
                      <g
                        key={i}
                        transform={
                          "translate(" + x + " " + y + ") rotate(" + angle + ")"
                        }
                      >
                        <path d="M0 0 Q-14 1 -17 10 Q-5 9 0 0 M0 0 Q-12 -1 -14 -9 Q-3 -8 0 0" />
                      </g>
                    );
                  })}
                </g>
              ))}
            </svg>
            <b>
              BENAI
              <br />
              TIMUR<small>EST. 2023</small>
            </b>
          </div>
          <small>Дизайн · 3D · Код</small>
        </div>
        <div className="work-card work-art">
          <img
            src="https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/7dc8b8f3-4ccb-4599-8ce4-7f7c7881bad9.webp"
            loading="lazy"
            alt=""
          />
        </div>
      </section>
      <section id="solutions" className="work-links">
        <h2>
          Дело моих
          <br />
          рук<span>.</span>
        </h2>
        <div>
          <a href="/cases">
            <small>01</small>Все кейсы
            <ArrowUpRight />
          </a>
          <a href="/blender">
            <small>02</small>3D-портфолио
            <ArrowUpRight />
          </a>
        </div>
      </section>
    </div>
  );
}
