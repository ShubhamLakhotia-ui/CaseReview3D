import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { api } from "../api";
import PageNotFound from "./PageNotFound";
import StatusBadge from "../components/StatusBadge";
import ModelViewer from "../components/ModelViewer";
import "./CaseReview.css";

function CaseReview() {
  const { id } = useParams();
  const [caseData, setCaseData] = useState(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    api(`/cases/${id}`)
      .then(setCaseData)
      .catch((err) => setError(err.message));
  }, [id]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  async function changeStatus(status) {
    const updated = await api(`/cases/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    setCaseData(updated);
    setToast("Status updated");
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
        </aside>

        <section className="review-viewer" aria-label="3D model viewer">
          <ModelViewer caseId={caseData.id} modelKey={caseData.model_key} />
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
