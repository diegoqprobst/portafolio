import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "../../case-study.css";
import { notes, PATHS, SITE, type Lang } from "./content";

export function noteMetadata(lang: Lang): Metadata {
  const n = notes[lang];
  return {
    title: n.metaTitle,
    description: n.metaDescription,
    alternates: {
      canonical: `${SITE}${PATHS[lang]}`,
      languages: { en: `${SITE}${PATHS.en}`, es: `${SITE}${PATHS.es}` },
    },
    openGraph: {
      title: n.title,
      description: n.metaDescription,
      type: "article",
      url: `${SITE}${PATHS[lang]}`,
      publishedTime: "2026-12-07",
      authors: ["Diego Quinde"],
    },
  };
}

function Bullets({ items, ordered }: { items: ReactNode[]; ordered?: boolean }) {
  const Tag = ordered ? "ol" : "ul";
  return (
    <Tag className="rv-bullets">
      {items.map((it, i) => (
        <li key={i}>{it}</li>
      ))}
    </Tag>
  );
}

export function NoteView({ lang }: { lang: Lang }) {
  const n = notes[lang];
  return (
    <div className="rv rv-note" lang={lang}>
      <nav className="rv-nav">
        <div className="rv-wrap rv-nav-in">
          <Link href="/" className="rv-mark">
            Diego Quinde
          </Link>
          <Link href={n.otherLang.href} className="rv-back" hrefLang={lang === "en" ? "es" : "en"}>
            {n.otherLang.label}
          </Link>
        </div>
      </nav>

      <header className="rv-wrap rv-hero">
        <p className="rv-eyebrow">{n.eyebrow}</p>
        <h1>{n.title}</h1>
        <p className="rv-lede">{n.lede}</p>
        <p className="rv-draft">{n.draft}</p>
      </header>

      <main className="rv-wrap rv-body">
        <section className="rv-section">
          <h2>{n.reviewed.h}</h2>
          <Bullets items={n.reviewed.items} />
          <p className="rv-after">{n.reviewed.after}</p>
        </section>

        <section className="rv-section">
          <h2>{n.how.h}</h2>
          <div className="rv-table-wrap">
            <table className="rv-table">
              <thead>
                <tr>
                  {n.how.cols.map((c) => (
                    <th scope="col" key={c}>
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {n.how.rows.map((r) => (
                  <tr key={r[0]}>
                    <th scope="row">{r[0]}</th>
                    <td>{r[1]}</td>
                    <td>{r[2]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="rv-after">{n.how.after}</p>
        </section>

        <section className="rv-section">
          <h2>{n.evidence.h}</h2>
          <Bullets items={n.evidence.items} />
        </section>

        <section className="rv-section">
          <h2>{n.why.h}</h2>
          <Bullets items={n.why.items} />
        </section>

        <section className="rv-section">
          <h2>{n.notClaimed.h}</h2>
          <Bullets items={n.notClaimed.items} />
        </section>

        <section className="rv-section">
          <h2>{n.proposal.h}</h2>
          <Bullets items={n.proposal.items} ordered />
          <p className="rv-after">{n.proposal.after}</p>
        </section>

        <section className="rv-section">
          <h2>{n.syntax.h}</h2>
          <p className="rv-prose">{n.syntax.intro}</p>
          {n.syntax.steps.map((s) => (
            <div className="rv-step" key={s.label}>
              <p className="rv-prose">{s.label}</p>
              {/* tabIndex: el bloque hace scroll horizontal en móvil y debe ser alcanzable con teclado */}
              <pre className="rv-code" tabIndex={0} lang="en">
                <code>{s.code}</code>
              </pre>
            </div>
          ))}
          <p className="rv-prose rv-step">{n.syntax.xlsform}</p>
          <h3 className="rv-sub">{n.syntax.openH}</h3>
          <Bullets items={n.syntax.open} />
        </section>

        <section className="rv-section">
          <h2>{n.contact.h}</h2>
          <p className="rv-prose">{n.contact.body}</p>
        </section>
      </main>

      <footer className="rv-wrap rv-foot">
        <Link href="/">diegoquinde.com</Link>
        <Link href={n.otherLang.href} hrefLang={lang === "en" ? "es" : "en"}>
          {n.otherLang.label}
        </Link>
      </footer>
    </div>
  );
}
