import Link from "next/link";
import { CallDemo } from "@/components/call-demo";
import { WaitlistForm } from "@/components/waitlist-form";

const today = [
  "Agents dial one number at a time",
  "Many calls go unanswered",
  "Follow-ups get forgotten",
  "Good leads wait too long",
];

const withVocallyx = [
  "AI does the dialing",
  "AI makes the follow-up calls",
  "Leads are sorted for you",
  "Agents talk to people who care",
];

const questions = [
  {
    question: "Is the product ready?",
    answer:
      "Not yet. It is being built, and the waitlist gets early access first.",
  },
  {
    question: "Can I call anyone with it?",
    answer:
      "No. Calling rules apply. In the US, calls using an AI voice need the person's prior consent. Check the rules for every country you call.",
  },
  {
    question: "What does joining cost?",
    answer: "Joining the waitlist is free and needs no card.",
  },
];

function ComparisonCard({
  title,
  items,
  variant,
}: {
  title: string;
  items: string[];
  variant: "today" | "vocallyx";
}) {
  return (
    <article className={`comparison-card ${variant}`}>
      <h3>{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </article>
  );
}

export default function Home() {
  return (
    <main>
      <section className="hero">
        <div className="page-width">
          <header className="site-header">
            <Link className="wordmark" href="/" aria-label="Vocallyx home">
              Vocallyx
            </Link>
          </header>
          <div className="hero-grid">
            <div className="hero-copy">
              <h1>AI makes the calls. You close the deals.</h1>
              <p className="hero-description">
                Vocallyx calls your leads for you. It tells your team who wants
                to talk.
              </p>
              <WaitlistForm source="hero" />
              <p className="hero-note">
                Free to join. No card. Early users get in first.
              </p>
            </div>
            <CallDemo />
          </div>
        </div>
      </section>

      <div className="page-width content">
        <section className="comparison-section" aria-labelledby="comparison-title">
          <h2 id="comparison-title">Your team&apos;s day, before and after</h2>
          <div className="comparison-grid">
            <ComparisonCard title="Today" items={today} variant="today" />
            <ComparisonCard
              title="With Vocallyx"
              items={withVocallyx}
              variant="vocallyx"
            />
          </div>
        </section>

        <section className="faq-section" aria-labelledby="faq-title">
          <h2 id="faq-title">Questions you may have</h2>
          <div className="faq-list">
            {questions.map(({ question, answer }) => (
              <details className="faq-item" key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="final-cta" aria-labelledby="cta-title">
          <h2 id="cta-title">Be one of the first to try it</h2>
          <WaitlistForm source="footer" />
        </section>

        <footer className="site-footer">
          <span>Vocallyx, vocallyx.app</span>
          <Link href="/privacy">Privacy</Link>
        </footer>
      </div>
    </main>
  );
}
