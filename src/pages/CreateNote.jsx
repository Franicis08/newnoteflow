import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { FiArrowLeft, FiImage, FiSave, FiX } from "react-icons/fi";
import { apiRequest } from "../lib/api";
import { createGuestNote } from "../lib/noteStore";
import { useAuth } from "../context/AuthContext";

export default function CreateNote() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [title,setTitle] = useState("");
  const [content,setContent] = useState("");
  const [category,setCategory] = useState("Personal");
  const [files,setFiles] = useState([]);
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  const handleFiles = (event) => {
    if (!user) { setError("Please sign in to attach images."); event.target.value = ""; return; }
    const selected = Array.from(event.target.files || []);
    const valid = selected.filter((file) => file.type.startsWith("image/") && file.size <= 3*1024*1024);
    if (valid.length !== selected.length) setError("Only images up to 3MB each are accepted.");
    setFiles((current)=>[...current,...valid].slice(0,5));
    event.target.value = "";
  };
  const submit = async (event) => {
    event.preventDefault(); setError("");
    if (!title.trim() || !content.trim()) return setError("Please enter a title and note content.");
    try {
      setBusy(true);
      if (user) {
        const form = new FormData();
        form.append("title",title.trim()); form.append("content",content.trim()); form.append("category",category);
        files.forEach((file)=>form.append("images",file));
        await apiRequest("/notes",{method:"POST",body:form});
      } else {
        createGuestNote({ title, content, category });
      }
      navigate("/notes");
    } catch(err) { setError(err.message); }
    finally { setBusy(false); }
  };
  return <main className="min-h-screen bg-gray-50 px-5 py-10 md:px-10"><div className="mx-auto max-w-4xl">
    <Link to="/notes" className="mb-7 inline-flex items-center gap-2 text-gray-500 hover:text-purple-700"><FiArrowLeft/> Back to Notes</Link>
    <h1 className="text-3xl font-bold text-gray-900">Create a Note</h1><p className="mt-2 text-gray-500">{user ? "Your note will be saved to your account." : "Your note will be saved in this browser. Sign in to sync notes and attach images."}</p>
    <form onSubmit={submit} className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm md:p-9">
      <label className="mb-2 block font-semibold text-gray-700">Note Title</label><input value={title} onChange={e=>setTitle(e.target.value)} maxLength={180} placeholder="Enter note title..." className="mb-6 w-full rounded-xl border border-gray-200 px-4 py-4 outline-none focus:border-purple-500"/>
      <label className="mb-2 block font-semibold text-gray-700">Category</label><select value={category} onChange={e=>setCategory(e.target.value)} className="mb-6 w-full rounded-xl border border-gray-200 bg-white px-4 py-4 outline-none focus:border-purple-500">{["Personal","Work","Study","Ideas","To-do","Other"].map(item=><option key={item} value={item}>{item}</option>)}</select>
      <label className="mb-2 block font-semibold text-gray-700">Note Content</label><textarea value={content} onChange={e=>setContent(e.target.value)} rows={12} placeholder="Write your note..." className="mb-7 w-full resize-y rounded-xl border border-gray-200 px-4 py-4 outline-none focus:border-purple-500"/>
      {user ? <><label className="mb-3 block font-semibold text-gray-700"><FiImage className="mr-2 inline text-purple-600"/> Attach images (up to 5)</label><input type="file" accept="image/*" multiple onChange={handleFiles} className="block w-full rounded-xl border border-dashed border-gray-300 p-4 text-sm"/>{files.length>0 && <div className="mt-4 flex flex-wrap gap-3">{files.map((file,index)=><div key={`${file.name}-${index}`} className="flex items-center gap-2 rounded-lg bg-purple-50 px-3 py-2 text-sm text-purple-800"><span className="max-w-48 truncate">{file.name}</span><button type="button" onClick={()=>setFiles(current=>current.filter((_,i)=>i!==index))}><FiX/></button></div>)}</div>}</> : <p className="rounded-xl bg-purple-50 p-4 text-sm text-purple-800"> <FiImage className="mr-2 inline"/> Image attachments are locked. <Link to="/login" className="font-semibold underline">Sign in</Link> to use this feature.</p>}
      {error && <p className="mt-5 text-sm text-red-600">{error}</p>}
      <div className="mt-8 flex justify-end gap-3 border-t border-gray-100 pt-6"><Link to="/notes" className="rounded-xl border border-gray-200 px-5 py-3 text-gray-600">Cancel</Link><button disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-purple-700 px-6 py-3 font-semibold text-white hover:bg-purple-800 disabled:opacity-60"><FiSave/>{busy?"Saving...":"Save Note"}</button></div>
    </form>
  </div></main>;
}
