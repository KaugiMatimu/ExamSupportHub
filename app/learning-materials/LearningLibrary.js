"use client";

import { useEffect, useRef, useState } from "react";
import UploadedMaterials from "./UploadedMaterials";

const subjects = [
  {
    id: "anatomy",
    number: "01",
    title: "Anatomy & Physiology",
    description: "Review key structures, systems, and how the body responds.",
    accent: "blue",
    cards: [
      {
        question: "How do the axial and appendicular skeletons differ?",
        answer:
          "The axial skeleton forms the body's central axis: skull, vertebral column, and thoracic cage. The appendicular skeleton includes the limb bones and the pectoral and pelvic girdles.",
        image: "The-Skeletal-System.webp",
        alt: "Illustration of the human skeleton showing the axial and appendicular bones.",
      },
      {
        question: "Which three bones fuse to form each hip bone?",
        answer:
          "The ilium, ischium, and pubis fuse to form one hip bone. They meet at the acetabulum, the socket that receives the head of the femur.",
        image: "Parts-of-Pelvis.webp",
        alt: "Anatomical illustration of the pelvis and its component bones.",
      },
      {
        question: "What does the midsagittal plane divide?",
        answer:
          "The midsagittal (median) plane divides the body into equal right and left halves. A sagittal plane that is off the midline divides unequal right and left portions.",
        image: "Human-Skull-Positioning-lines.webp",
        alt: "Skull positioning reference lines used to orient anatomical views.",
      },
      {
        question: "What structures make up the central nervous system?",
        answer:
          "The central nervous system (CNS) consists of the brain and spinal cord. The peripheral nervous system includes nerves and ganglia outside the CNS.",
        image: "Human-Neoron-System.webp",
        alt: "Diagram of the human nervous system, including the brain, spinal cord, and peripheral nerves.",
      },
      {
        question: "Which brain lobe is the primary cortical area for visual processing?",
        answer:
          "The occipital lobe, at the back of the cerebrum, contains the primary visual cortex and is central to processing visual information.",
        image: "Human-Head-and-Brain-Anatomy.webp",
        alt: "Illustration of the human head and brain showing major anatomical regions.",
      },
      {
        question: "How many carpal bones, metacarpals, and phalanges are in one hand?",
        answer:
          "One hand has 8 carpal bones, 5 metacarpals, and 14 phalanges. The thumb has 2 phalanges; each of the other fingers has 3.",
        image: "Hand-Dorsal-view.webp",
        alt: "Dorsal view of the hand showing the carpal, metacarpal, and phalangeal bones.",
      },
      {
        question: "What is the usual sequence of a simple reflex arc?",
        answer:
          "A receptor detects a stimulus; a sensory neuron carries the signal to an integration center; a motor neuron carries the response to an effector, such as a muscle or gland.",
        image: "Diagram-of-a-reflex-arc.webp",
        alt: "Diagram of a reflex arc linking a receptor, sensory pathway, spinal integration center, motor pathway, and effector.",
      },
    ],
  },
  {
    id: "concept-maps",
    number: "02",
    title: "DFC Concept Maps",
    description: "Build clearer concept maps with meaningful links and review prompts.",
    accent: "teal",
    cards: [
      {
        question: "What belongs at the center of a focused concept map?",
        answer:
          "Put the main topic or question at the center. Keep it specific enough to guide the map, then arrange related concepts around it.",
      },
      {
        question: "What makes a linking line between two concepts useful?",
        answer:
          "A linking phrase explains the relationship, so the two concepts form a meaningful statement when read together—not just a line connecting two terms.",
      },
      {
        question: "How can you show a cause-and-effect relationship?",
        answer:
          "Connect the cause to the effect with a directional arrow and a precise linking phrase such as “increases,” “leads to,” or “results in.”",
      },
      {
        question: "How should you check a concept map before using it to study?",
        answer:
          "Read each connected pair as a sentence, check that the relationship is accurate, and explain the map aloud without looking at your notes.",
      },
    ],
  },
  {
    id: "hesi",
    number: "03",
    title: "HESI",
    description: "Practice transferable reading, math, and health-science fundamentals.",
    accent: "blue",
    cards: [
      {
        question: "When solving a dosage problem, what should you check before calculating?",
        answer:
          "Identify the ordered dose, the available concentration, and the requested unit. Convert units so they match, then check that the final unit and magnitude make sense.",
      },
      {
        question: "What is the difference between a text's main idea and a supporting detail?",
        answer:
          "The main idea is the central point the passage develops. Supporting details explain, illustrate, or provide evidence for that point.",
      },
      {
        question: "What does homeostasis mean in physiology?",
        answer:
          "Homeostasis is the regulation of internal conditions within a range despite external or internal change. It commonly involves sensors, a control center, and effectors.",
      },
      {
        question: "What is the safest general approach when a clinical question includes unfamiliar terms?",
        answer:
          "Use the context and the details in the question to interpret the terms, then choose the response supported by the information given. Avoid adding assumptions.",
      },
      {
        question: "What do standard precautions apply to?",
        answer:
          "Standard precautions are used for all patient care, based on the possibility that blood, body fluids, secretions, excretions, nonintact skin, or mucous membranes may carry infectious agents.",
      },
    ],
  },
  {
    id: "proctored",
    number: "04",
    title: "Proctored Exams",
    description: "Prepare your space, follow the exam rules, and handle issues calmly.",
    accent: "teal",
    cards: [
      {
        question: "What should you do before starting a proctored exam?",
        answer:
          "Read the exam provider's current instructions. Confirm your device, connection, identification, permitted materials, workspace, and check-in steps before launching the exam.",
      },
      {
        question: "What should you do if a technical problem interrupts your exam?",
        answer:
          "Follow the provider's recovery instructions and contact the approved support channel. Note the time and error message; avoid repeatedly refreshing or restarting unless instructed.",
      },
      {
        question: "How should you decide whether a reference or device is allowed?",
        answer:
          "Use the written rules for that specific exam. If a resource is not explicitly permitted or you are unsure, ask the provider or instructor before the exam.",
      },
      {
        question: "What is a good final check before submitting?",
        answer:
          "Review unanswered items if the exam allows it, confirm you are submitting the intended attempt, and wait for an on-screen confirmation before closing the session.",
      },
    ],
  },
  {
    id: "teas",
    number: "05",
    title: "TEAS",
    description: "Refresh core reading, math, science, and English-language skills.",
    accent: "blue",
    cards: [
      {
        question: "How do you convert a percentage to a decimal?",
        answer:
          "Divide by 100, or move the decimal point two places left. For example, 18% becomes 0.18.",
      },
      {
        question: "What is a reliable first step for a passage-based reading question?",
        answer:
          "Read the question carefully, locate the relevant part of the passage, and base your answer on what the text supports rather than outside assumptions.",
      },
      {
        question: "What is the role of the alveoli in the respiratory system?",
        answer:
          "Alveoli are tiny air sacs where gas exchange occurs: oxygen diffuses from the air into pulmonary capillary blood, while carbon dioxide diffuses from blood into the alveoli.",
      },
      {
        question: "What should agree with a sentence's main verb?",
        answer:
          "The subject and verb must agree in number. A singular subject takes a singular verb; a plural subject takes a plural verb.",
      },
      {
        question: "What is the difference between an independent and dependent clause?",
        answer:
          "An independent clause expresses a complete thought and can stand alone. A dependent clause does not express a complete thought on its own.",
      },
    ],
  },
  {
    id: "other",
    number: "06",
    title: "Other Study Materials",
    description: "Use evidence-based habits to remember more from each study session.",
    accent: "teal",
    cards: [
      {
        question: "What is retrieval practice?",
        answer:
          "Retrieval practice means recalling information from memory—such as answering a question before checking notes. Repeated effortful recall strengthens learning more than rereading alone.",
      },
      {
        question: "What is spaced practice?",
        answer:
          "Spaced practice spreads review over multiple sessions with time between them, rather than concentrating all practice in one sitting.",
      },
      {
        question: "What should you include in an error log?",
        answer:
          "Record the missed idea, why your answer was tempting or incorrect, the corrected reasoning, and a short prompt to revisit the concept later.",
      },
      {
        question: "How can you make a study session more active?",
        answer:
          "Set a specific goal, try questions or explain ideas from memory, check your answers, and use mistakes to choose what to review next.",
      },
    ],
  },
];

