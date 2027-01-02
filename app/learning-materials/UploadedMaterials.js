"use client";

import { useEffect, useState } from "react";

export default function UploadedMaterials() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/learning-materials", { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load resources.");
        setMaterials(data.materials);
      })
      .catch((caught) => {
        if (caught.name !== "AbortError") setError(caught.message || "Unable to load resources.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  return (
    <section className="uploaded-materials" aria-labelledby="uploaded-materials-title">
      <div className="uploaded-materials-heading">
        <div><p className="eyebrow">Downloads &amp; resources</p><h2 id="uploaded-materials-title">Learning materials</h2></div>
        <p>Browse files shared by ExamGuard for your study sessions.</p>
      </div>
      {loading ? <p className="uploaded-materials-status" role="status">Loading resources...</p> : error ? (
        <p className="form-error" role="alert">{error}</p>
      ) : materials.length === 0 ? (
        <div className="uploaded-materials-empty"><p>New study resources are on the way.</p><span>Check back for images, DOCX files, and PDFs.</span></div>
      ) : (
        <div className="uploaded-materials-grid">
          {materials.map((material) => {
            const isImage = material.contentType.startsWith("image/");
            const kind = isImage ? "Image" : material.contentType === "application/pdf" ? "PDF" : "DOCX";
            return (
              <article className="uploaded-material-card" key={material.id}>
                {isImage ? (
                  <a className="uploaded-material-preview" href={material.fileUrl} target="_blank" rel="noreferrer" aria-label={`View ${material.title}`}>
                    <img src={material.fileUrl} alt="" loading="lazy" />
                  </a>
                ) : (
                  <div className={`uploaded-material-document uploaded-material-document-${kind.toLowerCase()}`} aria-hidden="true">{kind}</div>
                )}
                <div className="uploaded-material-content">
                  <span className="uploaded-material-kind">{kind}</span>
                  <h3>{material.title}</h3>
                  {material.description && <p>{material.description}</p>}
                  <a className="button button-outline" href={material.fileUrl} download={material.fileName}>
                    {isImage ? "Download image" : `Download ${kind}`}
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
