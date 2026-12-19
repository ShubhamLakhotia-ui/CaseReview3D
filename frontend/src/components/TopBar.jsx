import Logo from "./Logo";
import "./TopBar.css";
import ThemeToggle from "./ThemeToggle";
// top bar for all logged in pages
function TopBar({ user, onLogout }) {
  return (
    <header className="topbar">
      <Logo />

      <div className="topbar-right">
        <ThemeToggle />
        <span className="topbar-name">{user.full_name}</span>
        <button className="topbar-button" onClick={onLogout}>
          Sign out
        </button>
      </div>
    </header>
  );
}

export default TopBar;
