import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Schedule from "./pages/Schedule";
import MyPredictions from "./pages/MyPredictions";
import Navbar from "./components/Navbar";
import Leaderboard from "./pages/Leaderboard";
// import PredictLeagueUI from "./PredictLeagueUI"; // your homepage mockup component

// A quick placeholder homepage so you can see login/logout working end to end.
// Swap this out for your real PredictLeagueUI component once it's wired up.
function Home() {
  const { user, logout } = useAuth();
  return (
    <div style={{ minHeight: "100vh", background: "#0B0C0E", color: "#E7E7E9", padding: 40 }}>
      {user ? (
        <>
          <h1>Welcome back, {user.username}</h1>
          <p>Points: {user.points}</p>
          <button onClick={logout}>Log out</button>
        </>
      ) : (
        <>
          <h1>You're not logged in</h1>
          <a href="/login" style={{ color: "#F2B134" }}>Go to login</a>
        </>
      )}
    </div>
  );
}

export default function App() {
  return (
    // AuthProvider wraps everything so any page can call useAuth()
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/predictions" element={<MyPredictions />} />
          <Route path="/leaderboard" element={<Leaderboard />}
/>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
