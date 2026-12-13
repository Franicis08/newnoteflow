import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { FiMessageSquare } from "react-icons/fi";
import { apiRequest } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import ChatThread from "../components/ChatThread";

export default function Messages() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const isAdmin = user?.role === "admin";
  const load = useCallback(async () => {
    try { const data = await apiRequest("/messages"); setMessages(data.messages || []); setError(""); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { if (isAdmin) return; load(); const timer = setInterval(load, 10000); return () => clearInterval(timer); }, [load, isAdmin]);
  const send = async (text) => { await apiRequest("/messages", { method: "POST", body: JSON.stringify({ text }) }); await load(); };

  return <main className="min-h-[70vh] bg-gray-50 px-5 py-10 md:px-10"><div className="mx-auto max-w-3xl">
    <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-800"><FiMessageSquare/> MESSAGES</div>
    <h1 className="text-3xl font-bold text-gray-900">Chat with the administrator</h1>
    <p className="mt-2 text-gray-500">Ask for help or follow up on a request. The administrator’s replies appear here. Never include your password.</p>
    {isAdmin ? <p className="mt-6 rounded-xl bg-purple-50 p-4 text-sm text-purple-800">You are an administrator. Read and answer user messages from the <Link to="/admin" className="font-semibold underline">Admin Dashboard</Link>.</p>
    : <div className="mt-6 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      {error && <p className="m-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading ? <p className="p-8 text-center text-gray-500">Loading…</p> : <ChatThread messages={messages} me="user" otherLabel="Administrator" onSend={send} placeholder="Write to the administrator…" emptyText="No messages yet. Write your first message below."/>}
    </div>}
  </div></main>;
}
