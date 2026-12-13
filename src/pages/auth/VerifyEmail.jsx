import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../../context/AuthContext";
import { apiRequest } from "../../lib/api";
import { AuthShell, fieldClass, primaryButton, Message } from "./AuthStyles";

export default function VerifyEmail() {
  const location = useLocation(); const navigate = useNavigate(); const { verifyEmail } = useAuth();
  const [email,setEmail] = useState(location.state?.email || ""); const [otp,setOtp] = useState("");
  const [error,setError] = useState(""); const [success,setSuccess] = useState(""); const [busy,setBusy] = useState(false);
  const submit = async (e) => { e.preventDefault(); setBusy(true); setError(""); try { await verifyEmail({ email, otp }); setSuccess("Email verified. You can now sign in."); setTimeout(() => navigate("/login"), 900); } catch(err) { setError(err.message); } finally { setBusy(false); } };
  const resend = async () => { setError(""); setSuccess(""); try { const d=await apiRequest("/auth/resend-otp",{method:"POST",body:JSON.stringify({email})}); setSuccess(d.message); } catch(e) { setError(e.message); } };
  return <AuthShell title="Verify your email" subtitle="Enter the 6-digit code sent to your email address">
    <form onSubmit={submit} className="space-y-4"><Message error={error} success={success}/>
      <div><label className="mb-2 block text-sm font-medium text-gray-700">Email address</label><input className={fieldClass} type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></div>
      <div><label className="mb-2 block text-sm font-medium text-gray-700">Verification code</label><input className={`${fieldClass} text-center text-xl tracking-[0.5em]`} inputMode="numeric" maxLength="6" value={otp} onChange={e=>setOtp(e.target.value.replace(/\D/g,""))} placeholder="000000" required /></div>
      <button className={primaryButton} disabled={busy}>{busy ? "Verifying..." : "Verify email"}</button>
    </form><button onClick={resend} className="mt-4 w-full text-sm font-semibold text-purple-700 hover:underline">Resend verification code</button>
    <p className="mt-5 text-center text-sm text-gray-500"><Link to="/signup" className="text-purple-700">Back to sign up</Link></p>
  </AuthShell>;
}
