import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { apiRequest } from "../../lib/api";
import { AuthShell, fieldClass, primaryButton, Message } from "./AuthStyles";

export default function ResetPassword() {
 const [params]=useSearchParams(); const navigate=useNavigate(); const [form,setForm]=useState({email:params.get("email")||"",otp:"",password:"",confirmPassword:""});
 const [error,setError]=useState(""); const [success,setSuccess]=useState(""); const [busy,setBusy]=useState(false);
 const change=e=>setForm({...form,[e.target.name]:e.target.value});
 const submit=async e=>{e.preventDefault();setError("");if(form.password!==form.confirmPassword)return setError("Passwords do not match.");setBusy(true);try{const d=await apiRequest("/auth/reset-password",{method:"POST",body:JSON.stringify({email:form.email,otp:form.otp,password:form.password})});setSuccess(d.message);setTimeout(()=>navigate("/login"),900);}catch(err){setError(err.message);}finally{setBusy(false);}};
 return <AuthShell title="Reset password" subtitle="Use the code sent to your email to choose a new password">
 <form onSubmit={submit} className="space-y-4"><Message error={error} success={success}/>
 {["email","otp","password","confirmPassword"].map((key)=><div key={key}><label className="mb-2 block text-sm font-medium capitalize text-gray-700">{key==="otp"?"Reset code":key==="confirmPassword"?"Confirm new password":key==="password"?"New password":"Email address"}</label><input className={fieldClass} type={key==="password"||key==="confirmPassword"?"password":key==="email"?"email":"text"} name={key} value={form[key]} onChange={change} required minLength={key==="password"?8:undefined} /></div>)}
 <button className={primaryButton} disabled={busy}>{busy?"Updating...":"Update password"}</button></form><p className="mt-6 text-center text-sm text-gray-500"><Link to="/login" className="text-purple-700">Back to sign in</Link></p></AuthShell>;
}
