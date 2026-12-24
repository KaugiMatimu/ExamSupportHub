"use client";

import { useEffect, useState } from "react";
import styles from "../reviews.module.css";

export default function ReviewsSection({ initialReviews }) {
  const [reviews, setReviews] = useState(() => initialReviews.map((text, index) => ({
    id: `student-review-${index + 1}`,
    name: "Past student",
    rating: 5,
    text,
  })));
  const [rating, setRating] = useState(0);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadApprovedReviews() {
      try {
        const response = await fetch("/api/reviews", { cache: "no-store" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Unable to load published reviews.");
        if (active) {
          const initialCards = initialReviews.map((text, index) => ({
            id: `student-review-${index + 1}`,
            name: "Past student",
            rating: 5,
            text,
          }));
          setReviews([...initialCards, ...result.reviews]);
        }
      } catch (caught) {
        if (active) setLoadError(caught.message || "Unable to load published reviews.");
      }
    }
    loadApprovedReviews();
    return () => { active = false; };
  }, [initialReviews]);

  async function submitReview(event) {
    event.preventDefault();
    setStatus("loading");
    setError("");
    setSuccess("");
    const form = event.currentTarget;
    const formData = new FormData(form);
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          rating,
          text: formData.get("text"),
          consent: formData.get("consent") === "on",
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to submit your review.");
      form.reset();
      setRating(0);
      setStatus("success");
      setSuccess("Thanks for sharing your review. It will be checked before publication.");
    } catch (caught) {
      setStatus("error");
      setError(caught.message || "Unable to submit your review.");
    }
  }

  return (
    <>
      <section className="service-section" id="student-reviews" aria-labelledby="student-reviews-title">
        <div className={styles.heading}><p className="eyebrow">Student reviews</p><h2 id="student-reviews-title">Experiences from past students.</h2></div>
        {loadError && <p className={styles.loadError} role="alert">{loadError}</p>}
        <div className={styles.grid}>
          {reviews.map((review) => (
            <article className={styles.card} key={review.id}>
              <div className={styles.rating} role="img" aria-label={`${review.rating} out of 5 stars`}>
                {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
              </div>
              <blockquote>{review.text}</blockquote>
              <p className={styles.attribution}>{review.name || "Anonymous"}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={`service-section ${styles.formSection}`} aria-labelledby="review-form-title">
        <div className={styles.formHeading}>
          <p className="eyebrow">Share your experience</p>
          <h2 id="review-form-title">Leave a review</h2>
          <p>Your feedback helps other students. Reviews are checked before they appear on the site.</p>
        </div>
        <form className={styles.form} onSubmit={submitReview}>
          <label className={styles.field}>Your name (optional)
            <input name="name" autoComplete="name" maxLength="80" placeholder="How should we identify you?" />
          </label>
          <fieldset className={styles.ratingField}>
            <legend>Your rating</legend>
            <div className={styles.ratingChoices}>
              {[1, 2, 3, 4, 5].map((value) => (
                <label className={styles.ratingChoice} key={value}>
                  <input type="radio" name="rating" value={value} required={value === 1} checked={rating === value} onChange={() => setRating(value)} />
                  <span className={rating >= value ? styles.selectedStar : styles.unselectedStar} aria-hidden="true">★</span>
                  <span className="sr-only">{value} {value === 1 ? "star" : "stars"}</span>
                </label>
              ))}
            </div>
            <span className={styles.ratingHelp}>{rating ? `${rating} out of 5 stars selected` : "Choose 1 to 5 stars"}</span>
          </fieldset>
          <label className={`${styles.field} ${styles.fullWidth}`}>Your review
            <textarea name="text" required minLength="20" maxLength="1200" rows="5" placeholder="Tell us about your experience" />
          </label>
          <label className={`${styles.consent} ${styles.fullWidth}`}>
            <input type="checkbox" name="consent" required />
            <span>I agree that my review may be published on this site if approved.</span>
          </label>
          {status === "error" && <p className={`${styles.formMessage} ${styles.fullWidth}`} role="alert">{error}</p>}
          {status === "success" && <p className={`${styles.formMessage} ${styles.successMessage} ${styles.fullWidth}`} role="status">{success}</p>}
          <button className={`button button-primary ${styles.submitButton}`} type="submit" disabled={status === "loading"}>
            {status === "loading" ? "Submitting..." : "Submit review"}
          </button>
        </form>
      </section>
    </>
  );
}
