import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../../context/AuthContext";
import { AuthShell, fieldClass, primaryButton, Message } from "./AuthStyles";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setError(""); setBusy(true);
    try { await login(form); navigate(location.state?.from?.pathname || "/notes", { replace: true }); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };
  return <AuthShell title="Welcome back" subtitle="Sign in to continue to your NoteFlow workspace">
    <form onSubmit={submit} className="space-y-4">
      <Message error={error} />
      <div><label className="mb-2 block text-sm font-medium text-gray-700">Email address</label><input className={fieldClass} type="email" name="email" value={form.email} onChange={update} placeholder="you@example.com" required /></div>
      <div><div className="mb-2 flex justify-between"><label className="text-sm font-medium text-gray-700">Password</label><Link className="text-sm font-semibold text-purple-700 hover:underline" to="/forgot-password">Forgot password?</Link></div><input className={fieldClass} type="password" name="password" value={form.password} onChange={update} placeholder="Enter your password" required /></div>
      <button className={primaryButton} disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button>
    </form>
    <p className="mt-6 text-center text-sm text-gray-500">Don't have an account? <Link className="font-semibold text-purple-700 hover:underline" to="/signup">Create one</Link></p>
  </AuthShell>;
}
