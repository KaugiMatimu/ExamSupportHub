"use client";

import { useEffect, useState } from "react";

const acceptedFiles = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".docx",
  ".pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/pdf",
].join(",");

export default function LearningMaterialManager() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadMaterials() {
    setError("");
    try {
      const response = await fetch("/api/admin/learning-materials", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to load learning materials.");
      setMaterials(data.materials);
    } catch (caught) {
      setError(caught.message || "Unable to load learning materials.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadMaterials(); }, []);

  async function publishMaterial(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/learning-materials", {
        method: "POST",
        body: new FormData(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to publish the learning material.");
      form.reset();
      setMessage("Learning material published.");
      await loadMaterials();
    } catch (caught) {
      setError(caught.message || "Unable to publish the learning material.");
    } finally {
      setSaving(false);
    }
  }

  async function removeMaterial(material) {
    if (!window.confirm(`Delete "${material.title}" permanently?`)) return;
    setError("");
    setMessage("");
    try {
      const response = await fetch(`/api/admin/learning-materials/${encodeURIComponent(material.id)}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to delete the learning material.");
      setMaterials((current) => current.filter((item) => item.id !== material.id));
      setMessage("Learning material deleted.");
    } catch (caught) {
      setError(caught.message || "Unable to delete the learning material.");
    }
  }

  return (
    <>
      <div className="admin-heading">
        <div><p className="eyebrow">Content</p><h1>Learning materials</h1></div>
        <span className="live-label"><i /> {materials.length} published</span>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {message && <p className="form-message" role="status">{message}</p>}
      <div className="blog-admin-layout">
        <form className="blog-editor" onSubmit={publishMaterial}>
          <h2>Post a resource</h2>
          <p className="learning-material-help">Published files appear on the Learning Materials page. Images, DOCX, and PDF files up to 5 MB are supported.</p>
          <label>Title<input name="title" required maxLength="160" /></label>
          <label>Description <span>(optional)</span><textarea name="description" rows="4" maxLength="1000" /></label>
          <label>Image, DOCX, or PDF<input name="file" type="file" accept={acceptedFiles} required /></label>
          <button className="button button-primary" type="submit" disabled={saving}>
            {saving ? "Publishing..." : "Publish material"}
          </button>
        </form>
        <div className="blog-admin-list">
          <h2>Published resources</h2>
          {loading ? <p>Loading resources...</p> : materials.length === 0 ? (
            <div className="empty-state"><p>No resources have been posted yet.</p></div>
          ) : materials.map((material) => (
            <article className="blog-admin-card learning-material-admin-card" key={material.id}>
              <div>
                <strong>{material.title}</strong>
                <small>{material.contentType.startsWith("image/") ? "Image" : material.contentType === "application/pdf" ? "PDF" : "DOCX"} · {new Date(material.createdAt).toLocaleDateString()}</small>
                {material.description && <small>{material.description}</small>}
                <a className="text-link" href={material.fileUrl} target="_blank" rel="noreferrer">{material.fileName}</a>
              </div>
              <div><button className="delete-button" type="button" onClick={() => removeMaterial(material)}>Delete</button></div>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
