import "./StatusBadge.css";

const LABELS = {
  new: "New",
  in_review: "In review",
  completed: "Completed",
};

function StatusBadge({ status }) {
  return <span className={`badge badge-${status}`}>{LABELS[status]}</span>;
}

export default StatusBadge;
