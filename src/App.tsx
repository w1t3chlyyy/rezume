/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';

import Skills from './Skills.jsx';
import Contact from './Contact.jsx';
import './portfolio.css';

const archiveCards = [
  {
    title: 'APEX CORE · AI',
    date: '04.08.26',
    href: 'https://apex-core.site',
    imageSrc: '/apex.png',
  },
  {
    title: 'VERDE · CRYPTOWALLET',
    date: '05.03.26',
    href: 'https://t.me/VerdeWalletBot/app',
    imageSrc: '/verde.png',
  },
  {
    title: 'PICTOR · AI',
    date: '05.07.26',
    href: 'https://pictorai-zeta.vercel.app/',
    imageSrc: '/pictor.png',
  },
  {
    title: 'AURA · SOUND',
    date: '06.11.25',
    href: 'https://aura-sound-smoky.vercel.app/',
    imageSrc: '/aura.png',
  },
];

export default function App() {
  const navRef = useRef<HTMLElement>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  // Мобильное меню: закрытие по Escape, тапу мимо меню и при смене ширины экрана
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const closeMenu = () => setIsMobileMenuOpen(false);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMenu();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        closeMenu();
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 768) closeMenu();
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);
    };
  }, [isMobileMenuOpen]);

  if (window.location.pathname === '/blender') {
    return <BlenderRedirect />;
  }

  return (
    <>
      <section
        id="top"
        className="hero relative h-screen w-full overflow-hidden bg-black select-none"
      >
        <video
          className="absolute inset-0 w-full h-full object-cover"
          autoPlay
          loop
          muted
          playsInline
          disablePictureInPicture
          preload="auto"
          aria-hidden="true"
          src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260418_063509_7d167302-4fd4-480b-8260-18ab572333d4.mp4"
        />

        <nav
          ref={navRef}
          aria-label="Основная навигация"
          className="site-nav absolute z-20 px-6 md:px-10 pt-6 top-0 left-0 right-0 flex items-center justify-between gap-4"
        >
          <a
            href="#top"
            className="px-6 py-3 text-white text-sm font-medium tracking-tight no-underline"
          >
            benai timur
          </a>

          <div className="hidden md:flex items-center gap-1">
            <a
              href="#platform"
              className="text-neutral-300 hover:text-white transition-colors text-sm px-5 py-2 rounded-full"
            >
              Скиллы
            </a>
            <a
              href="#solutions"
              className="text-neutral-300 hover:text-white transition-colors text-sm px-5 py-2 rounded-full"
            >
              Кейсы
            </a>
            <a
              href="#experience"
              className="text-neutral-300 hover:text-white transition-colors text-sm px-5 py-2 rounded-full"
            >
              Опыт
            </a>
            <a
              href="#support"
              className="text-neutral-300 hover:text-white transition-colors text-sm px-5 py-2 rounded-full"
            >
              Коннект
            </a>
          </div>

          <button
            type="button"
            className={`mobile-menu-toggle md:hidden${isMobileMenuOpen ? ' is-open' : ''}`}
            aria-label={isMobileMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsMobileMenuOpen((open) => !open)}
          >
            <span />
            <span />
          </button>

          <a
            href="#support"
            className="nav-contact bg-white text-black text-sm font-normal rounded-full px-6 py-3 hover:bg-neutral-200 transition-colors cursor-pointer"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Связаться
          </a>

          {isMobileMenuOpen && (
            <div id="mobile-navigation" className="mobile-navigation md:hidden">
              <a href="#platform" onClick={() => setIsMobileMenuOpen(false)}>Скиллы</a>
              <a href="#solutions" onClick={() => setIsMobileMenuOpen(false)}>Кейсы</a>
              <a href="#experience" onClick={() => setIsMobileMenuOpen(false)}>Опыт</a>
              <a href="#support" onClick={() => setIsMobileMenuOpen(false)}>Коннект</a>
            </div>
          )}
        </nav>

        {/* Один настоящий заголовок для SEO и скринридеров;
            три крупных слова ниже — визуальные. */}
        <h1 className="sr-only">рай для глаз</h1>

        <div className="hero-stage relative h-full w-full">
          <div className="hero-copy absolute left-4 md:left-10 top-[18%]">
            <div
              className="hero-title hero-word hero-word-1 text-white font-medium text-[14vw] md:text-[13vw]"
              aria-hidden="true"
            >
              рай
            </div>
            <p className="hero-description absolute right-4 top-[9vh] md:top-[25vh] max-w-[240px] text-[15px] leading-snug text-white/90">
              дизайн + 3d + разработка. один человек вместо 3 специалистов
            </p>
          </div>

          <div
            className="hero-title hero-word hero-word-2 absolute text-white font-medium text-[14vw] md:text-[13vw] right-4 md:right-10 top-[38%]"
            aria-hidden="true"
          >
            для
          </div>

          <div
            className="hero-title hero-word hero-word-3 absolute text-white font-medium text-[14vw] md:text-[13vw] left-[18%] md:left-[28%] top-[58%]"
            aria-hidden="true"
          >
            глаз
          </div>

          <div className="hero-stat hero-stat-year absolute right-6 md:right-24 top-[14%]">
            <span className="stat-value text-4xl md:text-5xl font-medium tracking-tight text-white">
              2023
            </span>
            <p className="text-xs md:text-sm text-white/70 mt-1 text-right">
              год старта
            </p>
          </div>

          <div className="hero-fade pointer-events-none absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-b from-transparent to-black" />

          <div className="hero-stat hero-stat-a absolute left-6 md:left-20 bottom-20 md:bottom-24">
            <span className="stat-value text-4xl md:text-5xl font-medium tracking-tight text-white">
              +9
            </span>
            <p className="text-xs md:text-sm text-white/70 mt-1">
              инструментов
            </p>
          </div>

          <div className="hero-stat hero-stat-b absolute right-6 md:right-20 bottom-16 md:bottom-20">
            <span className="stat-value text-4xl md:text-5xl font-medium tracking-tight text-white">
              +30
            </span>
            <p className="text-xs md:text-sm text-white/70 mt-1 text-right">
              проектов
            </p>
          </div>
        </div>
      </section>


      <div className="portfolio">
        <Skills />
        <section id="solutions" className="videos-section">
          <h2>Дело моих рук</h2>
          <div className="track">
            {archiveCards.map(v => <article className="video-card" key={v.href}>
              <a href={v.href} target="_blank" rel="noreferrer">
                <span className="thumbnail"><img loading="lazy" src={v.imageSrc} alt="" /></span>
                <p>{v.title} <span>↗</span></p>
                <small>{v.date}</small>
              </a>
            </article>)}
          </div>
          <div className="actions">
            <a href="https://t.me/HustlifyCasesBot" target="_blank" rel="noreferrer">Все кейсы ↗</a>
            <a href="/blender">3D-портфолио ↗</a>
          </div>
        </section>
        <section id="experience" className="socials">
          <div className="section-title"><h2>Опыт</h2><p>С 2023 года по настоящее время</p></div>
          <article className="social-card">
            <div className="card-header"><h3>Фриланс</h3><span>01</span></div>
            <p>Проектирую веб-интерфейсы, собираю лендинги, создаю логотипы и графику для соцсетей.</p>
          </article>
          <article className="social-card">
            <div className="card-header"><h3>Личные проекты</h3><span>02</span></div>
            <p>Разрабатываю приложения и ботов, моделирую объекты для игр и создаю 3D-анимации.</p>
          </article>
          <img src="/experience-tools.png" loading="lazy" alt="Claude, Bolt, Spline, Figma, Blender, Lightroom, GitHub, Vercel и VS Code" />
        </section>
        <Contact />
      </div>
    </>
  );
}

// 3D-портфолио — отдельная статическая страница public/blender.html.
// На Vercel /blender открывается через rewrite, а в dev-сервере и превью AI Studio
// rewrite нет — поэтому React перекидывает на сам файл, и вместо плоской заглушки
// всегда открывается настоящая 3D-сфера.
function BlenderRedirect() {
  useEffect(() => {
    window.location.replace('/blender.html');
  }, []);

  return <main className="blender-page" aria-label="Загрузка 3D портфолио" />;
}
