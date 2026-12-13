import { useEffect, useRef, useState } from "react";
import { FiX, FiSend, FiCheckCircle } from "react-icons/fi";
import { apiRequest } from "../lib/api";
import { useAuth } from "../context/AuthContext";

const TOPICS = ["Account recovery", "Restore a deleted note", "Technical problem", "Other"];

export default function ContactModal({ onClose, initialTopic = "Account recovery" }) {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: user?.name || "", email: user?.email || "", topic: initialTopic, message: "" });
  const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [sent, setSent] = useState("");
  const firstField = useRef(null);
  const set = (key) => (e) => setForm((current) => ({ ...current, [key]: e.target.value }));

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    firstField.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError("");
    try { const data = await apiRequest("/support", { method: "POST", body: JSON.stringify(form) }); setSent(data.message); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  const input = "mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-purple-500 disabled:bg-gray-50 disabled:text-gray-500";
  return <div className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-black/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
    <div role="dialog" aria-modal="true" aria-labelledby="contact-title" className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
      <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 text-xl text-gray-400 hover:text-gray-700"><FiX/></button>
      {sent ? <div className="py-8 text-center"><FiCheckCircle className="mx-auto text-5xl text-green-600"/><h2 id="contact-title" className="mt-4 text-xl font-bold text-gray-900">Message sent</h2><p className="mt-2 text-sm text-gray-600">{sent}</p><button onClick={onClose} className="mt-6 rounded-xl bg-purple-700 px-6 py-3 font-semibold text-white hover:bg-purple-800">Close</button></div>
      : <form onSubmit={submit}>
        <h2 id="contact-title" className="text-xl font-bold text-gray-900">Contact the administrator</h2>
        <p className="mt-1 text-sm text-gray-500">Locked out, lost a note, or something not working? Tell us and we will reply by email.</p>
        {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <label className="mt-5 block text-sm font-medium text-gray-700" htmlFor="c-name">Your name</label>
        <input id="c-name" ref={firstField} className={input} value={form.name} onChange={set("name")} disabled={!!user} minLength={2} maxLength={80} required/>
        <label className="mt-4 block text-sm font-medium text-gray-700" htmlFor="c-email">Email to reply to</label>
        <input id="c-email" type="email" className={input} value={form.email} onChange={set("email")} disabled={!!user} maxLength={254} required/>
        <label className="mt-4 block text-sm font-medium text-gray-700" htmlFor="c-topic">What do you need help with?</label>
        <select id="c-topic" className={input} value={form.topic} onChange={set("topic")}>{TOPICS.map((t) => <option key={t}>{t}</option>)}</select>
        <label className="mt-4 block text-sm font-medium text-gray-700" htmlFor="c-message">Message</label>
        <textarea id="c-message" rows={5} className={input} value={form.message} onChange={set("message")} minLength={10} maxLength={2000} placeholder="Describe the problem. Never include your password." required/>
        <p className="mt-1 text-right text-xs text-gray-400">{form.message.length}/2000</p>
        <button disabled={busy} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-purple-700 px-5 py-3 font-semibold text-white hover:bg-purple-800 disabled:opacity-60"><FiSend/>{busy ? "Sending…" : "Send message"}</button>
      </form>}
    </div>
  </div>;
}
