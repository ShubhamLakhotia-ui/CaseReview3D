import { useEffect, useState } from "react";
import { Link } from "react-router";
import { api } from "../api";
import StatusBadge from "../components/StatusBadge";
import "./CaseList.css";

const MODEL_NAMES = {
  knee_implant: "Knee implant",
  shoulder_implant: "Shoulder implant",
  skull: "Skull",
};

const FILTERS = [
  ["all", "All"],
  ["new", "New"],
  ["in_review", "In review"],
  ["completed", "Completed"],
];

// the backend sends UTC time without a "Z"
function formatDate(value) {
  return new Date(value + "Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function CaseList() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const path = filter === "all" ? "/cases" : `/cases?status=${filter}`;

    api(path)
      .then(setCases)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [filter]);

  return (
    <main className="cases">
      <div className="cases-header">
        <div>
          <h1>
            Worklist <span className="cases-count mono">/ {cases.length}</span>
          </h1>
          <p className="muted">Only cases assigned to you are shown.</p>
        </div>

        <div className="filters" role="group" aria-label="Filter by status">
          {FILTERS.map(([value, label]) => (
            <button
              key={value}
              className={filter === value ? "filter active" : "filter"}
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading && <p className="muted">Loading cases…</p>}
      {error && <p className="cases-error">{error}</p>}

      {!loading && !error && cases.length === 0 && (
        <div className="cases-empty">
          <h2>No cases here</h2>
          <p className="muted">
            {filter === "all"
              ? "When a case is assigned to you, it shows up here."
              : "No cases have this status. Try another filter."}
          </p>
        </div>
      )}

      {cases.length > 0 && (
        <div className="worklist-wrap">
          <table className="worklist">
            <thead>
              <tr>
                <th className="hide-phone">Case</th>
                <th>Patient</th>
                <th>Patient ID</th>
                <th>Age</th>
                <th className="hide-tablet">Model</th>
                <th className="hide-phone">Status</th>
                <th className="hide-tablet">Created</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {cases.map((c) => (
                <tr key={c.id}>
                  <td className="mono hide-phone">
                    {String(c.id).padStart(3, "0")}
                  </td>
                  <td>
                    <div className="patient-name">{c.patient_name}</div>
                    <div className="case-title">{c.title}</div>
                  </td>
                  <td className="mono">{c.mrn}</td>
                  <td className="mono">{c.patient_age}</td>
                  <td className="hide-tablet">{MODEL_NAMES[c.model_key]}</td>
                  <td className="hide-phone">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="mono muted hide-tablet">
                    {formatDate(c.created_at)}
                  </td>
                  <td>
                    <Link to={`/cases/${c.id}`} className="review-button">
                      Review
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

export default CaseList;
