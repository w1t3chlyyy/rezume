"use client";

// A portfolio index built as a wheel you turn.
//
// At rest the work sits in a ring around a title, each card tangent to the
// circle. The first notch of scroll blows the ring open into a vertical drum:
// the card at the front lies flat and full size, the ones above and below
// rotate away into hard perspective and run off the top and bottom of the
// frame. Keep turning and the drum carries the next piece round to the front.
//
// The whole thing is one number - `turn` - read by a single rAF pass that writes
// transforms straight to the DOM. 0 is the ring, 1 is the drum with item 0 at
// the front, and every whole number after that is one more item turned past.
import * as React from "react";

import {
  ArrowUpRight,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  List,
  X,
} from "lucide-react";

export interface WorksWheelItem {
  /** Project name. Shown beside the front card and in the index. */
  title: string;
  /** Cover art. Any src an <img> takes. */
  image: string;
  working?: boolean;
  /** Where the card links to. Omit for a wheel that only browses. */
  href?: string;
}

export interface WorksWheelProps extends Omit<
  React.ComponentPropsWithoutRef<"section">,
  "children"
> {
  items: WorksWheelItem[];
  /** Sits in the middle of the ring. @default undefined */
  label?: string;
  /** Label on the card's hover affordance. Omit to drop it. @default undefined */
  action?: string;
}

/* Geometry. The card is measured against the stage; everything else is measured
   against the card, so a narrow stage - where the card is capped by width, not
   height - scales the whole wheel down with it instead of leaving a small card
   swinging on a huge drum. The three that matter are tuned together: STEP
   against DRUM sets how hard the neighbours rotate away, and DRUM against LENS
   decides whether they land inside the frame or run off it. */
const CARD_H = 0.38; // front card height, of the stage
const CARD_MAX_W = 0.34; // ... but never wider than this much of the stage
const CARD_RATIO = 1.18; // card width / height
const STEP = 40; // degrees between cards on the drum
const DRUM = 2.22; // drum radius, in card heights - and everything below likewise
const LENS = 2.7; // perspective distance
// ring radius
/* The drum alone hangs the work on a plumb line. It isn't one: the strip curves
   away round an arc whose centre sits off to the LEFT, so the piece at the front
   is at the arc's near point - dead centre - and its neighbours have already
   swung back left as well as up and down. BOW is that arc's radius; nothing else
   makes the difference between a stack of cards and a wheel seen side on. */
const BOW = 1.82;

/** Items either side of the front still worth drawing. Past this a card is
    edge-on, and further round it would stack up on the vanishing point. */
const CULL = 1.6;

/** How much of a wheel-notch or a dragged pixel counts as one item. */
const WHEEL_UNITS = 360;
const DRAG_UNITS = 195;
const SETTLE = 160;
const REVEAL_MS = 820;
function smooth(t: number) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Stage = { w: number; h: number };

const rad = (deg: number) => (deg * Math.PI) / 180;

/** How far left the arc has carried something that has turned `drumDeg` off the
    front. Zero at the front, so the piece being read stays centred. */
const bowAt = (drumDeg: number, bow: number) =>
  -bow * (1 - Math.cos(rad(drumDeg)));

/** Both states in one chain: the ring terms fall away as `m` reaches the drum,
    and the drum terms are still zero while the ring is up. The bow is applied
    first, in the wheel's own plane, so it slides the card sideways rather than
    turning with it - and perspective still shrinks it with distance. */
function place(
  ringDeg: number,
  drumDeg: number,
  ringR: number,
  drumR: number,
  bow: number,
  m: number,
) {
  return (
    `translateX(${m * bowAt(drumDeg, bow)}px)` +
    ` rotateZ(${(1 - m) * ringDeg}deg) translateY(${-(1 - m) * ringR}px)` +
    ` rotateX(${m * drumDeg}deg) translateZ(${m * drumR}px)`
  );
}

