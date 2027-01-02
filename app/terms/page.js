import Link from "next/link";

export const metadata = {
  title: "Terms | ExamGuard",
  description: "Terms for using the ExamGuard website and study-support request form.",
};

export default function TermsPage() {
  return (
    <main className="legal-page">
      <header className="site-header">
        <Link className="brand" href="/"><img src="/assets/img/Examguard-logo.webp" alt="" /><span><strong>ExamGuard</strong></span></Link>
        <nav aria-label="Primary navigation"><Link href="/">Home</Link><Link href="/#about">About</Link><Link href="/quote">Contact</Link></nav>
      </header>
      <article>
        <p className="eyebrow">ExamGuard</p>
        <h1>Terms</h1>
        <p>By using this website or submitting a request, you agree to provide accurate information and to share only files you are authorized to provide.</p>
        <p>Website content is provided for general study-support information. Specific scope, timing, and any applicable fees should be confirmed directly with ExamGuard before work begins. No particular academic result is promised.</p>
        <p>Do not use the website to submit unlawful material or information belonging to another person without permission. For questions about these terms, contact ExamGuard by <a href="https://wa.me/254740303088">WhatsApp</a> or call <a href="tel:+254740303088">+254 740 303 088</a>.</p>
      </article>
    </main>
  );
}