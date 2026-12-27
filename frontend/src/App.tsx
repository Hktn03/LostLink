import { Navigate, Outlet, Route, Routes, useLocation } from "react-router";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { NotificationsProvider } from "./context/NotificationsContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import BrowseItems from "./pages/BrowseItems";
import ItemDetails from "./pages/ItemDetails";
import ItemForm from "./pages/ItemForm";
import MyClaims from "./pages/MyClaims";
import MyItems from "./pages/MyItems";
import Placeholder from "./pages/Placeholder";
import Login from "./pages/Login";
import Register from "./pages/Register";

function RequireLogin() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: pathname }} replace />;
  return <Outlet />;
}

function PageRoutes() {
  const { user, loading } = useAuth();
  const { state } = useLocation();
  if (loading) return <p role="status" className="py-12 text-center">Loading...</p>;
  const afterLogin = <Navigate to={state?.from ?? "/"} replace />;

  // Discard private page state when a different account signs in.
  return (
    <Routes key={user?.id ?? "guest"}>
      <Route path="/" element={<Home />} />
      <Route path="/items" element={<BrowseItems />} />
      <Route path="/items/:id" element={<ItemDetails />} />
      <Route element={<RequireLogin />}>
        <Route path="/items/:id/edit" element={<ItemForm />} />
        <Route path="/report" element={<ItemForm />} />
        <Route path="/my-items" element={<MyItems />} />
        <Route path="/my-claims" element={<MyClaims />} />
      </Route>
      <Route path="/login" element={user ? afterLogin : <Login />} />
      <Route path="/register" element={user ? afterLogin : <Register />} />
      <Route
        path="*"
        element={<Placeholder title="Page not found" message="This page doesn't exist." />}
      />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NotificationsProvider>
        <div className="flex min-h-screen flex-col">
          <Navbar />
          <main className="flex-1">
            <PageRoutes />
          </main>
          <Footer />
        </div>
      </NotificationsProvider>
    </AuthProvider>
  );
}
