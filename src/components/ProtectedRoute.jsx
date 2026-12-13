import { Navigate, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="min-h-[50vh] grid place-items-center text-purple-700">Loading NoteFlow...</div>;
  return user ? children : <Navigate to="/login" replace state={{ from: location }} />;
}
