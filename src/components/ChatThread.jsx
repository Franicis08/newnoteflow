import { useEffect, useRef, useState } from "react";
import { FiSend } from "react-icons/fi";

// Shared chat window. `me` is "user" or "admin": messages from that side are shown on the right.
export default function ChatThread({ messages, me, otherLabel, onSend, placeholder = "Write a message…", emptyText = "No messages yet." }) {
  const [text, setText] = useState(""); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  const boxRef = useRef(null);
  useEffect(() => { const el = boxRef.current; if (el) el.scrollTop = el.scrollHeight; }, [messages.length]);

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true); setError("");
    try { await onSend(text.trim()); setText(""); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return <div className="flex flex-col">
    <div ref={boxRef} className="h-96 space-y-3 overflow-y-auto bg-gray-50 p-4">
      {!messages.length && <p className="grid h-full place-items-center text-center text-sm text-gray-500">{emptyText}</p>}
      {messages.map((m) => { const mine = m.from === me; return <div key={m._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
        <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${mine ? "bg-purple-700 text-white" : "border border-gray-200 bg-white text-gray-800"}`}>
          {!mine && <p className="mb-1 text-xs font-semibold text-purple-700">{otherLabel}</p>}
          <p className="whitespace-pre-wrap break-words">{m.text}</p>
          <p className={`mt-1 text-right text-[11px] ${mine ? "text-purple-100" : "text-gray-400"}`}>{new Date(m.createdAt).toLocaleString()}</p>
        </div></div>; })}
    </div>
    <form onSubmit={submit} className="border-t border-gray-100 bg-white p-4">
      {error && <p className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) submit(e); }} maxLength={2000} placeholder={placeholder} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-purple-500"/>
      <div className="mt-2 flex items-center justify-between"><span className="text-xs text-gray-400">{text.length}/2000 · Ctrl+Enter to send</span>
        <button disabled={busy || !text.trim()} className="inline-flex items-center gap-2 rounded-xl bg-purple-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-800 disabled:opacity-60"><FiSend/>{busy ? "Sending…" : "Send"}</button></div>
    </form>
  </div>;
}