export function WorksWheel({
  items,
  label = "Проекты",
  action = "Открыть кейс",
  className,
  ...props
}: WorksWheelProps) {
  const stageRef = React.useRef<HTMLDivElement>(null);
  const wheelRef = React.useRef<HTMLDivElement>(null);
  const cardRefs = React.useRef<(HTMLElement | null)[]>([]);
  const [open, setOpen] = React.useState(false);
  const [menu, setMenu] = React.useState(false);

  // The wheel's position, and where it is heading. Only `active` is state -
  // everything else is written to the DOM, so turning the wheel is not a render.
  const turn = React.useRef(0);
  const target = React.useRef(0);
  const [active, setActive] = React.useState(0);
  const [stage, setStage] = React.useState<Stage>({ w: 0, h: 0 });

  const count = items.length;
  const last = Math.max(count - 1, 0);

  // Read after mount, not during render: the server has no matchMedia, and
  // branching on it inline is a hydration mismatch. Reduced motion drops the
  // easing, so the wheel lands where it is put instead of gliding there.
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setReduced(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, []);

  React.useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const read = () => setStage({ w: el.clientWidth, h: el.clientHeight });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const metrics = React.useMemo(() => {
    const { w, h } = stage;
    const cardW = Math.min(
      h * CARD_H * CARD_RATIO,
      w * (w < 840 ? 0.64 : CARD_MAX_W),
    );
    const cardH = cardW / CARD_RATIO;
    const drumR = cardH * DRUM;
    const ringR = Math.min(w * (w < 840 ? 0.38 : 0.225), h * 0.38);
    // Shrink the ring's cards until the circle reads as a closed loop rather
    // than beads on a wire, however many pieces the wheel is given.
    const ringScale = count
      ? clamp((((2 * Math.PI * ringR) / count) * 0.82) / (cardW || 1), 0.16, 1)
      : 1;
    return {
      cardW,
      cardH,
      ringR,
      ringScale,
      drumR,
      bow: cardH * BOW,
      depth: cardH * LENS,
    };
  }, [stage, count]);

  // One pass per frame: ease toward the target, then write every transform.
  const focusIndex = React.useRef(0);
  const infoRef = React.useRef<HTMLDivElement>(null);
  const [goal, setGoal] = React.useState(0);
  const to = React.useCallback(
    (next: number) => {
      target.current = clamp(next, 0, count);
      setGoal(target.current);
    },
    [count],
  );
  const step = React.useCallback(
    (direction: number) => {
      const next = Math.round(target.current) + direction;
      to(next > count ? 0 : next);
    },
    [to, count],
  );
  React.useEffect(() => {
    if (!stage.h) return;
    let frame = 0;
    const { ringR, ringScale, drumR, bow } = metrics;
    const from = turn.current;
    const ringChange = Math.abs(Math.min(1, goal) - Math.min(1, from));
    if (from === 0) focusIndex.current = Math.max(0, Math.round(goal) - 1);
    if (from >= 1) focusIndex.current = Math.round(from) - 1;
    const focus = focusIndex.current;
    const duration =
      reduced || drag.current?.moved
        ? 0
        : ringChange
          ? REVEAL_MS * Math.sqrt(ringChange)
          : 360;
    const start = performance.now();
    function draw() {
      const progress = duration
        ? clamp((performance.now() - start) / duration, 0, 1)
        : 1;
      const ease = ringChange ? smooth(progress) : 1 - (1 - progress) ** 3;

      const m = lerp(Math.min(from, 1), Math.min(goal, 1), ease);
      const origin = from < 1 ? focus : from - 1;
      const dest = goal < 1 ? focus : goal - 1;
      const pos = lerp(origin, dest, ease);
      turn.current = progress === 1 ? goal : m < 1 ? m : 1 + pos;
      const offset = stage.w < 840 ? -72 * m : 0;
      if (wheelRef.current)
        wheelRef.current.style.transform =
          "translateY(" + offset + "px) translateZ(" + -m * drumR + "px)";
      if (infoRef.current) {
        const alpha = 1 - smooth(m / 0.35) + smooth((m - 0.56) / 0.44);
        infoRef.current.style.opacity = String(alpha);
        infoRef.current.style.translate =
          "0 " + (m < 0.5 ? -1 : 1) * 14 * (1 - alpha) + "px";
      }
      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        const d = i - pos;
        const angle = (i * 360) / count;
        // Keep the outer logos tangent to the ring until they have faded out.
        const leaving = i !== focus && m < 0.55;
        const fade = smooth((m - 0.06 - 0.08 * Math.sin(rad(angle))) / 0.42);
        const opacity = leaving
          ? 1 - fade
          : i === focus && m < 0.55
            ? 1
            : (i === focus ? 1 : smooth((m - 0.55) / 0.45)) *
              (1 - smooth((Math.abs(d) - 1) / (CULL - 1)));
        card.style.opacity = String(opacity);
        card.style.visibility = opacity > 0 ? "visible" : "hidden";
        if (leaving) {
          card.style.transform =
            "translateZ(" +
            m * drumR +
            "px) rotateZ(" +
            (angle + 18 * m) +
            "deg) translateY(" +
            -ringR * (1 + 0.55 * m) +
            "px) scale(" +
            ringScale * (1 - 0.24 * fade) +
            ")";
        } else {
          const reveal = i === focus ? m : 1;
          card.style.transform =
            place(
              angle > 180 ? angle - 360 : angle,
              d * STEP,
              ringR,
              drumR,
              bow,
              reveal,
            ) +
            " scale(" +
            lerp(ringScale, 1, reveal) +
            ")";
        }
        card.style.zIndex = String(Math.round(100 - Math.abs(d) * 2));
      });
      setActive(m < 0.4 && goal === 0 ? 0 : clamp(Math.round(pos), 0, last));
      setOpen(m > 0.5);
      if (progress < 1) frame = requestAnimationFrame(draw);
    }
    draw();
    return () => cancelAnimationFrame(frame);
  }, [metrics, goal, count, reduced, last, stage.h]);
  React.useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let opening = false;
    let total = 0,
      previous = 0,
      lastStep = -Infinity;
    function onWheel(e: WheelEvent) {
      if (e.ctrlKey || !e.deltaY) return;
      e.preventDefault();
      const now = performance.now();
      if (
        opening &&
        (now - lastStep < REVEAL_MS || now - previous < SETTLE) &&
        e.deltaY > 0
      ) {
        previous = now;
        return;
      }
      opening = false;
      if (now - previous > SETTLE || Math.sign(total) !== Math.sign(e.deltaY))
        total = 0;
      previous = now;
      total += e.deltaY * (e.deltaMode ? 25 : 1);
      if (
        now - lastStep >= 180 &&
        Math.abs(total) >= (now - lastStep > 350 ? 36 : WHEEL_UNITS / 2)
      ) {
        opening =
          !reduced &&
          (target.current === 0 || target.current === count) &&
          total > 0;
        step(Math.sign(total));
        lastStep = now;
        total = 0;
      }
    }
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      stage.removeEventListener("wheel", onWheel);
    };
  }, [step, reduced, count]);
  const drag = React.useRef<{
    y: number;
    start: number;
    moved: boolean;
    wrap?: boolean;
  } | null>(null);
  const current = items[active];
  function stop() {
    const d = drag.current;
    if (d?.moved) {
      const delta = target.current - d.start;
      if (d.wrap) to(0);
      else if (d.start === 0) {
        to(delta > 0.12 ? 1 : 0);
      } else
        to(
          d.start + Math.sign(delta) * Math.max(1, Math.round(Math.abs(delta))),
        );
    }
    drag.current = null;
  }
  if (!current) return null;
  return (
    <section
      className={"ww " + (open ? "ww-open " : "") + (className || "")}
      aria-label={label}
      {...props}
      onKeyDown={(e) => {
        if (e.key === "ArrowDown" || e.key === "ArrowRight") step(1);
        else if (e.key === "ArrowUp" || e.key === "ArrowLeft") step(-1);
        else if (e.key === "Escape" || e.key === "Home") {
          setMenu(false);
          to(0);
        } else if (
          e.key === "Enter" &&
          e.target === stageRef.current &&
          current.href
        )
          location.assign(current.href);
        else return;
        e.preventDefault();
      }}
    >
      <div
        ref={stageRef}
        tabIndex={0}
        className="ww-stage"
        aria-label="Листайте колесом мыши, свайпом или стрелками"
        style={{ perspective: metrics.depth + "px" }}
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary) return;
          drag.current = {
            y: e.clientY,
            start: Math.round(target.current),
            moved: false,
          };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || !e.isPrimary) return;
          const delta = d.y - e.clientY;
          if (Math.abs(delta) < 7 && !d.moved) return;
          d.moved = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          d.wrap = d.start === count && delta > 42;
          to(
            d.start === 0
              ? clamp(delta / 320, 0, 0.98)
              : d.start + delta / DRAG_UNITS,
          );
        }}
        onPointerUp={stop}
        onPointerCancel={stop}
        onPointerLeave={() => {
          if (!drag.current?.moved) drag.current = null;
        }}
      >
        <div ref={wheelRef} className="ww-rotor">
          {items.map((item, i) => (
            <button
              key={item.href}
              className="ww-card"
              tabIndex={-1}
              aria-label={item.title}
              ref={(node) => {
                cardRefs.current[i] = node;
              }}
              style={{
                width: metrics.cardW,
                height: metrics.cardH,
                marginLeft: -metrics.cardW / 2,
                marginTop: -metrics.cardH / 2,
              }}
              onClick={() => {
                if (open && active === i && item.href)
                  location.assign(item.href);
                else to(i + 1);
              }}
            >
              <b>{item.title.slice(0, 2)}</b>
              {item.image && (
                <img
                  draggable={false}
                  alt=""
                  src={item.image}
                  onError={(e) => {
                    e.currentTarget.hidden = true;
                  }}
                />
              )}
            </button>
          ))}
        </div>
      </div>
      <div ref={infoRef} className="ww-info" aria-live="polite">
        <small>
          {current.working ? "В работе · " : ""}
          {String(active + 1).padStart(2, "0")} / {count}
        </small>
        <h1>{current.title}</h1>
        <a href={current.href}>
          {action}
          <ArrowUpRight size={16} />
        </a>
      </div>
      <button
        className="ww-toggle"
        aria-expanded={menu}
        onClick={() => setMenu(!menu)}
      >
        {menu ? <X /> : <List />} Список
      </button>
      <ol className={menu ? "ww-index show" : "ww-index"}>
        {items.map((item, i) => (
          <li key={item.href}>
            {item.working !== items[i - 1]?.working && (
              <small>{item.working ? "В работе" : "Все кейсы"}</small>
            )}
            <button
              aria-current={i === active}
              onClick={() => {
                to(i + 1);
                setMenu(false);
              }}
            >
              {item.title}
            </button>
          </li>
        ))}
      </ol>
      <div className="ww-controls">
        <button aria-label="Вернуться к кольцу" onClick={() => to(0)}>
          <RotateCcw />
        </button>
        <button
          aria-label="Предыдущий проект"
          disabled={goal === 0}
          onClick={() => step(-1)}
        >
          <ArrowUp />
        </button>
        <button aria-label="Следующий проект" onClick={() => step(1)}>
          <ArrowDown />
        </button>
      </div>
    </section>
  );
}
