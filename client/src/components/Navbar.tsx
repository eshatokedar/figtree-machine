import { Link } from "react-router-dom";
import { Search, User } from "lucide-react";

export default function Navbar() {
  return (
    <nav className="flex items-center justify-between px-8 py-5 border-b border-white/10">
      <Link to="/" className="font-serif text-2xl tracking-wide">
        STORY<span className="text-[#b68a62]">MACHINE.</span>
      </Link>

      <div className="hidden md:flex items-center gap-8 text-sm text-white/60">
        <Link to="/" className="hover:text-white">
          Discover
        </Link>
        <Link to="/studio/new" className="hover:text-white">
          Write
        </Link>
        <Link to="/studio/stories" className="hover:text-white">
          My Stories
        </Link>
      </div>

      <div className="flex items-center gap-5">
        <Search size={19} />
        <User size={19} />
      </div>
    </nav>
  );
}
