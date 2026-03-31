import { Link, useNavigate, useLocation } from "react-router-dom";
import { UserProfile } from "../types";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";
import { motion } from "motion/react";
import { LogOut, User, Menu, X } from "lucide-react";
import { useState } from "react";
import { cn } from "../lib/utils";

export default function Navbar({ user }: { user: UserProfile | null }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  const isLandingPage = location.pathname === "/";

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold tracking-tighter flex items-center gap-2">
          <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
            <div className="w-4 h-4 bg-black rounded-full" />
          </div>
          HOSTELEASE
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {!isLandingPage && (
            <Link to="/" className="text-sm text-white/70 hover:text-white transition-colors">Features</Link>
          )}
          {user ? (
            <div className="flex items-center gap-4">
              <Link to="/dashboard" className="text-sm font-medium bg-white text-black px-4 py-2 rounded-full hover:bg-white/90 transition-colors">
                Dashboard
              </Link>
              <button onClick={handleLogout} className="p-2 text-white/70 hover:text-white transition-colors">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-sm text-white/70 hover:text-white transition-colors">Login</Link>
              <Link to="/register" className="text-sm bg-white text-black px-6 py-2 rounded-full font-medium hover:bg-white/90 transition-colors">
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden p-2" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden absolute top-16 left-0 right-0 bg-black border-b border-white/10 p-6 flex flex-col gap-6"
        >
          {!isLandingPage && (
            <Link to="/" onClick={() => setIsOpen(false)} className="text-lg text-white/70">Features</Link>
          )}
          {user ? (
            <>
              <Link to="/dashboard" onClick={() => setIsOpen(false)} className="text-lg font-medium">Dashboard</Link>
              <button onClick={handleLogout} className="text-lg text-red-400 text-left">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setIsOpen(false)} className="text-lg text-white/70">Login</Link>
              <Link to="/register" onClick={() => setIsOpen(false)} className="text-lg font-medium">Register</Link>
            </>
          )}
        </motion.div>
      )}
    </nav>
  );
}
