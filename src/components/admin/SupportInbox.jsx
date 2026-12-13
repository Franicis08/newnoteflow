import { useCallback, useEffect, useState } from "react";
import { FiMail, FiCheck, FiRotateCcw, FiTrash2, FiSend } from "react-icons/fi";
import { apiRequest } from "../../lib/api";
import { useConfirm } from "../../context/ConfirmContext";

export default function SupportInbox() {
  const { confirm } = useConfirm();
  const [messages, setMessages] = useState([]); const [openCount, setOpenCount] = useState(0);
  const [error, setError] = useState(""); const [notice, setNotice] = useState("");
  const [replyingId, setReplyingId] = useState(""); const [replyText, setReplyText] = useState(""); const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    try { const data = await apiRequest("/admin/messages"); setMessages(data.messages || []); setOpenCount(data.openCount || 0); setError(""); }
    catch (e) { setError(e.message); }
  }, []);
  useEffect(() => { load(); const timer = setInterval(load, 30000); return () => clearInterval(timer); }, [load]);

  const run = async (id, fn) => { setBusyId(id); setError(""); setNotice(""); try { await fn(); await load(); } catch (e) { setError(e.message); } finally { setBusyId(""); } };
  const sendReply = (msg) => run(msg._id, async () => { const r = await apiRequest(`/admin/messages/${msg._id}/reply`, { method: "POST", body: JSON.stringify({ text: replyText }) }); setNotice(r.message); setReplyingId(""); setReplyText(""); });
  const setStatus = (msg, status) => run(msg._id, () => apiRequest(`/admin/messages/${msg._id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }));
  const remove = async (msg) => { if (await confirm({ title: "Delete this message?", message: `Delete this message from ${msg.name}?`, danger: true })) run(msg._id, () => apiRequest(`/admin/messages/${msg._id}`, { method: "DELETE" })); };

  return <section className="mt-10 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-5"><div><h2 className="flex items-center gap-2 text-xl font-bold text-gray-900"><FiMail/> Support messages</h2><p className="mt-1 text-sm text-gray-500">Messages sent from the footer. Replies are emailed to the sender.</p></div><span className={`rounded-full px-3 py-1 text-xs font-bold ${openCount ? "bg-amber-50 text-amber-800" : "bg-green-50 text-green-700"}`}>{openCount} open</span></div>
    {error && <p className="m-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {notice && <p className="m-5 rounded-xl bg-green-50 p-3 text-sm text-green-700">{notice}</p>}
    {!messages.length ? <p className="p-8 text-center text-gray-500">No support messages yet.</p> : <div className="divide-y divide-gray-100">{messages.map((msg) => <article key={msg._id} className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-2"><div><p className="font-semibold text-gray-900">{msg.name} <span className="font-normal text-gray-500">· {msg.email}</span>{msg.user && <span className="ml-2 rounded-full bg-purple-50 px-2 py-0.5 text-xs font-semibold text-purple-700">Registered user</span>}</p><p className="mt-1 text-xs text-gray-500">{msg.topic} · {new Date(msg.createdAt).toLocaleString()}</p></div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${msg.status === "open" ? "bg-amber-50 text-amber-800" : "bg-green-50 text-green-700"}`}>{msg.status === "open" ? "Open" : "Resolved"}</span></div>
      <p className="mt-3 whitespace-pre-wrap text-sm text-gray-700">{msg.message}</p>
      {msg.reply?.text && <div className="mt-3 rounded-xl bg-purple-50 p-3 text-sm text-gray-700"><p className="text-xs font-semibold text-purple-700">Your reply · {new Date(msg.reply.sentAt).toLocaleString()}</p><p className="mt-1 whitespace-pre-wrap">{msg.reply.text}</p></div>}
      {replyingId === msg._id ? <div className="mt-3"><textarea rows={4} value={replyText} onChange={(e) => setReplyText(e.target.value)} maxLength={2000} placeholder={`Reply to ${msg.name}. This is sent to ${msg.email}.`} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-purple-500"/><div className="mt-2 flex gap-2"><button onClick={() => sendReply(msg)} disabled={busyId === msg._id || !replyText.trim()} className="inline-flex items-center gap-2 rounded-lg bg-purple-700 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-800 disabled:opacity-60"><FiSend/>{busyId === msg._id ? "Sending…" : "Send reply"}</button><button onClick={() => { setReplyingId(""); setReplyText(""); }} className="rounded-lg border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50">Cancel</button></div></div>
      : <div className="mt-3 flex flex-wrap gap-2"><button onClick={() => { setReplyingId(msg._id); setReplyText(""); }} className="inline-flex items-center gap-2 rounded-lg bg-purple-700 px-3 py-2 text-xs font-semibold text-white hover:bg-purple-800"><FiSend/> Reply by email</button>{msg.status === "open" ? <button onClick={() => setStatus(msg, "resolved")} disabled={busyId === msg._id} className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"><FiCheck/> Mark resolved</button> : <button onClick={() => setStatus(msg, "open")} disabled={busyId === msg._id} className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"><FiRotateCcw/> Reopen</button>}<button onClick={() => remove(msg)} disabled={busyId === msg._id} className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"><FiTrash2/> Delete</button></div>}
    </article>)}</div>}
  </section>;
}
