import Link from "next/link";
import ReviewsSection from "./components/ReviewsSection";
import heroStyles from "./hero.module.css";
import styles from "./services.module.css";

export const metadata = {
  alternates: { canonical: "/" },
};

const services = [
  ["Bypass Proctor Exam", "At ExamGuard, we have software to bypass proctoring software. We provide reliable and professional help for online classes, proctored exams, and quizzes. Our team of experts ensures secure handling, high scores, and complete confidentiality so you can achieve academic success without much hassle.", "/assets/img/gallery/online-classes.jpg", [
    "Meazure Learning (ProctorU)",
    "Honorlock",
    "Proctorio",
    "ExamSoft",
    "Respondus LockDown Browser & Monitor",
    "Other supported proctoring systems",
  ]],
  ["Guaranteed HESI & TEAS Exam Help: Pass on Your First Try", "Looking to pass your HESI or TEAS exam without the stress? Our team of experienced professionals can bypass online exam proctors and take your HESI or TEAS exams on your behalf. Get the exact scores you need to secure your nursing school admission or graduate with ease. We offer reliable, confidential, and expert exam-taking services designed to help you succeed the first time.", "/assets/img/gallery/exam-study.jpg"],
  ["Exam & Quiz Mastery", "Ace Your Online Exams, Midterms, Finals & Weekly Quizzes. Don't let test anxiety ruin your grades. We have a team of experienced professionals ready to take your online exams and weekly quizzes for you while you relax. Get expert, reliable online exam help for your midterms, finals, and weekly quizzes to ensure you achieve high scores every time.", "/assets/img/gallery/assignment-work.jpg"],
  ["Ace Your DFC Concept Maps & Nursing Capstone Projects", "Don't let complex coursework and tight deadlines ruin your grades. We have a team of experienced nursing professionals ready to complete your DFC concept maps and Nursing Capstone projects for you while you relax. Get expert, reliable nursing assignment help for your clinical case studies, research papers, and capstone deliverables to ensure you achieve high scores every time.", "/assets/img/gallery/study-planning.jpg"],
  ["Ace Your Human Anatomy and Physiology Exams & Labs", "Don't let complex terminology and heavy memorization ruin your grades. We have a team of experienced professionals ready to take your Human Anatomy and Physiology exams, lab quizzes, and coursework for you while you relax. Get expert, reliable A&P help for your midterms, finals, and weekly assignments to ensure you achieve high scores every time.", "/assets/img/gallery/coursework.jpg"],
  ["Ace Your Computer Science, IT, Cybersecurity & Math Exams", "Don't let complex algorithms, coding projects, and tough equations ruin your grades. We have a team of experienced professionals ready to take your Computer Science, IT, Cybersecurity, and Math exams, labs, and coursework for you while you relax. Get expert, reliable academic help for your midterms, finals, coding assignments, and weekly quizzes to ensure you achieve high scores every time.", "/assets/img/gallery/online-exam-prep.jpg"],
];

const reviews = [
  "I was completely overwhelmed balancing full-time work and my online classes. Their team stepped in, handled my assignments ahead of schedule, and kept me updated the whole way. Easily the best decision I made this semester.",
  "I was nervous about my upcoming proctored exam, especially with the strict timing and setup. They were responsive, calm, and helped me feel completely prepared. I walked away with one of my highest grades yet.",
  "What sets them apart is their communication. No matter the time of day, someone was available to answer my questions and give me progress updates. Professional, discreet, and genuinely reliable.",
  "I initially reached out for help with a single tough assignment, and ended up trusting them with the rest of my coursework for the term. Every submission was thorough, on time, and met every rubric requirement.",
  "You can tell they actually know the material. My final project and exam scores improved significantly after I started working with them. Worth every penny for the peace of mind alone.",
  "Fast, dependable, and stress-free. They helped me get through my hardest classes without sacrificing my GPA or my sanity. Highly recommend!",
];

