import { WorksWheel } from "./components/ui/works-wheel";
import edits from "./caseCopy.json";
import { useState, useEffect, useRef } from "react";
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Maximize2,
  X,
} from "lucide-react";
import "./cases.css";

type Project = {
  slug: string;
  title: string;
  subtitle: string | null;
  description: string;
  cover_image: string | null;
  images: string[];
  project_url: string | null;
  tags: string[];
  working: boolean;
};

const path = (p: Project) => "/cases/" + encodeURIComponent(p.slug);
const slug = location.pathname.split("/")[2];
const label = (n: number) => String(n).padStart(2, "0");

function external(raw: string | null) {
  if (!raw) return;
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : "https://" + raw);
    if (["http:", "https:"].includes(url.protocol)) return url.href;
  } catch {
    return;
  }
}

function Index({ items }: { items: Project[] }) {
  if (!items.length) return <p>Проектов пока нет.</p>;
  return (
    <WorksWheel
      items={items.map((p) => ({
        title: p.title,
        image: p.cover_image || "",
        href: path(p),
        working: p.working,
      }))}
    />
  );
}

function Gallery({ item }: { item: Project }) {
  const pictures = [
    ...new Set(
      item.images.filter(
        (src) => src !== item.cover_image && /^https?:\/\//i.test(src),
      ),
    ),
  ];
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const [i, set] = useState(0);
  const count = pictures.length;
  const nextPhoto = count > 1 ? pictures[(i + 1) % count] : undefined;
  const move = (by: number) => set((n) => (n + by + count) % count);
  useEffect(() => {
    if (count < 2) return;
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        set((n) => (n + (e.key === "ArrowRight" ? 1 : -1) + count) % count);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [count]);
  useEffect(() => {
    if (nextPhoto) new Image().src = nextPhoto;
  }, [nextPhoto]);
  if (!count)
    return item.cover_image ? (
      <img className="case-logo" src={item.cover_image} alt={item.title} />
    ) : null;
  const controls =
    count > 1 ? (
      <div className="slide-controls">
        <button aria-label="Предыдущий макет" onClick={() => move(-1)}>
          <ArrowLeft />
        </button>
        <span aria-live="polite">
          <b>{label(i + 1)}</b> / {label(count)}
        </span>
        <button aria-label="Следующий макет" onClick={() => move(1)}>
          <ArrowRight />
        </button>
      </div>
    ) : null;
  const photo = (
    <img
      width={960}
      height={1280}
      src={pictures[i]}
      draggable={false}
      alt={item.title + " — макет " + (i + 1)}
      onTouchStart={(e) => {
        const p = e.touches[0];
        start.current =
          e.touches.length === 1 ? { x: p.clientX, y: p.clientY } : null;
      }}
      onTouchEnd={(e) => {
        if (!start.current) return;
        const dx = start.current.x - e.changedTouches[0].clientX;
        const dy = start.current.y - e.changedTouches[0].clientY;
        start.current = null;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy))
          move(Math.sign(dx));
      }}
    />
  );
  return (
    <div className="design" role="region" aria-label="Галерея дизайна">
      <button
        className="case-photo"
        aria-label="Развернуть макет"
        onClick={() => dialog.current?.showModal()}
      >
        {photo}
      </button>
      <div className="case-tools">
        {controls}
        <button
          aria-label="На весь экран"
          onClick={() => dialog.current?.showModal()}
        >
          <Maximize2 size={18} />
        </button>
      </div>
      <dialog ref={dialog} aria-label="Галерея на весь экран">
        <div className="viewer">
          <a href={pictures[i]} target="_blank" rel="noopener noreferrer">
            Оригинал ↗
          </a>
          <button aria-label="Закрыть" onClick={() => dialog.current?.close()}>
            <X />
          </button>
          {photo}
          {controls}
        </div>
      </dialog>
    </div>
  );
}
function Details({ item, next }: { item: Project; next: Project }) {
  const url = external(item.project_url);
  const edit = edits[item.slug as keyof typeof edits];
  const description =
    edit?.original === item.description ? edit.edited : item.description;
  const [title, kind] = item.title.split(" | ");
  return (
    <>
      <article className="folio-detail">
        <header>
          <div className="case-category">
            <i />
            {[
              item.working ? "В работе" : "",
              item.subtitle ||
                kind ||
                (item.slug === "maison-dor" ? "Ресторан" : ""),
              ...item.tags.filter((tag) => tag !== kind),
            ]
              .filter(Boolean)
              .join(" / ")}
          </div>
          <h1>{title}</h1>
        </header>
        <Gallery item={item} />
        <div className="case-text">
          <p>{description}</p>
          {url && (
            <a
              className="folio-cta"
              href={url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Посмотреть проект <ArrowUpRight size={19} />
            </a>
          )}
        </div>
      </article>
      {next !== item && (
        <a className="folio-next" href={path(next)}>
          <small>Следующий кейс</small>
          <h2>
            {next.title.split(" | ")[0]} <ArrowRight />
          </h2>
        </a>
      )}
    </>
  );
}
export default function Cases() {
  const [items, setItems] = useState<Project[]>();
  const [error, setError] = useState(false);
  useEffect(() => {
    document.title = "Проекты — Benai Timur";
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    fetch("/api/portfolio", { signal: controller.signal })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const data = await r.json();
        if (!Array.isArray(data)) throw Error();
        setItems(data.sort((a, b) => Number(b.working) - Number(a.working)));
        const project = data.find((p) => p.slug === slug);
        if (project) document.title = project.title + " — Benai Timur";
      })
      .catch(() => setError(true))
      .finally(() => clearTimeout(timeout));
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, []);
  const index = items?.findIndex((p) => p.slug === slug) ?? -1;
  return (
    <main className={slug ? "folio case-page" : "folio folio-wheel"}>
      <nav>
        <a href="/">benai timur</a>
        <a href={slug ? "/cases" : "/#solutions"}>
          <ArrowLeft size={16} />
          {slug ? "Все кейсы" : "На главную"}
        </a>
        <a href="/#support">
          Связаться <ArrowUpRight size={17} />
        </a>
      </nav>
      {error ? (
        <div role="alert">
          Не удалось загрузить проекты.{" "}
          <button onClick={() => location.reload()}>Повторить</button>
        </div>
      ) : !items ? (
        <div className="folio-load" role="status">
          <i /> Загружаю проекты…
        </div>
      ) : !slug ? (
        <Index items={items} />
      ) : index < 0 ? (
        <a href="/cases">Кейс недоступен. Вернуться к проектам ↗</a>
      ) : (
        <Details item={items[index]} next={items[(index + 1) % items.length]} />
      )}
      {slug && (
        <footer>
          <a href="/#support">
            Словим коннект? <ArrowUpRight />
          </a>
          <a href="#">Наверх ↑</a>
        </footer>
      )}
    </main>
  );
}
