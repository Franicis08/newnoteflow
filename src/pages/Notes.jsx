import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import { FiPlus, FiSearch, FiFileText, FiEdit2, FiTrash2, FiImage, FiX, FiCheckCircle } from "react-icons/fi";
import { apiRequest } from "../lib/api";
import { getGuestNotes, deleteGuestNote } from "../lib/noteStore";
import { useAuth } from "../context/AuthContext";

export default function Notes() {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [noteToDelete, setNoteToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(location.state?.toast || "");

  const loadNotes = async () => {
    try {
      setError("");
      if (user) {
        const data = await apiRequest("/notes");
        setNotes(data.notes || []);
      } else {
        setNotes(getGuestNotes());
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { setQuery(searchParams.get("search") || ""); }, [searchParams]);
  useEffect(() => { setLoading(true); loadNotes(); }, [user]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3000);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    if (location.state?.toast) window.history.replaceState({}, document.title);
  }, [location.state]);

  const filteredNotes = useMemo(
    () => notes.filter((note) => note.title.toLowerCase().includes(query.toLowerCase()) && (categoryFilter === "All" || (note.category || "Other") === categoryFilter)),
    [notes, query, categoryFilter]
  );

  const deleteNote = async () => {
    if (!noteToDelete) return;
    setDeleting(true);
    try {
      if (user) await apiRequest(`/notes/${noteToDelete._id}`, { method: "DELETE" });
      else deleteGuestNote(noteToDelete._id);
      setNotes((current) => current.filter((note) => note._id !== noteToDelete._id));
      setNoteToDelete(null);
      setToast(user ? "Note moved to your Recycle Bin for 10 days." : "Note deleted successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-10 md:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div><h1 className="text-3xl font-bold text-gray-900">My Notes</h1><p className="mt-2 text-gray-500">{user ? "Your notes are saved to your account." : "Guest notes are saved in this browser. Sign in to sync notes and attach images."}</p></div>
          <div className="flex flex-wrap gap-2"><Link to="/create-note" className="inline-flex items-center justify-center gap-2 rounded-xl bg-purple-700 px-5 py-3 font-semibold text-white hover:bg-purple-800"><FiPlus/> Create Note</Link>{user && <Link to="/recycle-bin" className="inline-flex items-center justify-center gap-2 rounded-xl border border-purple-200 bg-white px-5 py-3 font-semibold text-purple-700 hover:bg-purple-50"><FiTrash2/> Recycle Bin</Link>}</div>
        </div>
        {!user && <p className="mt-5 flex items-center gap-2 rounded-xl bg-purple-50 p-4 text-sm text-purple-800"><FiImage/> Image attachments are available after you sign in. <Link to="/login" className="font-bold underline">Login</Link></p>}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row"><div className="relative max-w-md flex-1"><FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"/><input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Search notes by title..." className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 outline-none focus:border-purple-500"/></div><select value={categoryFilter} onChange={e=>setCategoryFilter(e.target.value)} className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-700 outline-none focus:border-purple-500"><option value="All">All categories</option>{["Personal","Work","Study","Ideas","To-do","Other"].map(c=><option key={c}>{c}</option>)}</select></div>
        {error && <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {loading ? <p className="py-16 text-center text-gray-500">Loading notes...</p> :
          filteredNotes.length === 0 ? <div className="mt-12 rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center"><FiFileText className="mx-auto text-4xl text-purple-300"/><h2 className="mt-4 text-xl font-semibold text-gray-800">{query ? "No matching notes" : "No notes yet"}</h2><p className="mt-2 text-gray-500">{query ? "Try another title." : "Create your first note."}</p></div> :
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredNotes.map((note)=>(
              <article key={note._id} className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                {note.images?.[0]?.url ? <Link to={`/notes/${note._id}`}><img src={note.images[0].url} alt="" className="h-48 w-full object-cover"/></Link> : <div className="grid h-32 place-items-center bg-purple-50 text-purple-300"><FiFileText size={42}/></div>}
                <div className="p-5"><Link to={`/notes/${note._id}`} className="text-xl font-bold text-gray-900 hover:text-purple-700">{note.title}</Link><span className="mt-2 inline-flex rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700">{note.category || "Other"}</span><p className="mt-3 line-clamp-3 whitespace-pre-wrap text-sm leading-6 text-gray-500">{note.content}</p><div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4"><span className="text-xs text-gray-400">{new Date(note.updatedAt || note.createdAt).toLocaleDateString()}</span><div className="flex gap-2"><Link title="Edit note" to={`/notes/${note._id}/edit`} className="rounded-lg bg-purple-50 p-2 text-purple-700"><FiEdit2/></Link><button title="Delete note" onClick={()=>setNoteToDelete(note)} className="rounded-lg bg-red-50 p-2 text-red-600"><FiTrash2/></button></div></div></div>
              </article>
            ))}
          </div>}
      </div>

      {toast && <div role="status" className="fixed right-5 top-5 z-[70] flex items-center gap-3 rounded-xl bg-gray-900 px-5 py-4 text-sm font-medium text-white shadow-xl"><FiCheckCircle className="text-green-400" size={20}/>{toast}<button onClick={()=>setToast("")} aria-label="Dismiss notification" className="ml-2 text-gray-300 hover:text-white"><FiX/></button></div>}

      {noteToDelete && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" role="presentation" onClick={()=>!deleting&&setNoteToDelete(null)}>
        <section role="dialog" aria-modal="true" aria-labelledby="delete-note-title" onClick={(e)=>e.stopPropagation()} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-red-50 text-red-600"><FiTrash2 size={24}/></div>
          <h2 id="delete-note-title" className="mt-4 text-center text-xl font-bold text-gray-900">Delete this note?</h2>
          <p className="mt-2 text-center text-sm leading-6 text-gray-500">Are you sure you want to delete <span className="font-semibold text-gray-700">{noteToDelete.title}</span>? {user ? "The note will stay in your Recycle Bin for 10 days, and you can restore it during that time." : "This will remove the note from this browser."}</p>
          <div className="mt-6 flex gap-3"><button type="button" disabled={deleting} onClick={()=>setNoteToDelete(null)} className="flex-1 rounded-xl border border-gray-200 px-4 py-3 font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50">No, keep it</button><button type="button" disabled={deleting} onClick={deleteNote} className="flex-1 rounded-xl bg-red-600 px-4 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-60">{deleting?"Deleting...":"Yes, delete"}</button></div>
        </section>
      </div>}
    </main>
  );
}
