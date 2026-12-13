import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { FiArrowLeft, FiSave, FiImage, FiX } from "react-icons/fi";
import { apiRequest } from "../lib/api";
import { getGuestNote, updateGuestNote } from "../lib/noteStore";
import { useAuth } from "../context/AuthContext";

export default function EditNote() {
  const { id } = useParams(); const navigate = useNavigate(); const { user } = useAuth();
  const [note,setNote] = useState(null); const [title,setTitle] = useState(""); const [content,setContent] = useState(""); const [category,setCategory] = useState("Other");
  const [newFiles,setNewFiles] = useState([]); const [removeIds,setRemoveIds] = useState([]); const [error,setError] = useState(""); const [busy,setBusy] = useState(false);
  useEffect(() => {
    const load = async () => {
      try {
        const found = user ? (await apiRequest(`/notes/${id}`)).note : getGuestNote(id);
        if (!found) throw new Error("Note not found.");
        setNote(found); setTitle(found.title); setContent(found.content); setCategory(found.category || "Other");
      } catch (err) { setError(err.message); }
    };
    load();
  }, [id,user]);
  const existingImages = (note?.images || []).filter(img=>!removeIds.includes(img.publicId));
  const addFiles = (e) => {
    if (!user) { setError("Please sign in to attach images."); e.target.value=""; return; }
    const chosen=Array.from(e.target.files||[]); const valid=chosen.filter(f=>f.type.startsWith("image/")&&f.size<=3*1024*1024);
    if(valid.length!==chosen.length)setError("Only images up to 3MB each are accepted.");
    setNewFiles(current=>[...current,...valid].slice(0,5-existingImages.length)); e.target.value="";
  };
  const submit=async(e)=>{
    e.preventDefault(); setError("");
    if(!title.trim()||!content.trim())return setError("Title and content are required.");
    try {
      setBusy(true);
      if (user) {
        const form=new FormData(); form.append("title",title.trim()); form.append("content",content.trim()); form.append("category",category);
        form.append("removeImageIds",JSON.stringify(removeIds)); newFiles.forEach(f=>form.append("images",f));
        await apiRequest(`/notes/${id}`,{method:"PATCH",body:form});
      } else updateGuestNote(id,{title,content,category});
      navigate(`/notes/${id}`);
    } catch(err){setError(err.message);} finally{setBusy(false);}
  };
  if(!note && !error)return <p className="p-12 text-center text-gray-500">Loading note...</p>;
  if(!note)return <main className="min-h-screen bg-gray-50 p-10 text-center"><p className="text-red-600">{error||"Note not found."}</p><Link to="/notes" className="mt-4 inline-block text-purple-700">Back to notes</Link></main>;
  return <main className="min-h-screen bg-gray-50 px-5 py-10 md:px-10"><div className="mx-auto max-w-4xl"><Link to={`/notes/${id}`} className="mb-7 inline-flex items-center gap-2 text-gray-500 hover:text-purple-700"><FiArrowLeft/> Back to Note</Link><h1 className="text-3xl font-bold text-gray-900">Edit Note</h1>
    <form onSubmit={submit} className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm md:p-9">
      <label className="mb-2 block font-semibold text-gray-700">Note Title</label><input value={title} onChange={e=>setTitle(e.target.value)} className="mb-6 w-full rounded-xl border border-gray-200 px-4 py-4 outline-none focus:border-purple-500"/>
      <label className="mb-2 block font-semibold text-gray-700">Category</label><select value={category} onChange={e=>setCategory(e.target.value)} className="mb-6 w-full rounded-xl border border-gray-200 bg-white px-4 py-4 outline-none focus:border-purple-500">{["Personal","Work","Study","Ideas","To-do","Other"].map(item=><option key={item} value={item}>{item}</option>)}</select>
      <label className="mb-2 block font-semibold text-gray-700">Note Content</label><textarea rows={12} value={content} onChange={e=>setContent(e.target.value)} className="mb-7 w-full rounded-xl border border-gray-200 px-4 py-4 outline-none focus:border-purple-500"/>
      {user && <><label className="mb-3 block font-semibold text-gray-700"><FiImage className="mr-2 inline"/> Images</label><div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">{existingImages.map(img=><div key={img.publicId} className="relative"><img src={img.url} alt="" className="h-36 w-full rounded-xl object-cover"/><button type="button" onClick={()=>setRemoveIds(ids=>[...ids,img.publicId])} className="absolute right-2 top-2 rounded-lg bg-red-600 p-2 text-white"><FiX/></button></div>)}</div><input type="file" accept="image/*" multiple onChange={addFiles} className="w-full rounded-xl border border-dashed border-gray-300 p-4 text-sm"/>{newFiles.map((f,i)=><p key={`${f.name}-${i}`} className="mt-2 text-sm text-gray-500">{f.name}</p>)}</>}
      {!user && <p className="rounded-xl bg-purple-50 p-4 text-sm text-purple-800">Image attachments are available after you sign in.</p>}
      {error&&<p className="mt-5 text-sm text-red-600">{error}</p>}
      <div className="mt-8 flex justify-end gap-3 border-t border-gray-100 pt-6"><Link to={`/notes/${id}`} className="rounded-xl border border-gray-200 px-5 py-3 text-gray-600">Cancel</Link><button disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-purple-700 px-6 py-3 font-semibold text-white disabled:opacity-60"><FiSave/>{busy?"Saving...":"Save Changes"}</button></div>
    </form>
  </div></main>;
}