export default function HomePage() {
  return (
    <main className="homepage">
      <header className="site-header">
        <Link className="brand" href="/"><img src="/assets/img/Examguard-logo.webp" alt="" /><span><strong>ExamGuard</strong><small>Your Exams. Our Support. Your Confidence.</small></span></Link>
        <nav aria-label="Primary navigation">
          <Link href="/">Home</Link>
          <Link href="#how-it-works">How It Works</Link>
          <Link href="#services">Services</Link>
          <Link href="/past-work">Past Work</Link>
          <Link href="/quote">Contact</Link>
          <Link href="#about">About</Link>
          <Link href="/blog">Resources</Link>
          <Link href="/learning-materials">Learning Materials</Link>
        </nav>
        <Link className="button button-primary" href="/quote">Get a quote</Link>
      </header>

      <section className={`hero ${heroStyles.layout}`}>
        <div className={`hero-copy ${heroStyles.copy}`}>
          <p className="eyebrow">Your Exams. Our Support. Your Confidence.</p>
          <h1>Ace Your Coursework & Exams Stress-Free with ExamGuard</h1>
          <p className="hero-lede">Need support with your proctored exams, classes, or assignments? Our dedicated experts are here to help you achieve top results.</p>
          <div className={`hero-actions ${heroStyles.actions}`}>
            <Link className="button button-primary" href="/quote" aria-label="Tell us what you're studying and request a quote">Get Started</Link>
            <Link className="button button-outline" href="#services" aria-label="Explore ExamGuard study support services">Explore support <span aria-hidden="true">&rarr;</span></Link>
          </div>
          <dl className="proof"><div><dt>7</dt><dd>Core study areas</dd></div><div><dt>1:1</dt><dd>Personal support</dd></div><div><dt>Fast</dt><dd>Response process</dd></div></dl>
        </div>
        <div className={`hero-media ${heroStyles.media}`}><img src="/assets/img/gallery/hero.png" alt="Graduate holding books" /></div>
      </section>

      <section className="how-section" id="how-it-works" aria-labelledby="how-it-works-title">
        <div className="how-heading">
          <p className="eyebrow">How it works</p>
          {/* <h2 id="how-it-works-title">Get Started</h2> */}
        </div>
        <div className="how-grid">
          <article><span>01</span><h3>Chat Us</h3><p>Chat with our experts to discuss your needs and get personalized support.</p></article>
          <article><span>02</span><h3>Which Help You Need</h3><p>Tell us the course, exam, deadline, and kind of support you need.</p></article>
          <article><span>03</span><h3>Proctor Bypass Test</h3><p>Do a proctor bypass test to ensure you're ready for your exam.</p></article>
          <article><span>04</span><h3>Get it Done</h3><p>Get your Exam, Class, or Assignment completed by our experts as you relax</p></article>
        </div>
      </section>

      <section className="service-section" id="services">
        <div className={styles.heading}><p className="eyebrow">What we support</p><h2>Six ways we support your studies.</h2></div>
        <div className={styles.grid}>
          {services.map(([title, copy, image, checklist], index) => (
            <article className={styles.card} key={title}>
              <span className={styles.number} aria-hidden="true">0{index + 1}</span>
              <img className={styles.image} src={image} alt="" />
              <div className={styles.content}>
                <h3>{title}</h3>
                <p>{copy}</p>
                {checklist && (
                  <>
                    <p className={styles.checklistLabel}>Supported exam platforms to prepare for:</p>
                    <ul className={styles.checklist}>
                      {checklist.map((item) => (
                        <li key={item}><i className="fas fa-check" aria-hidden="true"></i><span>{item}</span></li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
              <Link className={styles.link} href="/quote" aria-label={`Request ${title}`}>Request support &rarr;</Link>
            </article>
          ))}
        </div>
      </section>

      <ReviewsSection initialReviews={reviews} />

      <section className="about-section" id="about" aria-labelledby="about-title">
        <div>
          <p className="eyebrow">About ExamGuard</p>
          <h2 id="about-title">Ace Your Coursework & Exams Stress-Free with ExamGuard</h2>
        </div>
        <p>ExamGuard helps you ace your schoolwork without the hassle, allowing you to achieve academic success from the comfort of your home. No matter what type of exam you are taking or which subject you are studying, get the reliable academic support you need to score high with ease.</p>
      </section>

      <footer className="site-footer"><Link className="brand footer-brand" href="/"><img src="/assets/img/Examguard-logo.webp" alt="" /><span><strong>ExamGuard</strong></span></Link><p>Practical study guidance for online classes, coursework, exams, and certification.</p><Link className="button button-light" href="/quote">Start a request</Link><nav aria-label="Contact and legal"><a href="tel:+254740303088">Call +254 740 303 088</a><Link href="#about">About</Link><Link href="/quote">Contact</Link><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link></nav></footer>
    </main>
  );
}
