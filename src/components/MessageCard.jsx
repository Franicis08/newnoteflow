import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { FiMessageSquare, FiArrowRight } from "react-icons/fi";
import { apiRequest } from "../lib/api";
import { useAuth } from "../context/AuthContext";

// A clickable card that appears under the navbar while there are unread messages.
export default function MessageCard() {
  const { user } = useAuth(); const { pathname } = useLocation(); const navigate = useNavigate();
  const [info, setInfo] = useState({ unread: 0, users: 0, latest: null });
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (!user) { setInfo({ unread: 0, users: 0, latest: null }); return; }
    const check = () => apiRequest("/messages/unread").then(setInfo).catch(() => {});
    check(); const timer = setInterval(check, 20000);
    return () => clearInterval(timer);
  }, [user?.id, pathname]);

  if (!user || info.unread < 1) return null;
  if (!isAdmin && pathname === "/messages") return null;

  const open = () => {
    if (!isAdmin) return navigate("/messages");
    if (pathname.startsWith("/admin")) document.getElementById("user-messages")?.scrollIntoView({ behavior: "smooth", block: "start" });
    else navigate("/admin#user-messages");
  };
  const title = isAdmin
    ? `${info.unread} unread message${info.unread > 1 ? "s" : ""} from ${info.users} user${info.users > 1 ? "s" : ""}`
    : `${info.unread} new message${info.unread > 1 ? "s" : ""} from the Administrator`;
  const preview = info.latest ? `${isAdmin && info.latest.from ? `${info.latest.from}: ` : ""}${info.latest.text}` : "";

  return <div className="mx-auto max-w-7xl px-5 pt-4 md:px-8">
    <button type="button" onClick={open} className="flex w-full items-center gap-4 rounded-2xl border border-purple-200 bg-purple-50 p-4 text-left shadow-sm transition hover:border-purple-400 hover:shadow-md">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-purple-700 text-xl text-white"><FiMessageSquare/></span>
      <span className="min-w-0 flex-1"><span className="block font-semibold text-gray-900">{title}</span>{preview && <span className="mt-0.5 block truncate text-sm text-gray-600">{preview}</span>}</span>
      <span className="hidden shrink-0 items-center gap-2 rounded-xl bg-purple-700 px-4 py-2 text-sm font-semibold text-white sm:inline-flex">{isAdmin ? "Open inbox" : "Open messages"}<FiArrowRight/></span>
    </button>
  </div>;
}
