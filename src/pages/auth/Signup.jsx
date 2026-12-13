import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../context/AuthContext";
import { AuthShell, fieldClass, primaryButton, Message } from "./AuthStyles";

export default function Signup() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const { register } = useAuth(); const navigate = useNavigate();
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setError("");
    if (form.password !== form.confirmPassword) return setError("Passwords do not match.");
    setBusy(true);
    try { await register({ name: form.name, email: form.email, password: form.password }); navigate("/verify-email", { state: { email: form.email } }); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };
  return <AuthShell title="Create your account" subtitle="Save your thoughts securely with NoteFlow">
    <form onSubmit={submit} className="space-y-4"><Message error={error} />
      <div><label className="mb-2 block text-sm font-medium text-gray-700">Full name</label><input className={fieldClass} name="name" value={form.name} onChange={update} placeholder="Your name" required minLength="2" /></div>
      <div><label className="mb-2 block text-sm font-medium text-gray-700">Email address</label><input className={fieldClass} type="email" name="email" value={form.email} onChange={update} placeholder="you@example.com" required /></div>
      <div><label className="mb-2 block text-sm font-medium text-gray-700">Password</label><input className={fieldClass} type="password" name="password" value={form.password} onChange={update} placeholder="At least 8 characters" minLength="8" required /></div>
      <div><label className="mb-2 block text-sm font-medium text-gray-700">Confirm password</label><input className={fieldClass} type="password" name="confirmPassword" value={form.confirmPassword} onChange={update} placeholder="Repeat your password" required /></div>
      <button className={primaryButton} disabled={busy}>{busy ? "Creating account..." : "Create account"}</button>
    </form><p className="mt-6 text-center text-sm text-gray-500">Already registered? <Link className="font-semibold text-purple-700 hover:underline" to="/login">Sign in</Link></p>
  </AuthShell>;
}
