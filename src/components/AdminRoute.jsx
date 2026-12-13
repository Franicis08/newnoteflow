import { Navigate } from "react-router";
import { useAuth } from "../context/AuthContext";
export default function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="grid min-h-[50vh] place-items-center text-purple-700">Loading NoteFlow...</div>;
  return user?.role === "admin" ? children : <Navigate to="/notes" replace/>;
}
