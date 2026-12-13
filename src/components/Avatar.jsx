import { FiUser } from "react-icons/fi";

// Profile picture, falling back to the first letter of the name.
export default function Avatar({ user, className = "h-10 w-10", textClass = "text-base" }) {
  if (user?.avatarUrl) return <img src={user.avatarUrl} alt={user.name ? `${user.name}'s profile picture` : "Profile picture"} className={`${className} shrink-0 rounded-full object-cover`} />;
  return <span className={`grid ${className} shrink-0 place-items-center rounded-full bg-purple-200 font-bold text-purple-800 ${textClass}`}>{user?.name?.charAt(0)?.toUpperCase() || <FiUser/>}</span>;
}
