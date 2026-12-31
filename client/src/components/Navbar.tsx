import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, User } from "lucide-react";
import { useAuth } from "../context/useAuth";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    setLogoutError("");
    try {
      await logout();
      navigate("/", { replace: true });
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : "Could not log out",
      );
    }
  }

  return (
    <>
      <nav className="flex items-center justify-between px-8 py-5 border-b border-white/10">
        <Link to="/" className="font-serif text-2xl tracking-wide">
          STORY<span className="text-[#b68a62]">MACHINE.</span>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm text-white/60">
          <Link to="/" className="hover:text-white">
            Discover
          </Link>
          {user ? (
            <>
              <Link to="/studio/new" className="hover:text-white">
                Write
              </Link>
              <Link to="/studio/stories" className="hover:text-white">
                My Stories
              </Link>
            </>
          ) : (
            <Link to="/login" className="hover:text-white">
              Write
            </Link>
          )}
        </div>

        <div className="flex items-center gap-4 text-sm">
          <Search size={19} className="hidden sm:block" />
          {user ? (
            <>
              <span className="hidden lg:flex items-center gap-2 text-white/50">
                <User size={16} />
                {user.email}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="text-white/60 hover:text-white"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-white/60 hover:text-white">
                Log in
              </Link>
              <Link
                to="/register"
                className="bg-[#b68a62] text-black px-4 py-2 hover:bg-[#d0a77e]"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
      {logoutError && (
        <p role="alert" className="px-8 py-2 text-sm text-red-400">
          {logoutError}
        </p>
      )}
    </>
  );
}
