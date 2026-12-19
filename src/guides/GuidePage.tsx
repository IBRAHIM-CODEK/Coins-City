import { Fragment, type ReactNode } from 'react';
import { GUIDES, type Guide } from './content';
import { GUIDE_LINKS } from './list';

/** Turns **bold** in guide text into <b>. */
export function rich(text: string): ReactNode {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : <Fragment key={i}>{part}</Fragment>));
}

/** Guide text without the ** markers, for structured data. */
export const plain = (text: string) => text.replace(/\*\*(.+?)\*\*/g, '$1');

function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="top">
        <div className="wrap">
          <a className="brand" href="/"><span className="logo">Coins City</span><small>Subway Surfers City save editor</small></a>
          <a className="btn quiet" href="/">Open the editor</a>
        </div>
      </header>
      <main className="wrap">{children}</main>
      <footer className="foot">
        <div className="wrap">
          <p>Coins City is a free fan-made tool. It isn't affiliated with or endorsed by SYBO. Subway Surfers is a trademark of SYBO Games.</p>
        </div>
      </footer>
    </>
  );
}

function OtherGuides({ except }: { except?: string }) {
  return (
    <nav className="more-guides" aria-labelledby="more-guides">
      <h2 id="more-guides">More guides</h2>
      <ul>
        {GUIDE_LINKS.filter((g) => g.slug !== except).map((g) => (
          <li key={g.slug}><a href={`/${g.slug}`}>{g.link}</a></li>
        ))}
      </ul>
    </nav>
  );
}

export function GuidePage({ guide }: { guide: Guide }) {
  return (
    <Shell>
      <article className="guide">
        <nav className="crumbs" aria-label="Breadcrumb">
          <a href="/">Coins City</a><span aria-hidden="true"> › </span><span aria-current="page">{GUIDE_LINKS.find((l) => l.slug === guide.slug)?.link ?? guide.h1}</span>
        </nav>
        <h1>{guide.h1}</h1>
        <p className="lede">{rich(guide.lede)}</p>
        <p><a className="dbtn go" href="/">Open the editor</a></p>

        {guide.steps && (
          <section aria-labelledby="steps-title">
            <h2 id="steps-title">{guide.steps.h2}</h2>
            <ol className="steps">
              {guide.steps.items.map((s) => (
                <li key={s.name}><h3>{s.name}</h3><p>{rich(s.text)}</p></li>
              ))}
            </ol>
          </section>
        )}

        {guide.sections.map((s) => (
          <section key={s.h2}>
            <h2>{s.h2}</h2>
            {s.paras.map((p, i) => <p key={i}>{rich(p)}</p>)}
          </section>
        ))}

        <div className="cta">
          <p><b>Ready?</b> Open your profile file in Coins City. It's free, and nothing is uploaded.</p>
          <a className="dbtn go" href="/">Open the editor</a>
        </div>
      </article>
      <OtherGuides except={guide.slug} />
    </Shell>
  );
}

export function NotFoundPage() {
  return (
    <Shell>
      <article className="guide">
        <h1>This page doesn't exist</h1>
        <p className="lede">The link may be old or mistyped. The save editor and the guides are still here.</p>
        <p><a className="dbtn go" href="/">Open the editor</a></p>
      </article>
      <OtherGuides />
    </Shell>
  );
}

export { GUIDES };
