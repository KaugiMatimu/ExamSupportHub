"use client";

import Link from "next/link";
import { useState } from "react";

export default function QuotePage() {
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  async function submitOrder(event) {
    event.preventDefault();
    setStatus("loading");
    setError("");
    const form = event.currentTarget;
    try {
      const response = await fetch("/api/orders", { method: "POST", body: new FormData(form) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to submit the request.");
      setStatus("success");
      form.reset();
    } catch (caught) {
      setError(caught.message);
      setStatus("error");
    }
  }

  return (
    <main>
      <header className="site-header"><Link className="brand" href="/"><img src="/assets/img/Examguard-logo.webp" alt="" /><span><strong>ExamGuard</strong></span></Link><nav aria-label="Primary navigation"><Link href="/">Home</Link><Link href="/#how-it-works">How It Works</Link><Link href="/#services">Services</Link><Link href="/past-work">Past Work</Link><Link href="/quote">Contact</Link><Link href="/#about">About</Link><Link href="/blog">Resources</Link><Link href="/learning-materials">Learning Materials</Link></nav><Link className="button button-primary" href="/quote">Get a quote</Link></header>
      <section className="quote-layout">
        <aside className="quote-aside"><p className="eyebrow">Start a request</p><h1>Tell us what you're working toward.</h1><p>Share the course, exam, or certification and we’ll add it to the ExamGuard request queue.</p><div className="aside-image"><img src="/assets/img/gallery/study-planning.jpg" alt="Student organizing a study schedule" /></div></aside>
        <div className="form-panel">
          {status === "success" ? (
            <div className="success-state" role="status"><span className="success-mark">✓</span><p className="eyebrow">Request received</p><h2>Your request is in the queue.</h2><p>Our team can now review the subject and deadline you provided.</p><button className="button button-primary" type="button" onClick={() => setStatus("idle")}>Submit another request</button></div>
          ) : (
            <form onSubmit={submitOrder}>
              <div className="form-heading"><p className="eyebrow">Request details</p><h2>What support do you need?</h2></div>
              <div className="field-grid">
                <label>Full name<input name="name" required maxLength="80" placeholder="Your name" /></label>
                <label>Phone or WhatsApp<input name="phone" required maxLength="30" placeholder="+254 740 303 088" /></label>
              </div>
              <label>Support type<select name="supportType" required defaultValue=""><option value="" disabled>Select a service</option><option>Assignment and coursework guidance</option><option>Exam and quiz preparation</option><option>Online class support</option><option>Lab and report guidance</option><option>HESI or TEAS preparation</option><option>CNA or certification preparation</option><option>IT or cybersecurity certification preparation</option><option>Other study support</option></select></label>
              <div className="field-grid"><label>Course, subject, or exam<input name="subject" required maxLength="120" placeholder="e.g. Statistics, NCLEX, Biology" /></label><label>Deadline or test date<input name="deadline" type="date" /></label></div>
              <label>Study goals<textarea name="studyGoal" maxLength="1000" rows="5" placeholder="Tell us what you want to accomplish" /></label>
              <label>
                Supporting file <span>(optional)</span>
                <input
                  name="attachment"
                  type="file"
                  accept=".pdf,.docx,.jpg,.jpeg,.png,.webp,.gif,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png,image/webp,image/gif"
                  aria-describedby="attachment-help"
                />
                <small id="attachment-help">PDF, DOCX, or a JPEG, PNG, WebP, or GIF image. Maximum 5 MB.</small>
              </label>
              {status === "error" && <p className="form-error" role="alert">{error}</p>}
              <button className="button button-primary submit-button" type="submit" disabled={status === "loading"}>{status === "loading" ? "Submitting..." : "Send request"}</button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
