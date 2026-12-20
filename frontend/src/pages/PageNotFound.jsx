import { Link } from "react-router";
import "./PageNotFound.css";

function PageNotFound({
  title = "Page not found",
  message = "This page doesn't exist.",
}) {
  return (
    <main className="not-found">
      <p className="not-found-code mono">404</p>
      <h1>{title}</h1>
      <p className="muted">{message}</p>
      <Link to="/" className="not-found-link">
        Back to your cases
      </Link>
    </main>
  );
}

export default PageNotFound;
