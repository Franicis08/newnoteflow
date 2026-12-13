import { useRef, useState } from "react";
import { Link } from "react-router";
import { FiCamera, FiTrash2 } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../lib/api";
import Avatar from "../components/Avatar";

const MAX_BYTES = 3 * 1024 * 1024;

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const fileInput = useRef(null);
  const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [message, setMessage] = useState("");

  const chooseFile = async (e) => {
    const file = e.target.files?.[0]; e.target.value = "";
    if (!file) return;
    setError(""); setMessage("");
    if (!file.type.startsWith("image/")) return setError("Please choose an image file.");
    if (file.size > MAX_BYTES) return setError("The picture must be 3 MB or smaller.");
    setBusy(true);
    try { const body = new FormData(); body.append("avatar", file); const data = await apiRequest("/auth/avatar", { method: "PATCH", body }); await refreshUser(); setMessage(data.message); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  };
  const removePicture = async () => {
    setBusy(true); setError(""); setMessage("");
    try { const data = await apiRequest("/auth/avatar", { method: "DELETE" }); await refreshUser(); setMessage(data.message); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return <main className="min-h-screen bg-gray-50 px-5 py-12"><div className="mx-auto max-w-2xl rounded-3xl border border-purple-100 bg-white p-8 shadow-sm">
    <div className="flex flex-wrap items-center gap-5">
      <div className="relative"><Avatar user={user} className="h-24 w-24" textClass="text-4xl"/><button onClick={() => fileInput.current?.click()} disabled={busy} aria-label="Change profile picture" className="absolute -bottom-1 -right-1 grid h-9 w-9 place-items-center rounded-full bg-purple-700 text-white shadow hover:bg-purple-800 disabled:opacity-60"><FiCamera/></button><input ref={fileInput} type="file" accept="image/*" onChange={chooseFile} className="hidden"/></div>
      <div><h1 className="text-2xl font-bold text-gray-900">{user?.name}</h1><p className="text-gray-500">{user?.email}</p>
        <div className="mt-3 flex flex-wrap gap-2"><button onClick={() => fileInput.current?.click()} disabled={busy} className="rounded-lg bg-purple-700 px-3 py-2 text-xs font-semibold text-white hover:bg-purple-800 disabled:opacity-60">{busy ? "Uploading…" : user?.avatarUrl ? "Change picture" : "Add profile picture"}</button>{user?.avatarUrl && <button onClick={removePicture} disabled={busy} className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"><FiTrash2/> Remove</button>}</div>
        <p className="mt-2 text-xs text-gray-400">JPG, PNG or WebP, up to 3 MB.</p></div>
    </div>
    {error && <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {message && <p className="mt-5 rounded-xl bg-green-50 p-3 text-sm text-green-700">{message}</p>}
    <div className="mt-8 border-t border-gray-100 pt-6"><p className="text-sm text-gray-500">Account status</p><p className="mt-1 font-semibold text-green-700">Email verified</p><Link to="/settings" className="mt-6 inline-flex rounded-xl bg-purple-700 px-5 py-3 font-semibold text-white hover:bg-purple-800">Manage settings</Link></div>
  </div></main>;
}
