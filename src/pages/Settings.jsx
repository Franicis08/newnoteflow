import { useState } from "react";
import { apiRequest } from "../lib/api";
import { useAuth } from "../context/AuthContext";

export default function Settings() {
  const { user, refreshUser } = useAuth();
  const [name,setName]=useState(user?.name||""); const [currentPassword,setCurrentPassword]=useState(""); const [newPassword,setNewPassword]=useState("");
  const [message,setMessage]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  const saveProfile=async(e)=>{e.preventDefault();setBusy(true);setError("");setMessage("");try{await apiRequest("/auth/profile",{method:"PATCH",body:JSON.stringify({name})});await refreshUser();setMessage("Profile updated successfully.");}catch(err){setError(err.message);}finally{setBusy(false);}};
  const changePassword=async(e)=>{e.preventDefault();setBusy(true);setError("");setMessage("");try{const d=await apiRequest("/auth/change-password",{method:"PATCH",body:JSON.stringify({currentPassword,newPassword})});setMessage(d.message);setCurrentPassword("");setNewPassword("");}catch(err){setError(err.message);}finally{setBusy(false);}};
  return <main className="min-h-screen bg-gray-50 px-5 py-10"><div className="mx-auto max-w-3xl"><h1 className="text-3xl font-bold text-gray-900">Settings</h1><p className="mt-2 text-gray-500">Manage your NoteFlow account and security.</p>
    {(error||message)&&<p className={`mt-5 rounded-xl p-3 text-sm ${error?"bg-red-50 text-red-700":"bg-green-50 text-green-700"}`}>{error||message}</p>}
    <form onSubmit={saveProfile} className="mt-7 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"><h2 className="text-lg font-semibold">Personal information</h2><label className="mt-5 block text-sm font-medium text-gray-700">Full name</label><input className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-purple-500" value={name} onChange={e=>setName(e.target.value)} required/><label className="mt-5 block text-sm font-medium text-gray-700">Email address</label><input className="mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-500" value={user?.email||""} disabled/><button disabled={busy} className="mt-5 rounded-xl bg-purple-700 px-5 py-3 font-semibold text-white hover:bg-purple-800">Save profile</button></form>
    <form onSubmit={changePassword} className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"><h2 className="text-lg font-semibold">Change password</h2>{[["currentPassword","Current password"],["newPassword","New password"]].map(([key,label])=><div key={key}><label className="mt-5 block text-sm font-medium text-gray-700">{label}</label><input type="password" className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-purple-500" value={key==="currentPassword"?currentPassword:newPassword} onChange={e=>key==="currentPassword"?setCurrentPassword(e.target.value):setNewPassword(e.target.value)} minLength={key==="newPassword"?8:undefined} required/></div>)}<button disabled={busy} className="mt-5 rounded-xl bg-purple-700 px-5 py-3 font-semibold text-white hover:bg-purple-800">Update password</button></form>
  </div></main>;
}
