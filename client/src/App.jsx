import { useEffect, useState } from "react";
import Auth from "./components/Auth.jsx";
import Chat from "./components/Chat.jsx";
import api from "./services/api.js";
import "./App.css";

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkLogin = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");
        setUser(response.data);
      } catch (error) {
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkLogin();
  }, [token]);

  const handleLogin = (loggedInUser, newToken) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  if (loading) {
    return <div className="loading-screen">Loading Connectly...</div>;
  }

  return user && token ? (
    <Chat user={user} token={token} onLogout={handleLogout} />
  ) : (
    <Auth onLogin={handleLogin} />
  );
}

export default App;
