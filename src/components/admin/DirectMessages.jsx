import { useCallback, useEffect, useRef, useState } from "react";
import { FiMessageSquare, FiRefreshCw } from "react-icons/fi";
import { apiRequest } from "../../lib/api";
import ChatThread from "../ChatThread";

export default function DirectMessages({ target, onTargetHandled }) {
  const [conversations, setConversations] = useState([]); const [unreadTotal, setUnreadTotal] = useState(0);
  const [selected, setSelected] = useState(null); const [messages, setMessages] = useState([]); const [error, setError] = useState("");
  const sectionRef = useRef(null);

  const loadList = useCallback(async () => {
    try { const data = await apiRequest("/admin/conversations"); setConversations(data.conversations || []); setUnreadTotal(data.unreadTotal || 0); setError(""); }
    catch (e) { setError(e.message); }
  }, []);
  const loadThread = useCallback(async (id) => {
    try { const data = await apiRequest(`/admin/conversations/${id}`); setMessages(data.messages || []); setError(""); loadList(); }
    catch (e) { setError(e.message); }
  }, [loadList]);

  useEffect(() => { loadList(); const timer = setInterval(loadList, 15000); return () => clearInterval(timer); }, [loadList]);
  useEffect(() => {
    if (!selected) return;
    setMessages([]); loadThread(selected._id);
    const timer = setInterval(() => loadThread(selected._id), 10000);
    return () => clearInterval(timer);
  }, [selected?._id, loadThread]);
  useEffect(() => { if (window.location.hash === "#user-messages") setTimeout(() => sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 150); }, []);
  useEffect(() => { if (!target) return; setSelected(target); sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); onTargetHandled?.(); }, [target]);

  const send = async (text) => { await apiRequest(`/admin/conversations/${selected._id}`, { method: "POST", body: JSON.stringify({ text }) }); await loadThread(selected._id); };

  return <section id="user-messages" ref={sectionRef} className="mt-10 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-5"><div><h2 className="flex items-center gap-2 text-xl font-bold text-gray-900"><FiMessageSquare/> User messages</h2><p className="mt-1 text-sm text-gray-500">Chat with users inside NoteFlow. To start a chat, press Message next to a user in the table below.</p></div>
      <div className="flex items-center gap-2">{unreadTotal > 0 ? <button onClick={() => { const next = conversations.find((c) => c.unread > 0); if (next) setSelected({ _id: next.user._id, name: next.user.name, email: next.user.email }); }} className="rounded-xl bg-purple-700 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-800">Open next unread ({unreadTotal})</button> : <span className="rounded-xl bg-green-50 px-3 py-2 text-xs font-semibold text-green-700">All caught up</span>}<button onClick={loadList} aria-label="Refresh messages" className="grid h-8 w-8 place-items-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50"><FiRefreshCw/></button></div></div>
    {error && <p className="m-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <div className="grid md:grid-cols-[280px_1fr]">
      <div className="max-h-[32rem] overflow-y-auto border-b border-gray-100 md:border-b-0 md:border-r">
        {!conversations.length && !selected && <p className="p-6 text-center text-sm text-gray-500">No conversations yet.</p>}
        {selected && !conversations.some((c) => String(c.user._id) === String(selected._id)) && <button className="w-full border-b border-gray-100 bg-purple-50 px-4 py-3 text-left"><p className="truncate text-sm font-semibold text-gray-900">{selected.name}</p><p className="truncate text-xs text-gray-500">New conversation</p></button>}
        {conversations.map((c) => { const active = String(selected?._id) === String(c.user._id); return <button key={c.user._id} onClick={() => setSelected({ _id: c.user._id, name: c.user.name, email: c.user.email })} className={`w-full border-b border-gray-100 px-4 py-3 text-left hover:bg-purple-50 ${active ? "bg-purple-50" : ""}`}>
          <div className="flex items-center justify-between gap-2"><p className="truncate text-sm font-semibold text-gray-900">{c.user.name}</p>{c.unread > 0 && <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">{c.unread}</span>}</div>
          <p className="truncate text-xs text-gray-500">{c.lastFrom === "admin" ? "You: " : ""}{c.lastText}</p></button>; })}
      </div>
      <div>{selected ? <><div className="border-b border-gray-100 px-5 py-3"><p className="font-semibold text-gray-900">{selected.name}</p><p className="text-xs text-gray-500">{selected.email}</p></div>
        <ChatThread messages={messages} me="admin" otherLabel={selected.name} onSend={send} placeholder={`Message ${selected.name}…`} emptyText="No messages yet. Write the first one below."/></>
        : <p className="grid min-h-[16rem] place-items-center p-8 text-center text-sm text-gray-500">Select a conversation on the left, or press Message next to a user below.</p>}</div>
    </div>
  </section>;
}
