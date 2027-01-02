"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import LearningMaterialManager from "./LearningMaterialManager";
import RichTextEditor from "../components/RichTextEditor";

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loginError, setLoginError] = useState("");
  const [activeSection, setActiveSection] = useState("orders");
  const [blogs, setBlogs] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewError, setReviewError] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");
  const [editingBlog, setEditingBlog] = useState(null);
  const [blogMessage, setBlogMessage] = useState("");
  const [blogContent, setBlogContent] = useState("");

  async function loadOrders() {
    const response = await fetch("/api/orders", { cache: "no-store" });
    if (response.ok) {
      const data = await response.json();
      setOrders(data.orders);
      setAuthenticated(true);
    } else if (response.status === 401) {
      setAuthenticated(false);
    }
    setChecking(false);
  }

  async function checkAdminSession() {
    try {
      const response = await fetch("/api/admin/session", { cache: "no-store" });
      if (!response.ok) throw new Error("Unable to check the admin session.");
      const data = await response.json();
      if (data.authenticated) await loadOrders();
      else setChecking(false);
    } catch (error) {
      setChecking(false);
      setLoginError(error.message || "Unable to check the admin session.");
    }
  }

  async function loadBlogs() {
    const response = await fetch("/api/blogs", { cache: "no-store" });
    if (response.ok) {
      const data = await response.json();
      setBlogs(data.blogs);
    }
  }

  async function loadReviews() {
    setReviewError("");
    try {
      const response = await fetch("/api/admin/reviews", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to load reviews.");
      setReviews(data.reviews);
    } catch (error) {
      setReviewError(error.message || "Unable to load reviews.");
    }
  }

  useEffect(() => { checkAdminSession(); }, []);
  useEffect(() => { if (authenticated) { loadBlogs(); loadReviews(); } }, [authenticated]);

  async function login(event) {
    event.preventDefault();
    setLoginError("");
    const pin = new FormData(event.currentTarget).get("pin");
    const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pin }) });
    if (!response.ok) {
      const result = await response.json();
      setLoginError(result.error || "Unable to sign in.");
      return;
    }
    setAuthenticated(true);
    await loadOrders();
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setOrders([]);
    setReviews([]);
  }

  async function updateReviewStatus(id, status) {
    setReviewError("");
    setReviewMessage("");
    try {
      const response = await fetch(`/api/reviews/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to update the review.");
      setReviews((current) => current.map((review) => review.id === id ? data.review : review));
      setReviewMessage(status === "Approved" ? "Review approved and published." : "Review rejected.");
    } catch (error) {
      setReviewError(error.message || "Unable to update the review.");
    }
  }

  async function deleteReview(id) {
    if (!window.confirm("Delete this review permanently?")) return;
    setReviewError("");
    setReviewMessage("");
    try {
      const response = await fetch(`/api/reviews/${encodeURIComponent(id)}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to delete the review.");
      setReviews((current) => current.filter((review) => review.id !== id));
      setReviewMessage("Review deleted.");
    } catch (error) {
      setReviewError(error.message || "Unable to delete the review.");
    }
  }

  async function updateStatus(id, status) {
    const response = await fetch(`/api/orders/${encodeURIComponent(id)}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    if (response.ok) setOrders((current) => current.map((order) => order.id === id ? { ...order, status } : order));
  }

  async function deleteOrder(id) {
    if (!window.confirm("Delete this order permanently?")) return;
    const response = await fetch(`/api/orders/${encodeURIComponent(id)}`, { method: "DELETE" });
    if (response.ok) setOrders((current) => current.filter((order) => order.id !== id));
  }

  async function saveBlog(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setBlogMessage("");
    const form = new FormData(formElement);
    const payload = { title: form.get("title"), excerpt: form.get("excerpt"), content: blogContent, coverImage: form.get("coverImage"), status: form.get("status") };
    const isEditing = Boolean(editingBlog);
    const response = await fetch(isEditing ? `/api/blogs/${encodeURIComponent(editingBlog.id)}` : "/api/blogs", { method: isEditing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    if (!response.ok) {
      const result = await response.json();
      setBlogMessage(result.error || "Unable to save the article.");
      return;
    }
    formElement.reset();
    setBlogContent("");
    setEditingBlog(null);
    setBlogMessage(isEditing ? "Article updated." : "Article saved.");
    await loadBlogs();
  }

  function editBlog(blog) {
    setEditingBlog(blog);
    setBlogContent(blog.content || "");
    setBlogMessage("");
  }

  async function deleteBlog(id) {
    if (!window.confirm("Delete this article permanently?")) return;
    const response = await fetch(`/api/blogs/${encodeURIComponent(id)}`, { method: "DELETE" });
    if (response.ok) {
      setBlogs((current) => current.filter((blog) => blog.id !== id));
      if (editingBlog?.id === id) setEditingBlog(null);
    }
  }

  const filtered = useMemo(() => orders.filter((order) => {
    const matchesStatus = !statusFilter || order.status === statusFilter;
    const needle = search.toLowerCase();
    const searchable = [order.id, order.name, order.phone, order.supportType, order.subject].join(" ").toLowerCase();
    return matchesStatus && searchable.includes(needle);
  }), [orders, search, statusFilter]);

  const stats = useMemo(() => ({ total: orders.length, newCount: orders.filter((order) => order.status === "New").length, progress: orders.filter((order) => order.status === "In Progress").length, completed: orders.filter((order) => order.status === "Completed").length }), [orders]);

  if (checking) return <main className="admin-loading">Checking admin session...</main>;

  if (!authenticated) return (
    <main className="login-shell"><form className="login-card" onSubmit={login}><Link className="brand" href="/"><img src="/assets/img/Examguard-logo.webp" alt="" /><span><strong>ExamGuard</strong><small>Admin</small></span></Link><h1>Sign in</h1><p>Enter the protected admin PIN.</p><label>Admin PIN<input name="pin" type="password" inputMode="numeric" autoComplete="current-password" required /></label>{loginError && <p className="form-error" role="alert">{loginError}</p>}<button className="button button-primary" type="submit">Open dashboard</button></form></main>
  );

  return (
    <main className="admin-shell">
      <header className="admin-header"><Link className="brand" href="/"><img src="/assets/img/Examguard-logo.webp" alt="" /><span><strong>ExamGuard</strong><small>Admin</small></span></Link><button className="button button-outline" type="button" onClick={logout}>Sign out</button></header>
      <section className="admin-content">
        <div className="admin-tabs" role="tablist">
          <button className={activeSection === "orders" ? "active" : ""} type="button" onClick={() => setActiveSection("orders")}>Orders</button>
          <button className={activeSection === "blogs" ? "active" : ""} type="button" onClick={() => setActiveSection("blogs")}>Blog posts</button>
          <button className={activeSection === "reviews" ? "active" : ""} type="button" onClick={() => setActiveSection("reviews")}>Reviews</button>
          <button className={activeSection === "learning-materials" ? "active" : ""} type="button" onClick={() => setActiveSection("learning-materials")}>Learning materials</button>
        </div>

        {activeSection === "orders" ? <>
          <div className="admin-heading"><div><p className="eyebrow">Operations</p><h1>Request dashboard</h1></div><span className="live-label"><i /> Live queue</span></div>
          <div className="stat-grid"><div><strong>{stats.total}</strong><span>Total requests</span></div><div><strong>{stats.newCount}</strong><span>New</span></div><div><strong>{stats.progress}</strong><span>In progress</span></div><div><strong>{stats.completed}</strong><span>Completed</span></div></div>
          <div className="admin-toolbar"><label><span className="sr-only">Search orders</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, subject, or ID" /></label><label><span className="sr-only">Filter status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="">All statuses</option><option>New</option><option>In Progress</option><option>Completed</option><option>Cancelled</option></select></label></div>
          {filtered.length === 0 ? <div className="empty-state"><h2>No matching requests</h2><p>Try another search or status filter.</p></div> : <div className="order-table"><div className="order-table-head"><span>Request</span><span>Student</span><span>Status</span><span>Actions</span></div>{filtered.map((order) => <article className="order-row" key={order.id}><div><strong>{order.id}</strong><small>{order.supportType}</small><small>{new Date(order.createdAt).toLocaleString()}</small></div><div><strong>{order.name}</strong><small>{order.phone}</small><small>{order.subject}{order.deadline ? ` · ${order.deadline}` : ""}</small>{order.studyGoal && <small className="goal">{order.studyGoal}</small>}{order.attachment && <small><a className="text-link" href={`/api/orders/${encodeURIComponent(order.id)}/attachment`} aria-label={`Download attachment ${order.attachment.name}`}>Download attached file</a> · {order.attachment.name}</small>}</div><div><select aria-label={`Status for ${order.id}`} value={order.status} onChange={(event) => updateStatus(order.id, event.target.value)}><option>New</option><option>In Progress</option><option>Completed</option><option>Cancelled</option></select></div><div><button className="delete-button" type="button" onClick={() => deleteOrder(order.id)}>Delete</button></div></article>)}</div>}
        </> : activeSection === "blogs" ? <>
          <div className="admin-heading"><div><p className="eyebrow">Content</p><h1>Blog posts</h1></div><span className="live-label"><i /> {blogs.filter((blog) => blog.status === "Published").length} published</span></div>
          <div className="blog-admin-layout">
            <form className="blog-editor" onSubmit={saveBlog}>
              <h2>{editingBlog ? "Edit article" : "Write a new article"}</h2>
              <label>Title<input name="title" defaultValue={editingBlog?.title || ""} key={`title-${editingBlog?.id || "new"}`} maxLength="160" required /></label>
              <label>Short summary<textarea name="excerpt" defaultValue={editingBlog?.excerpt || ""} key={`excerpt-${editingBlog?.id || "new"}`} maxLength="300" rows="3" required /></label>
              <label>Cover image URL <span>(optional)</span><input name="coverImage" defaultValue={editingBlog?.coverImage || ""} key={`cover-${editingBlog?.id || "new"}`} placeholder="/assets/img/gallery/exam-study.jpg" /></label>
              <label>Article content</label>
              <RichTextEditor value={blogContent} onChange={setBlogContent} placeholder="Start writing the article..." />
              <label>Status<select name="status" defaultValue={editingBlog?.status || "Draft"} key={`status-${editingBlog?.id || "new"}`}><option>Draft</option><option>Published</option></select></label>
              {blogMessage && <p className="form-message" role="status">{blogMessage}</p>}
              <div className="blog-editor-actions"><button className="button button-primary" type="submit">{editingBlog ? "Update article" : "Save article"}</button>{editingBlog && <button className="button button-outline" type="button" onClick={() => { setEditingBlog(null); setBlogContent(""); setBlogMessage(""); }}>Cancel</button>}</div>
            </form>
            <div className="blog-admin-list"><h2>All articles</h2>{blogs.length === 0 ? <div className="empty-state"><p>No articles yet.</p></div> : blogs.map((blog) => <article className="blog-admin-card" key={blog.id}><div><strong>{blog.title}</strong><small>{blog.status} · {blog.updatedAt ? new Date(blog.updatedAt).toLocaleDateString() : ""}</small></div><div><button className="text-link-button" type="button" onClick={() => editBlog(blog)}>Edit</button><button className="delete-button" type="button" onClick={() => deleteBlog(blog.id)}>Delete</button></div></article>)}</div>
          </div>
        </> : activeSection === "reviews" ? <>
          <div className="admin-heading"><div><p className="eyebrow">Feedback</p><h1>Student reviews</h1></div><span className="live-label"><i /> {reviews.filter((review) => review.status === "Pending").length} pending</span></div>
          {reviewError && <p className="form-error" role="alert">{reviewError}</p>}
          {reviewMessage && <p className="form-message" role="status">{reviewMessage}</p>}
          <div className="blog-admin-list">
            <h2>Submitted reviews</h2>
            {reviews.length === 0 ? <div className="empty-state"><p>No reviews have been submitted yet.</p></div> : reviews.map((review) => (
              <article className="blog-admin-card" key={review.id}>
                <div>
                  <strong>{review.name || "Anonymous"} · {review.rating}/5 stars</strong>
                  <small>{review.status} · {new Date(review.submittedAt).toLocaleString()}</small>
                  <small>{review.text}</small>
                </div>
                <div>
                  {review.status !== "Approved" && <>
                    <button className="text-link-button" type="button" onClick={() => updateReviewStatus(review.id, "Approved")}>Approve</button>
                  </>}
                  {review.status !== "Rejected" && <>
                    <button className="text-link-button" type="button" onClick={() => updateReviewStatus(review.id, "Rejected")}>Reject</button>
                  </>}
                  <button className="delete-button" type="button" onClick={() => deleteReview(review.id)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        </> : <LearningMaterialManager />}
      </section>
    </main>
  );
}
