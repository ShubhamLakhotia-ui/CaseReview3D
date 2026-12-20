import { useEffect, useState } from "react";
import { api, clearToken, getToken } from "./api";
import Login from "./pages/Login";
import TopBar from "./components/TopBar";
import CaseList from "./pages/CaseList";

function App() {
  const [user, setUser] = useState(null);
  // only need to check if there's a saved token
  const [checking, setChecking] = useState(() => Boolean(getToken()));

  // on page load, check if the saved token is still valid
  useEffect(() => {
    if (!getToken()) return;

    api("/auth/me")
      .then(setUser)
      .catch(() => clearToken())
      .finally(() => setChecking(false));
  }, []);

  function logout() {
    clearToken();
    setUser(null);
  }

  if (checking) return null;

  if (!user) return <Login onLogin={setUser} />;

  return (
    <>
      <TopBar user={user} onLogout={logout} />
      <CaseList />
    </>
  );
}

export default App;
