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
          <g fill="none" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round">
            <path d="M157 10h46l12 100h-70z" />
            <ellipse cx="124" cy="92" rx="15" ry="21" />
            <path d="M147 188h66l-10 102h-46z" />
            <rect x="219" y="198" width="8" height="84" rx="4" />
          </g>
          <g stroke="var(--ink)" strokeWidth="2" fill="var(--accent)" fillOpacity=".18">
            <circle cx="161" cy="138" r="20" />
            <circle cx="199" cy="138" r="20" />
            <rect x="136" y="114" width="88" height="16" rx="4" />
            <rect x="130" y="176" width="100" height="7" rx="2" />
          </g>
          <rect
            x="134"
            y="161"
            width="92"
            height="12"
            rx="4"
            fill="var(--panel)"
            stroke="var(--ink)"
            strokeWidth="2"
          />
          <path
            d="M252 161v22M240 161h24M240 183h24"
            stroke="var(--accent)"
            strokeWidth="1.5"
          />
          <text x="268" y="177" className="mono" fontSize="13" fill="var(--accent)">
            12.4 mm
          </text>
          <circle cx="172" cy="58" r="7" fill="none" stroke="var(--mark)" strokeWidth="2" />
          <path d="M179 60l44 10" stroke="var(--mark)" strokeWidth="1.5" />
          <text x="228" y="76" className="mono" fontSize="13" fill="var(--mark)">
            M1
          </text>
          <path
            d="M96 240h172"
            stroke="var(--muted)"
            strokeWidth="1.5"
            strokeDasharray="10 4 3 4"
          />
          <text x="80" y="245" className="mono" fontSize="13" fill="var(--muted)">
            A
          </text>
          <text x="274" y="245" className="mono" fontSize="13" fill="var(--muted)">
            A
          </text>
        </svg>

        <div>
          <p className="login-tagline">
            Open a case, review the 3D model and mark what needs attention, all
            in one place.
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
