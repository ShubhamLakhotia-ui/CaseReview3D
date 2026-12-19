// the app logo + name, used on the login page and in the top bar
function Logo() {
  return (
    <div className="logo">
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        aria-hidden="true"
      >
        <path d="M2 9V2h7M19 2h7v7M26 19v7h-7M9 26H2v-7" />
        <circle cx="14" cy="14" r="4" />
      </svg>
      <span>
        CaseReview <span className="accent">3D</span>
      </span>
    </div>
  );
}

export default Logo;
