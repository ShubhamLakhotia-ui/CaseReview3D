import { useState } from "react";

function ThemeToggle() {
  const [dark, setDark] = useState(localStorage.getItem("theme") === "dark");

  function toggle() {
    const theme = dark ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
    setDark(!dark);
  }

  return (
    <button className="topbar-button" onClick={toggle}>
      {dark ? "Light mode" : "Dark mode"}
    </button>
  );
}

export default ThemeToggle;
