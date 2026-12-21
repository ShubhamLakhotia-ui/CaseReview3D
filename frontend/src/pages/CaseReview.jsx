import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { api } from "../api";
import PageNotFound from "./PageNotFound";
import StatusBadge from "../components/StatusBadge";
import ModelViewer from "../components/ModelViewer";
import "./CaseReview.css";

// times from the api are UTC but have no "Z" at the end
function formatTime(value) {
  return new Date(value + "Z").toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function CaseReview() {
  const { id } = useParams();
  const [caseData, setCaseData] = useState(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [notes, setNotes] = useState([]);
  const [history, setHistory] = useState([]);
  const [newNote, setNewNote] = useState("");

  useEffect(() => {
    api(`/cases/${id}`)
      .then(setCaseData)
      .catch((err) => setError(err.message));
    api(`/cases/${id}/notes`)
      .then(setNotes)
      .catch(() => {});
    api(`/cases/${id}/history`)
      .then(setHistory)
      .catch(() => {});
  }, [id]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  async function reloadHistory() {
    setHistory(await api(`/cases/${id}/history`));
  }

  async function changeStatus(status) {
    try {
      const updated = await api(`/cases/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setCaseData(updated);
      setToast("Status updated");
      reloadHistory();
    } catch {
      setToast("Couldn't save the status. Please try again.");
    }
  }

  async function addNote(e) {
    e.preventDefault();
    try {
      const note = await api(`/cases/${id}/notes`, {
        method: "POST",
        body: JSON.stringify({ text: newNote }),
      });
      setNotes((current) => [note, ...current]);
      setNewNote("");
      setToast("Note saved");
      reloadHistory();
    } catch {
      setToast("Couldn't save the note. Please try again.");
    }
  }

  if (error) {
    return (
      <PageNotFound
        title="Case not found"
        message="This case doesn't exist, or it isn't assigned to you."
      />
    );
  }
  if (!caseData) return <p>Loading…</p>;

  return (
    <main className="review">
      <div className="review-bar">
        <Link to="/" className="review-back">
          ← Worklist
        </Link>
        <span className="mono">
          Case {String(caseData.id).padStart(3, "0")}
        </span>
        <StatusBadge status={caseData.status} />
      </div>

      <div className="patient-strip">
        <span>
          <span className="muted">Patient</span>{" "}
          <strong>{caseData.patient_name}</strong>
        </span>
        <span>
          <span className="muted">Age</span>{" "}
          <span className="mono">{caseData.patient_age}</span>
        </span>
        <span>
          <span className="muted">Sex</span> {caseData.patient_sex}
        </span>
        <span>
          <span className="muted">Patient ID</span>{" "}
          <span className="mono">{caseData.mrn}</span>
        </span>
      </div>

      <div className="review-body">
        <aside className="review-panel">
          <h1>{caseData.title}</h1>
          <p className="muted">{caseData.description}</p>

          <label className="review-label" htmlFor="status">
            Status
          </label>
          <select
            id="status"
            className="review-select"
            value={caseData.status}
            onChange={(e) => changeStatus(e.target.value)}
          >
            <option value="new">New</option>
            <option value="in_review">In review</option>
            <option value="completed">Completed</option>
          </select>

          <form onSubmit={addNote}>
            <label className="review-label" htmlFor="note">
              Notes
            </label>
            <textarea
              id="note"
              className="note-input"
              rows="3"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Add a note for this case"
              maxLength={2000}
              required
            />
            <button type="submit" className="note-save">
              Save note
            </button>
          </form>

          <ul className="note-list">
            {notes.map((n) => (
              <li key={n.id} className="note">
                <p>{n.text}</p>
                <p className="note-meta mono">
                  {n.author_name} · {formatTime(n.created_at)}
                </p>
              </li>
            ))}
          </ul>

          <p className="review-label">History</p>
          <ol className="history-list">
            {history.map((h) => (
              <li key={h.id}>
                <span className="history-time mono">{formatTime(h.created_at)}</span>
                <span>
                  {h.author_name} {h.action}
                </span>
              </li>
            ))}
          </ol>
        </aside>

        <section className="review-viewer" aria-label="3D model viewer">
          <ModelViewer
            caseId={caseData.id}
            modelKey={caseData.model_key}
            onChange={reloadHistory}
          />
        </section>
      </div>

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </main>
  );
}

export default CaseReview;
