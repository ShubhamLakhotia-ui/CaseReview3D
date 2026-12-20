import { useEffect, useState } from "react";
import { Route, Routes, useNavigate } from "react-router";
import { api, clearToken, getToken } from "./api";
import TopBar from "./components/TopBar";
import CaseList from "./pages/CaseList";
import CaseReview from "./pages/CaseReview";
import Login from "./pages/Login";
import PageNotFound from "./pages/PageNotFound";
import Profile from "./pages/Profile";

function App() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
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
    navigate("/");
  }

  function login(loggedInUser) {
    setUser(loggedInUser);
    navigate("/");
  }

  if (checking) return null;

  if (!user) return <Login onLogin={login} />;

  return (
    <>
      <TopBar user={user} onLogout={logout} />
      <Routes>
        <Route path="/" element={<CaseList />} />
        <Route path="/cases/:id" element={<CaseReview />} />
        <Route path="/profile" element={<Profile user={user} onUpdate={setUser} />} />
        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </>
  );
}

export default App;
