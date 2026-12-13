import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { FiFeather, FiLifeBuoy } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import ContactModal from "./ContactModal";

export default function Footer() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false); const navigate = useNavigate();
  const link = "text-sm text-gray-500 hover:text-purple-700";
  return <footer className="border-t border-gray-100 bg-white">
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-10 md:flex-row md:items-start md:justify-between md:px-8">
      <div className="max-w-sm"><div className="flex items-center gap-2 text-xl font-bold text-purple-800"><FiFeather/> NoteFlow</div><p className="mt-3 text-sm text-gray-500">Capture, organise and keep your notes safe.</p></div>
      <nav className="flex flex-col gap-2" aria-label="Footer"><Link to="/" className={link}>Home</Link><Link to="/notes" className={link}>My Notes</Link>{user ? <><Link to="/recycle-bin" className={link}>Recycle Bin</Link><Link to="/settings" className={link}>Settings</Link></> : <><Link to="/login" className={link}>Login</Link><Link to="/signup" className={link}>Sign up</Link></>}</nav>
      <div className="max-w-xs"><p className="font-semibold text-gray-800">Need help?</p><p className="mt-2 text-sm text-gray-500">Can't sign in or lost a note? Send a message to the administrator.</p><button onClick={() => (user && user.role !== "admin" ? navigate("/messages") : setOpen(true))} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-purple-700 px-5 py-3 text-sm font-semibold text-white hover:bg-purple-800"><FiLifeBuoy/> Contact admin</button></div>
    </div>
    <div className="border-t border-gray-100 px-5 py-4 text-center text-xs text-gray-400">© {new Date().getFullYear()} NoteFlow. All rights reserved.</div>
    {open && <ContactModal onClose={() => setOpen(false)}/>}
  </footer>;
}
