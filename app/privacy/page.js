import Link from "next/link";

export const metadata = {
  title: "Privacy | ExamGuard",
  description: "How information submitted through ExamGuard's study-support request form is handled.",
};

export default function PrivacyPage() {
  return (
    <main className="legal-page">
      <header className="site-header">
        <Link className="brand" href="/"><img src="/assets/img/Examguard-logo.webp" alt="" /><span><strong>ExamGuard</strong></span></Link>
        <nav aria-label="Primary navigation"><Link href="/">Home</Link><Link href="/#about">About</Link><Link href="/quote">Contact</Link></nav>
      </header>
      <article>
        <p className="eyebrow">ExamGuard</p>
        <h1>Privacy</h1>
        <p>When you submit a request, the site collects the name, phone number, support type, subject, and any optional deadline, study goals, or attachment you provide. This information is stored to review and respond to your request.</p>
        <p>Do not include sensitive information that is not needed to discuss your study request. The site also links to WhatsApp and uses a third-party chat service; those services have their own privacy practices when you use them.</p>
        <p>For questions about information you have submitted, contact ExamGuard by <a href="https://wa.me/254740303088">WhatsApp</a> or call <a href="tel:+254740303088">+254 740 303 088</a>.</p>
      </article>
    </main>
  );
}