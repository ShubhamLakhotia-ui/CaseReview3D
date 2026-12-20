import { Link } from "react-router";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import "./TopBar.css";

function TopBar({ user, onLogout }) {
  return (
    <header className="topbar">
      <Link to="/" className="topbar-home">
        <Logo />
      </Link>

      <div className="topbar-right">
        <ThemeToggle />
        <Link to="/profile" className="topbar-name">
          {user.full_name}
        </Link>
        <button className="topbar-button" onClick={onLogout}>
          Sign out
        </button>
      </div>
    </header>
  );
}

export default TopBar;
