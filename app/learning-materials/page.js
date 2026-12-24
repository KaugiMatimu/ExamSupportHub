import Link from "next/link";
import LearningLibrary from "./LearningLibrary";

export const metadata = {
  title: "Learning Materials | ExamGuard",
  description:
    "Choose a subject and review practical flashcards for anatomy, nursing exams, and study skills.",
};

export default function LearningMaterialsPage() {
  return (
    <main>
      <header className="site-header">
        <Link className="brand" href="/">
          <img src="/assets/img/Examguard-logo.webp" alt="" />
          <span>
            <strong>ExamGuard</strong>
            <small>Study library</small>
          </span>
        </Link>
        <nav aria-label="Primary navigation">
          <Link href="/">Home</Link>
          <Link href="/#how-it-works">How It Works</Link>
          <Link href="/#services">Services</Link>
          <Link href="/past-work">Past Work</Link>
          <Link href="/quote">Contact</Link>
          <Link href="/#about">About</Link>
          <Link href="/blog">Resources</Link>
          <Link href="/learning-materials" aria-current="page">Learning Materials</Link>
        </nav>
        <Link className="button button-primary" href="/quote">Get a quote</Link>
      </header>
      <LearningLibrary />
    </main>
  );
}
