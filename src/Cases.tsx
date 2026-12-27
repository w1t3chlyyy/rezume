import { WorksWheel } from "./components/ui/works-wheel";
import edits from "./caseCopy.json";
import { useState, useEffect, useRef } from "react";
import { ArrowUpRight, ArrowLeft, ArrowRight, X } from "lucide-react";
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
  const start = useRef(0);
  const [i, set] = useState(0);
  if (!pictures.length) return null;
  const move = (by: number) =>
    set((n) => (n + by + pictures.length) % pictures.length);
  return (
    <section className="design">
      <h2>
        Дизайн <small>{label(pictures.length)}</small>
      </h2>
      <div className="shots">
        {pictures.map((src, n) => (
          <button
            key={src}
            onClick={() => {
              set(n);
              dialog.current?.showModal();
            }}
          >
            <img
              src={src}
              alt={item.title + " — макет " + (n + 1)}
              loading={n < 2 ? "eager" : "lazy"}
            />
            <span>
              <ArrowUpRight />
            </span>
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        aria-label="Галерея дизайна"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
      >
        <div className="viewer">
          <a href={pictures[i]} target="_blank" rel="noopener noreferrer">
            Оригинал ↗
          </a>
          <button aria-label="Закрыть" onClick={() => dialog.current?.close()}>
            <X />
          </button>
          <img
            src={pictures[i]}
            alt={item.title + " — макет " + (i + 1)}
            onTouchStart={(e) => (start.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              const dx = start.current - e.changedTouches[0].clientX;
              if (Math.abs(dx) > 50) move(Math.sign(dx));
            }}
          />
          <div>
            {pictures.length > 1 && (
              <button aria-label="Предыдущий макет" onClick={() => move(-1)}>
                <ArrowLeft />
              </button>
            )}
            <span aria-live="polite">
              {i + 1} / {pictures.length}
            </span>
            {pictures.length > 1 && (
              <button aria-label="Следующий макет" onClick={() => move(1)}>
                <ArrowRight />
              </button>
            )}
          </div>
        </div>
      </dialog>
    </section>
  );
}
function Details({ item, next }: { item: Project; next: Project }) {
  const url = external(item.project_url);
  // Let later Telegram edits take precedence over the original imported copy.
  const edit = edits[item.slug as keyof typeof edits];
  const description =
    edit?.original === item.description ? edit.edited : item.description;
  return (
    <article className="folio-detail">
      <div className="folio-status">
        {[item.working ? "В работе" : "", item.subtitle, ...item.tags]
          .filter(Boolean)
          .join(" / ")}
      </div>
      <h1>{item.title}</h1>
      <div className="folio-about">
        <p>{description}</p>
        {url && (
          <a
            className="folio-cta"
            href={url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Посмотреть проект <ArrowUpRight size={18} />
          </a>
        )}
      </div>
      <Gallery item={item} />
      {next !== item && (
        <a className="folio-next" href={path(next)}>
          <small>Следующий проект</small>
          <h2>
            {next.title} <ArrowRight />
          </h2>
        </a>
      )}
    </article>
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
    <main className={slug ? "folio" : "folio folio-wheel"}>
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
