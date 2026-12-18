import { FAQ } from '../content/faq';

export function FaqSection() {
  return (
    <section className="faq" aria-labelledby="faq-title">
      <h2 id="faq-title">Questions</h2>
      {FAQ.map((f) => (
        <details className="help" key={f.q}>
          <summary><h3>{f.q}</h3></summary>
          <div className="body"><p>{f.a}</p></div>
        </details>
      ))}
    </section>
  );
}
