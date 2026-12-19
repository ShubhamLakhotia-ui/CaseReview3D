import { useState } from "react";
import { api, saveToken } from "../api";
import Logo from "../components/Logo";
import "./Login.css";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      saveToken(data.access_token);
      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login">
      <div className="login-side">
        <Logo />

        {/* simple drawing of the knee model with a measurement, marker and cut line */}
        <svg className="login-drawing" viewBox="0 0 360 300" aria-hidden="true">
          <g fill="none" stroke="var(--ink)" strokeWidth="2">
            <rect x="148" y="10" width="64" height="118" rx="28" />
            <rect
              x="134"
              y="120"
              width="92"
              height="30"
              rx="6"
              fill="var(--accent)"
              fillOpacity=".18"
            />
            <rect
              x="134"
              y="156"
              width="92"
              height="16"
              rx="4"
              fill="var(--accent)"
              fillOpacity=".18"
            />
            <rect x="152" y="172" width="56" height="118" rx="24" />
          </g>
          <path
            d="M250 120v52M236 120h24M236 172h24"
            stroke="var(--accent)"
            strokeWidth="1.5"
          />
          <text
            x="264"
            y="151"
            className="mono"
            fontSize="13"
            fill="var(--accent)"
          >
            12.4 mm
          </text>
          <circle
            cx="168"
            cy="62"
            r="7"
            fill="none"
            stroke="var(--mark)"
            strokeWidth="2"
          />
          <path d="M175 64l40 8" stroke="var(--mark)" strokeWidth="1.5" />
          <text
            x="220"
            y="78"
            className="mono"
            fontSize="13"
            fill="var(--mark)"
          >
            M1
          </text>
          <path
            d="M90 232h180"
            stroke="var(--muted)"
            strokeWidth="1.5"
            strokeDasharray="10 4 3 4"
          />
        </svg>

        <div>
          <p className="login-tagline">
            Open a case, review the 3D model, mark it up and measure, all in one
            place.
          </p>
          <p className="login-note mono">Demo build · made-up patients only</p>
        </div>
      </div>

      <div className="login-main">
        <form className="login-form" onSubmit={handleSubmit}>
          <div>
            <h1>Sign in</h1>
            <p className="muted">
              Use your clinician account to see your cases.
            </p>
          </div>

          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          <button type="submit" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>

          <p className="login-hint">Test logins are listed in the README.</p>
        </form>
      </div>
    </div>
  );
}

export default Login;
