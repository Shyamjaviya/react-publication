import { Routes, Route, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import LoginPage from "./components/LoginPage";
import Home from "./components/Home";
import CreatePublication from "./components/CreatePublication";
import ShowPublication from "./components/ShowPublication";
import EditPublication from "./components/EditPublication";
import SignupPage from "./components/SignupPage";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    if (savedToken) {
      setToken(savedToken);
      setIsLoggedIn(true);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setIsLoggedIn(false);
  };

  return (
    <div className="container">
      <h1>App Page</h1>

      {isLoggedIn && (
        <nav className="mb-3">
          <Link to="/" >Home</Link> | 
          <Link to="/create">Create Publication</Link> 
        </nav>
      )}

      <Routes>
        {!isLoggedIn && (
          <>
            <Route
              path="/login"
              element={
                <LoginPage
                  onLogin={(tokenFromLogin) => {
                    setToken(tokenFromLogin);
                    setIsLoggedIn(true);
                  }}
                />
              }
            />
            <Route path="/signup" element={<SignupPage />} />
            <Route
              path="*"
              element={
                <LoginPage
                  onLogin={(tokenFromLogin) => {
                    setToken(tokenFromLogin);
                    setIsLoggedIn(true);
                  }}
                />
              }
            />
          </>
        )}

        {isLoggedIn && (
          <>
            <Route
              path="/"
              element={<Home token={token} onLogout={handleLogout} />}
            />
            <Route path="/create" element={<CreatePublication token={token} />} />
            <Route path="/show/:id" element={<ShowPublication token={token} />} />
            <Route path="/edit/:id" element={<EditPublication token={token} />} />
          </>
        )}
      </Routes>

      {!isLoggedIn && (
        <div className="text-center mt-3">
          <span>Don't have an account? </span>
          <Link to="/signup">Sign Up</Link>
        </div>
      )}
    </div>
  );
}

export default App;
