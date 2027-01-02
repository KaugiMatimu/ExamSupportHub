import Link from "next/link";
import PastWorkGallery from "./PastWorkGallery";
import SiteHeader from "../components/SiteHeader";
import styles from "./past-work.module.css";

export const metadata = {
  title: "Past Work | ExamGuard",
  description: "Browse ExamGuard subject-specific past work and student exam results.",
};

export default function PastWorkPage() {
  return (
    <main>
      <SiteHeader subtitle="Past work portfolio" />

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
