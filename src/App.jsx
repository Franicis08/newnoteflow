import { Routes, Route, useLocation } from "react-router";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Notes from "./pages/Notes";
import CreateNote from "./pages/CreateNote";
import EditNote from "./pages/EditNote";
import NoteDetails from "./pages/NoteDetails";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import VerifyEmail from "./pages/auth/VerifyEmail";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import RecycleBin from "./pages/RecycleBin";
import AdminDashboard from "./pages/AdminDashboard";
import Messages from "./pages/Messages";
import MessageCard from "./components/MessageCard";

function App() {
  const { pathname } = useLocation();
  return <><Navbar/><MessageCard/><Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/login" element={<Login/>}/>
    <Route path="/signup" element={<Signup/>}/>
    <Route path="/verify-email" element={<VerifyEmail/>}/>
    <Route path="/forgot-password" element={<ForgotPassword/>}/>
    <Route path="/reset-password" element={<ResetPassword/>}/>
    <Route path="/notes" element={<Notes/>}/>
    <Route path="/recycle-bin" element={<ProtectedRoute><RecycleBin/></ProtectedRoute>}/>
    <Route path="/admin" element={<AdminRoute><AdminDashboard/></AdminRoute>}/>
    <Route path="/messages" element={<ProtectedRoute><Messages/></ProtectedRoute>}/>
    <Route path="/create-note" element={<CreateNote/>}/>
    <Route path="/notes/:id/edit" element={<EditNote/>}/>
    <Route path="/notes/:id" element={<NoteDetails/>}/>
    <Route path="/profile" element={<ProtectedRoute><Profile/></ProtectedRoute>}/>
    <Route path="/settings" element={<ProtectedRoute><Settings/></ProtectedRoute>}/>
  </Routes>{!pathname.startsWith("/admin") && <Footer/>}</>;
}
export default App;