export default function LearningLibrary() {
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [showingAnswer, setShowingAnswer] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const imageDialogRef = useRef(null);
  const imageOpenerRef = useRef(null);

  const activeSubject = subjects.find((subject) => subject.id === selectedSubject);
  const activeCard = activeSubject?.cards[cardIndex];

  useEffect(() => {
    if (imagePreview && imageDialogRef.current && !imageDialogRef.current.open) {
      imageDialogRef.current.showModal();
    }
  }, [imagePreview]);

  function openImagePreview(event, src, alt) {
    event.stopPropagation();
    imageOpenerRef.current = event.currentTarget;
    setImagePreview({ src, alt });
  }

  function closeImagePreview() {
    if (imageDialogRef.current?.open) {
      imageDialogRef.current.close();
    }
    setImagePreview(null);
    const opener = imageOpenerRef.current;
    imageOpenerRef.current = null;
    requestAnimationFrame(() => opener?.focus());
  }

  function openSubject(subjectId) {
    setSelectedSubject(subjectId);
    setCardIndex(0);
    setShowingAnswer(false);
  }

  function returnToSubjects() {
    setSelectedSubject(null);
    setCardIndex(0);
    setShowingAnswer(false);
  }

  function moveCard(direction) {
    setCardIndex((currentIndex) => currentIndex + direction);
    setShowingAnswer(false);
  }

  return (
    <div className="learning-library">
      <section className="learning-intro" aria-labelledby="learning-title">
        <div className="learning-intro-copy">
          <p className="eyebrow">From the study desk</p>
          <h1 id="learning-title">Pick a deck, then flip your way through it.</h1>
          <p className="learning-intro-lede">
            A quieter way to review. Choose a subject, take one prompt at a time,
            and reveal the answer when you’re ready.
          </p>
        </div>
        <aside className="learning-note" aria-label="How to use the flashcards">
          <span className="learning-note-mark" aria-hidden="true">01</span>
          <div>
            <strong>Recall first. Reveal second.</strong>
            <p>Say what you know before you turn the card.</p>
          </div>
          <span className="learning-note-rule" aria-hidden="true" />
          <div className="learning-note-meta">
            <span>Self-paced</span>
            <span>One card at a time</span>
          </div>
        </aside>
      </section>

      {!activeSubject && <UploadedMaterials />}

      {activeSubject ? (
        <section className="deck-review" aria-labelledby="deck-title">
          <nav className="deck-breadcrumb" aria-label="Study location">
            <button type="button" onClick={returnToSubjects}>All subjects</button>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{activeSubject.title}</span>
          </nav>
          <div className="deck-heading">
            <div>
              <p className="eyebrow">Your review deck</p>
              <h2 id="deck-title">{activeSubject.title}</h2>
              <p>{activeSubject.description}</p>
            </div>
            <div className="deck-progress">
              <div className="deck-progress-label">
                <span>Review progress</span>
                <strong>Card {cardIndex + 1} <span>of</span> {activeSubject.cards.length}</strong>
              </div>
              <progress
                value={cardIndex + 1}
                max={activeSubject.cards.length}
                aria-label={`Card ${cardIndex + 1} of ${activeSubject.cards.length}`}
              />
            </div>
          </div>

          <p className="sr-only" aria-live="polite">
            {showingAnswer ? "Answer revealed." : "Question shown."}
          </p>
          <div className={`study-card ${showingAnswer ? "is-answer" : "is-question"}`}>
            <div className="study-card-content">
              <button
                type="button"
                className="study-card-toggle"
                onClick={() => setShowingAnswer((isShowing) => !isShowing)}
                aria-pressed={showingAnswer}
                aria-label={showingAnswer ? "Show question" : "Reveal answer"}
              >
                <span className="study-card-topline">
                  <span>{showingAnswer ? "The answer" : "Take a moment to recall"}</span>
                  <span className="study-card-flip">{showingAnswer ? "Show question ↶" : "Reveal answer ↗"}</span>
                </span>
                <span className="study-card-kicker">{showingAnswer ? "Answer" : "Prompt"}</span>
                <span className="study-card-text">{showingAnswer ? activeCard.answer : activeCard.question}</span>
              </button>
              {activeCard.image && (
                <button
                  type="button"
                  className="study-card-image"
                  onClick={(event) => openImagePreview(
                    event,
                    `/assets/learning-materials/anatomy/${activeCard.image}`,
                    activeCard.alt
                  )}
                  aria-label={`Enlarge image: ${activeCard.alt}`}
                >
                  <img
                    src={`/assets/learning-materials/anatomy/${activeCard.image}`}
                    alt={activeCard.alt}
                  />
                </button>
              )}
            </div>
            <span className="study-card-bottom">
              <span className="study-card-index">{String(cardIndex + 1).padStart(2, "0")}</span>
              <span>{showingAnswer ? "Tap to return to the prompt" : "Tap or press Enter to turn this card"}</span>
            </span>
          </div>
          <div className="deck-controls" aria-label="Flashcard navigation">
            <button
              type="button"
              className="button button-outline"
              onClick={() => moveCard(-1)}
              disabled={cardIndex === 0}
              aria-label="Previous card"
            >
              <span aria-hidden="true">←</span> Previous
            </button>
            <p>{cardIndex === activeSubject.cards.length - 1
              ? "End of this deck — nice work."
              : "Take your time. You can revisit each prompt."}</p>
            <button
              type="button"
              className="button button-primary"
              onClick={() => moveCard(1)}
              disabled={cardIndex === activeSubject.cards.length - 1}
              aria-label="Next card"
            >
              Next <span aria-hidden="true">→</span>
            </button>
          </div>
        </section>
      ) : (
        <section className="subject-section" aria-labelledby="subjects-title">
          <div className="subject-heading">
            <div>
              <p className="eyebrow">Choose your next review</p>
              <h2 id="subjects-title">Browse the study shelf</h2>
            </div>
            <p>Short, focused decks. Start wherever you need a little more practice.</p>
          </div>
          <div className="subject-grid">
            {subjects.map((subject) => (
            <article
              className={`subject-card subject-card-${subject.accent}`}
                key={subject.id}
              >
                <span className="subject-card-top">
                  <span className="subject-number">{subject.number}</span>
                  <span className="subject-count">{subject.cards.length} cards <span aria-hidden="true">↗</span></span>
                </span>
                {subject.id === "anatomy" ? (
                <button
                  type="button"
                  className="subject-preview"
                  onClick={(event) => openImagePreview(
                    event,
                    "/assets/learning-materials/anatomy/The-Skeletal-System.webp",
                    "Illustration of the human skeleton showing the axial and appendicular bones."
                  )}
                  aria-label="Enlarge image: Illustration of the human skeleton showing the axial and appendicular bones."
                >
                    <img
                      src="/assets/learning-materials/anatomy/The-Skeletal-System.webp"
                    alt="Illustration of the human skeleton showing the axial and appendicular bones."
                    />
                    <span>Structure<br />&amp; function</span>
                </button>
                ) : (
                  <span className="subject-glyph" aria-hidden="true">
                    <span>{subject.number}</span>
                    <i />
                  </span>
                )}
              <button
                className="subject-card-select"
                type="button"
                onClick={() => openSubject(subject.id)}
                aria-label={`Open ${subject.title}, ${subject.cards.length} review cards`}
              >
                <span className="subject-card-title">{subject.title}</span>
                <span className="subject-card-description">{subject.description}</span>
                <span className="subject-card-action">Open deck <span aria-hidden="true">→</span></span>
              </button>
            </article>
            ))}
          </div>
          <p className="subject-footnote">
            Study at your own pace. These cards are review aids; follow your course and exam provider’s current guidance.
          </p>
        </section>
      )}
      <dialog
        ref={imageDialogRef}
        className="learning-image-dialog"
        aria-labelledby="learning-image-dialog-title"
        onCancel={(event) => {
          event.preventDefault();
          closeImagePreview();
        }}
        onClick={(event) => {
          if (event.target === imageDialogRef.current) closeImagePreview();
        }}
      >
        {imagePreview && (
          <div className="learning-image-dialog-content">
            <div className="learning-image-dialog-heading">
              <h2 id="learning-image-dialog-title">Anatomy image preview</h2>
              <button
                type="button"
                className="learning-image-dialog-close"
                onClick={closeImagePreview}
                aria-label="Close image preview"
                autoFocus
              >
                Close <span aria-hidden="true">×</span>
              </button>
            </div>
            <img src={imagePreview.src} alt={imagePreview.alt} />
            <p>{imagePreview.alt}</p>
          </div>
        )}
      </dialog>
    </div>
  );
}
