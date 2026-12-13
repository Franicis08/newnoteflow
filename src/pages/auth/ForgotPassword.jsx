import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { apiRequest } from "../../lib/api";
import { AuthShell, fieldClass, primaryButton, Message } from "./AuthStyles";

export default function ForgotPassword() {
  const navigate=useNavigate(); const [email,setEmail]=useState(""); const [error,setError]=useState(""); const [success,setSuccess]=useState(""); const [busy,setBusy]=useState(false);
  const submit=async(e)=>{e.preventDefault();setBusy(true);setError("");setSuccess("");try{const d=await apiRequest("/auth/forgot-password",{method:"POST",body:JSON.stringify({email})});setSuccess(d.message);navigate(`/reset-password?email=${encodeURIComponent(email)}`, { state: { notice: d.message } });}catch(err){setError(err.message);}finally{setBusy(false);}};
  return <AuthShell title="Forgot your password?" subtitle="We'll send a reset code to your registered email">
    <form onSubmit={submit} className="space-y-4"><Message error={error} success={success}/><div><label className="mb-2 block text-sm font-medium text-gray-700">Email address</label><input className={fieldClass} type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required /></div><button className={primaryButton} disabled={busy}>{busy?"Sending...":"Send reset code"}</button></form>
    <p className="mt-6 text-center text-sm text-gray-500"><Link to="/login" className="font-semibold text-purple-700">Back to sign in</Link></p>
  </AuthShell>;
}
