"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./past-work.module.css";

const categories = [
  {
    title: "HESI",
    eyebrow: "Nursing exams",
    images: [
      { file: "ACE-HESI-Class.webp", alt: "Student result showing an HESI class grade" },
      { file: "Ace-My-HESI-Class.webp", alt: "Student result from a successfully completed HESI class" },
    ],
  },
  {
    title: "TEAS",
    eyebrow: "Admission exam",
    images: [
      { file: "Ace-my-proctored-ATI-TEAS-Version-7.webp", alt: "Successful proctored ATI TEAS Version 7 result" },
      { file: "ATI-Grades.webp", alt: "ATI grades and exam performance result" },
      { file: "ATI-TEAS-VErsion-7.webp", alt: "ATI TEAS Version 7 result" },
      { file: "Take-my-ATI-Exam.webp", alt: "ATI exam support result" },
      { file: "Take-my-ATI-TEAS-Version-7.webp", alt: "ATI TEAS Version 7 exam support result" },
      { file: "Take-my-proctored-ATI-Exam.webp", alt: "Proctored ATI exam result" },
    ],
  },
  {
    title: "GED",
    eyebrow: "General education",
    images: [
      { file: "Ace-GED-Class.webp", alt: "Student result for an ace GED class" },
      { file: "Ace-My-GED-Class.webp", alt: "Student result for a completed GED class" },
      { file: "GED-Exams-Grades.webp", alt: "GED exams grade report" },
      { file: "GED-Passed-Grade.webp", alt: "GED passing grade result" },
      { file: "Take-my-GED-Exam.webp", alt: "GED exam support result" },
    ],
  },
  {
    title: "Final Exams",
    eyebrow: "Course completion",
    images: [
      { file: "Final-Exam-Grades.webp", alt: "Final exam grade results" },
      { file: "Final-exam.webp", alt: "Final exam completion result" },
      { file: "Pathopharmacological-foundation-exam.webp", alt: "Pathopharmacological foundations exam result" },
      { file: "Take-my-Final-Exam.webp", alt: "Final exam support result" },
    ],
  },
];

function ImageSlider({ category }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [preview, setPreview] = useState(null);
  const sliderRef = useRef(null);
  const openerRef = useRef(null);
  const closeButtonRef = useRef(null);
  const folder = category.title === "Final Exams" ? "final-exam" : category.title;
  const activeImage = category.images[activeIndex];

  function openPreview() {
    setPreview(activeImage);
  }

  function closePreview() {
    setPreview(null);
    window.requestAnimationFrame(() => openerRef.current?.focus());
  }

  useEffect(() => {
    if (!preview) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleEscape(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        closePreview();
      }
    }

    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [preview]);

  function showPrevious() {
    setActiveIndex((current) => (current - 1 + category.images.length) % category.images.length);
  }

  function showNext() {
    setActiveIndex((current) => (current + 1) % category.images.length);
  }

  function handleKeyDown(event) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showPrevious();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showNext();
    }
  }

  return (
    <article className={styles.card}>
      <div className={styles.cardHeading}>
        <p>{category.eyebrow}</p>
        <h2>{category.title}</h2>
      </div>
      <div
        className={styles.slider}
        ref={sliderRef}
        role="region"
        aria-label={`${category.title} image gallery`}
        tabIndex="0"
        onKeyDown={handleKeyDown}
      >
        <div className={styles.imageFrame}>
          <button
            type="button"
            className={styles.imageOpener}
            ref={openerRef}
            onClick={openPreview}
            aria-label={`Enlarge image: ${activeImage.alt}`}
          >
            <img
              src={`/assets/past-work/${folder}/${activeImage.file}`}
              alt={activeImage.alt}
              className={styles.image}
            />
          </button>
        </div>
        <div className={styles.controls}>
          <button type="button" onClick={showPrevious} aria-label={`Previous ${category.title} image`}>
            <span aria-hidden="true">←</span>
          </button>
          <span className={styles.count} aria-live="polite">
            {activeIndex + 1} / {category.images.length}
          </span>
          <button type="button" onClick={showNext} aria-label={`Next ${category.title} image`}>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
      {preview && (
        <div
          className={styles.modalBackdrop}
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closePreview();
          }}
        >
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${category.title.replace(/\s+/g, "-")}-preview-title`}
            onKeyDown={(event) => {
              if (event.key === "Tab") {
                event.preventDefault();
                closeButtonRef.current?.focus();
              }
            }}
          >
            <h3 id={`${category.title.replace(/\s+/g, "-")}-preview-title`} className="sr-only">
              Enlarged {category.title} image
            </h3>
            <button
              type="button"
              className={styles.closeButton}
              ref={closeButtonRef}
              onClick={closePreview}
              aria-label={`Close enlarged ${category.title} image`}
            >
              <span aria-hidden="true">×</span>
            </button>
            <img
              src={`/assets/past-work/${folder}/${preview.file}`}
              alt={preview.alt}
              className={styles.modalImage}
            />
          </div>
        </div>
      )}
    </article>
  );
}

function EmptyCard({ title, eyebrow }) {
  return (
    <article className={styles.card}>
      <div className={styles.cardHeading}>
        <p>{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      <div className={styles.emptyState}>
        <span className={styles.emptyMark} aria-hidden="true">0</span>
        <p>Gallery coming soon</p>
        <small>No sample images are available yet.</small>
      </div>
    </article>
  );
}

export default function PastWorkGallery() {
  return (
    <section className={styles.gallery} aria-label="Past work categories">
      <div className={styles.grid}>
        {categories.map((category) => (
          <ImageSlider category={category} key={category.title} />
        ))}
        <EmptyCard title="DFC Concept Maps" eyebrow="Visual coursework" />
        <EmptyCard title="Capstone Projects" eyebrow="Major assignments" />
      </div>
    </section>
  );
}
