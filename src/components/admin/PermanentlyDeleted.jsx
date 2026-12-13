import { useCallback, useEffect, useState } from "react";
import { FiRotateCcw, FiArchive } from "react-icons/fi";
import { apiRequest } from "../../lib/api";
import { useConfirm } from "../../context/ConfirmContext";

const daysLeft = (until) => Math.max(0, Math.ceil((new Date(until).getTime() - Date.now()) / 86400000));

export default function PermanentlyDeleted() {
  const { confirm } = useConfirm();
  const [notes, setNotes] = useState([]); const [error, setError] = useState(""); const [notice, setNotice] = useState(""); const [busyId, setBusyId] = useState("");
  const load = useCallback(async () => { try { const data = await apiRequest("/admin/permanently-deleted"); setNotes(data.notes || []); setError(""); } catch (e) { setError(e.message); } }, []);
  useEffect(() => { load(); const timer = setInterval(load, 60000); return () => clearInterval(timer); }, [load]);

  const restore = async (note) => {
    if (!(await confirm({ title: "Restore this note?", message: `Restore "${note.title}" to ${note.user?.name || "the user"}'s notes?` }))) return;
    setBusyId(note._id); setError(""); setNotice("");
    try { const r = await apiRequest(`/admin/permanently-deleted/${note._id}/restore`, { method: "PATCH" }); setNotice(r.message); await load(); }
    catch (e) { setError(e.message); await load(); }
    finally { setBusyId(""); }
  };

  return <section className="mt-10 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
    <div className="border-b border-gray-100 p-5"><h2 className="flex items-center gap-2 text-xl font-bold text-gray-900"><FiArchive/> Permanently deleted notes</h2><p className="mt-1 text-sm text-gray-500">Notes users deleted forever, or that left the Recycle Bin after 10 days. You can restore them for 30 days; after that they are erased for good.</p></div>
    {error && <p className="m-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {notice && <p className="m-5 rounded-xl bg-green-50 p-3 text-sm text-green-700">{notice}</p>}
    {!notes.length ? <p className="p-8 text-center text-gray-500">There are no notes waiting in the 30-day restore window.</p> : <div className="divide-y divide-gray-100">{notes.map((note) => <article key={note._id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0"><h3 className="font-bold text-gray-900">{note.title}</h3><p className="mt-1 line-clamp-2 text-sm text-gray-500">{note.content}</p><p className="mt-2 text-xs text-purple-700">{note.user?.name || "Unknown account"} · {note.user?.email || ""}</p></div>
      <div className="shrink-0 text-xs text-gray-500 sm:text-right"><p>{note.category || "Other"} · {note.permanentlyDeletedReason === "user" ? "Deleted by user" : "Recycle Bin expired"}</p><p className="mt-1">Deleted {new Date(note.permanentlyDeletedAt).toLocaleString()}</p><p className="mt-1 font-semibold text-amber-800">{daysLeft(note.restorableUntil)} day(s) left to restore</p><button onClick={() => restore(note)} disabled={busyId === note._id} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-purple-700 px-3 py-2 text-xs font-semibold text-white hover:bg-purple-800 disabled:opacity-60"><FiRotateCcw/>{busyId === note._id ? "Restoring…" : "Restore note"}</button></div>
    </article>)}</div>}
  </section>;
}
