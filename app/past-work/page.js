import Link from "next/link";
import PastWorkGallery from "./PastWorkGallery";
import styles from "./past-work.module.css";

export const metadata = {
  title: "Past Work | ExamGuard",
  description: "Browse ExamGuard subject-specific past work and student exam results.",
};

export default function PastWorkPage() {
  return (
    <main>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="ExamGuard home">
          <img src="/assets/img/Examguard-logo.webp" alt="" />
          <span><strong>ExamGuard</strong><small>Past work portfolio</small></span>
        </Link>
        <nav aria-label="Primary navigation">
          <Link href="/">Home</Link>
          <Link href="/#how-it-works">How It Works</Link>
          <Link href="/#services">Services</Link>
          <Link href="/past-work" aria-current="page">Past Work</Link>
          <Link href="/quote">Contact</Link>
          <Link href="/#about">About</Link>
          <Link href="/blog">Resources</Link>
          <Link href="/learning-materials">Learning Materials</Link>
        </nav>
        <Link className="button button-primary" href="/quote">Get a quote</Link>
      </header>

      <section className={styles.hero} aria-labelledby="past-work-title">
        <div>
          <p className="eyebrow">Student work portfolio</p>
          <h1 id="past-work-title">Past work, organized by subject.</h1>
        </div>
        <p>
          Explore real examples from our academic support categories. Use the
          controls in each gallery to review every available result.
        </p>
      </section>

      <PastWorkGallery />

      <footer className="site-footer">
        <Link className="brand footer-brand" href="/">
          <img src="/assets/img/Examguard-logo.webp" alt="" />
          <span><strong>ExamGuard</strong></span>
        </Link>
        <p>Practical study guidance for online classes, coursework, exams, and certification preparation.</p>
        <Link className="button button-light" href="/quote">Start a request</Link>
      </footer>
    </main>
  );
}
