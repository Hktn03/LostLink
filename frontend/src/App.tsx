import { useEffect } from "react";
import { Route, Routes } from "react-router";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import BrowseItems from "./pages/BrowseItems";
import Placeholder from "./pages/Placeholder";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { AuthProvider } from "./context/AuthContext";

export default function App() {
  useEffect(() => {
    async function checkHealth() {
      try {
        const response = await fetch("/api/health");
        if (!response.ok) {
          console.warn("LostLink API health check returned HTTP", response.status);
          return;
        }

        const health = await response.json();
        if (health?.status !== "ok") {
          console.warn("Unexpected health status from the LostLink API.");
        }
      } catch (error) {
        console.warn("Could not fetch or read the LostLink API health response.", error);
      }
    }

    checkHealth();
  }, []);

  return (
    <AuthProvider>
      <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/items" element={<BrowseItems />} />
          <Route path="/report" element={<Placeholder title="Report Item" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="*"
            element={<Placeholder title="Page not found" message="This page doesn't exist." />}
          />
        </Routes>
      </main>
      <Footer />
      </div>
    </AuthProvider>
  );
}
