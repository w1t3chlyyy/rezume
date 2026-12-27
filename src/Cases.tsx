import { useState, useEffect } from "react";
import { ArrowUpRight, ArrowLeft, ArrowRight, Search, X } from "lucide-react";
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
function Cover({
  item,
  priority = false,
}: {
  item: Project;
  priority?: boolean;
}) {
  const [broken, setBroken] = useState(false);
  const src = item.cover_image || item.images[0];
  return (
    <div className="folio-cover">
      {src && !broken ? (
        <img
          src={src}
          alt=""
          loading={priority ? "eager" : "lazy"}
          onError={() => setBroken(true)}
        />
      ) : (
        <strong>{item.title}</strong>
      )}
      <span>
        <ArrowUpRight />
      </span>
    </div>
  );
}
function Cards({ items }: { items: Project[] }) {
  return (
    <div className="folio-grid">
      {items.map((p, i) => (
        <a key={p.slug} href={path(p)}>
          <Cover item={p} priority={i < 2} />
          <div className="folio-caption">
            <h3>{p.title}</h3>
            <p>{p.subtitle || p.tags.join(" · ")}</p>
          </div>
        </a>
      ))}
    </div>
  );
}
function Index({ items }: { items: Project[] }) {
  const [query, setQuery] = useState("");
  const current = items.filter((p) => p.working);
  const done = items.filter((p) => !p.working);
  const results = done.filter((p) =>
    [p.title, p.subtitle, ...p.tags]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <header className="folio-title">
        <h1>
          проекты<span>.</span>
        </h1>
        <sup>({label(items.length)})</sup>
      </header>
      {current.length > 0 && (
        <section className="folio-current">
          <h2>
            <i />В работе <small>{label(current.length)}</small>
          </h2>
          <Cards items={current} />
        </section>
      )}
      <section>
        <div className="folio-toolbar">
          <h2>
            Все кейсы <small>{label(results.length)}</small>
          </h2>
          <label>
            <Search size={18} />
            <input
              aria-label="Поиск по кейсам"
              placeholder="Найти кейс"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button aria-label="Сбросить поиск" onClick={() => setQuery("")}>
                <X size={18} />
              </button>
            )}
          </label>
        </div>
        {results.length ? (
          <Cards items={results} />
        ) : (
          <p role="status">
            {query
              ? "По этому запросу кейсов нет."
              : "Пока нет завершённых кейсов."}
          </p>
        )}
      </section>
    </>
  );
}
function Details({ item, next }: { item: Project; next: Project }) {
  const url = external(item.project_url);
  const pictures = Array.from(
    new Set([item.cover_image, ...item.images].filter(Boolean)),
  );
  return (
    <article className="folio-detail">
      <div className="folio-status">
        {item.working && (
          <>
            <i />В работе ·{" "}
          </>
        )}
        {[item.subtitle, ...item.tags].filter(Boolean).join(" / ")}
      </div>
      <h1>{item.title}</h1>
      <div className="folio-about">
        <p>{item.description.replaceAll("✅", "✦")}</p>
        {url && (
          <a
            className="folio-cta"
            href={url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Открыть проект <ArrowUpRight size={18} />
          </a>
        )}
      </div>
      {pictures.map((src, i) => (
        <a
          className="folio-shot"
          key={src}
          href={external(src!)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <img
            loading={i ? "lazy" : "eager"}
            src={src!}
            alt={item.title + " — " + (i + 1)}
          />
        </a>
      ))}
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
        setItems(data);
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
    <main className="folio">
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
      <footer>
        <a href="/#support">
          Словим коннект? <ArrowUpRight />
        </a>
        <a href="#">Наверх ↑</a>
      </footer>
    </main>
  );
}
