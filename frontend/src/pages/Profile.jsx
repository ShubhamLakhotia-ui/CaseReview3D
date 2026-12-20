import { useEffect, useState } from "react";
import { Link } from "react-router";
import { api } from "../api";
import "./Profile.css";

function Profile({ user, onUpdate }) {
  const [name, setName] = useState(user.full_name);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [cases, setCases] = useState([]);

  useEffect(() => {
    api("/cases").then(setCases);
  }, []);

  // hide the "Name saved" popup after a few seconds
  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(false), 2500);
    return () => clearTimeout(timer);
  }, [saved]);

  const stats = [
    ["Total cases", cases.length],
    ["New", cases.filter((c) => c.status === "new").length],
    ["In review", cases.filter((c) => c.status === "in_review").length],
    ["Completed", cases.filter((c) => c.status === "completed").length],
  ];

  const initial = user.full_name.replace(/^Dr\.?\s*/i, "").charAt(0).toUpperCase();

  async function handleSubmit(e) {
    e.preventDefault();
    setSaved(false);
    setError("");

    try {
      const updated = await api("/auth/me", {
        method: "PATCH",
        body: JSON.stringify({ full_name: name }),
      });
      onUpdate(updated);
      setSaved(true);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="profile">
      <div className="profile-box">
        <Link to="/" className="profile-back">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M19 12H5M11 6l-6 6 6 6" />
          </svg>
          Back to worklist
        </Link>

        <div className="profile-card">
          <div className="profile-header">
            <span className="profile-avatar" aria-hidden="true">
              {initial}
            </span>
            <div>
              <h1>{user.full_name}</h1>
              <p className="profile-role">{user.role}</p>
            </div>
          </div>

          <div className="profile-details">
            <div className="profile-row">
              <span className="muted">Email</span>
              <span className="mono">{user.email}</span>
            </div>
            <div className="profile-row">
              <span className="muted">Role</span>
              <span>{user.role}</span>
            </div>

            <form className="profile-form" onSubmit={handleSubmit}>
              <label htmlFor="display-name">Display name</label>
              <div className="profile-input-row">
                <input
                  id="display-name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setSaved(false);
                  }}
                  required
                  maxLength={100}
                />
                <button type="submit">Save</button>
              </div>
              {error && <p className="profile-error">{error}</p>}
              {!error && <p className="profile-hint">Shown in the top bar.</p>}
            </form>
          </div>
        </div>

        <section className="profile-stats" aria-label="Your cases">
          {stats.map(([label, count]) => (
            <Link key={label} to="/" className="profile-stat">
              <span className="profile-stat-count mono">{count}</span>
              <span className="muted">{label}</span>
            </Link>
          ))}
        </section>
      </div>

      {saved && (
        <div className="toast" role="status">
          Name saved
        </div>
      )}
    </main>
  );
}

export default Profile;
