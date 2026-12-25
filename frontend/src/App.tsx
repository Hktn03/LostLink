import { useEffect } from "react";
import { Route, Routes } from "react-router";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import BrowseItems from "./pages/BrowseItems";
import ItemDetails from "./pages/ItemDetails";
import ItemForm from "./pages/ItemForm";
import MyClaims from "./pages/MyClaims";
import MyItems from "./pages/MyItems";
import Placeholder from "./pages/Placeholder";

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
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/items" element={<BrowseItems />} />
          <Route path="/items/:id" element={<ItemDetails />} />
          <Route path="/items/:id/edit" element={<ItemForm />} />
          <Route path="/report" element={<ItemForm />} />
          <Route path="/my-items" element={<MyItems />} />
          <Route path="/my-claims" element={<MyClaims />} />
          <Route path="/login" element={<Placeholder title="Login" />} />
          <Route path="/register" element={<Placeholder title="Register" />} />
          <Route
            path="*"
            element={<Placeholder title="Page not found" message="This page doesn't exist." />}
          />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
