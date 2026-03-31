import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth, db } from "../firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { motion, AnimatePresence } from "motion/react";
import { Mail, Lock, ArrowRight, User, ShieldCheck, Database, Chrome } from "lucide-react";
import { toast } from "sonner";
import { cn } from "../lib/utils";
import { WARDENS } from "../types";

type LoginRole = 'student' | 'warden';

export default function LoginPage() {
  const [role, setRole] = useState<LoginRole>('student');
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [bootstrapping, setBootstrapping] = useState(false);
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    if (role !== 'student') {
      toast.error("Google Login is only available for students.");
      return;
    }

    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Check if user exists in Firestore
      const userDoc = await getDoc(doc(db, "users", user.uid));
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        if (userData.role !== 'student') {
          await auth.signOut();
          toast.error("This account is not registered as a student.");
          return;
        }
        toast.success(`Welcome back, ${userData.name}!`);
        navigate("/dashboard");
      } else {
        // Redirect to register with pre-filled data
        toast.info("Please complete your registration.");
        navigate("/register", { 
          state: { 
            email: user.email, 
            name: user.displayName,
            isGoogle: true
          } 
        });
      }
    } catch (error: any) {
      if (error.code !== 'auth/popup-closed-by-user') {
        toast.error(error.message || "Google Sign-In failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBootstrap = async () => {
    setBootstrapping(true);
    toast.info("Initializing warden accounts...");
    
    try {
      for (const warden of WARDENS) {
        try {
          const userCredential = await createUserWithEmailAndPassword(auth, warden.email!, warden.password!);
          await setDoc(doc(db, "users", userCredential.user.uid), {
            uid: userCredential.user.uid,
            name: warden.name,
            email: warden.email,
            role: "warden",
            mobile: warden.mobile,
            block: warden.block,
            createdAt: new Date().toISOString()
          });
          console.log(`Created warden: ${warden.name}`);
        } catch (err: any) {
          if (err.code === 'auth/email-already-in-use') {
            console.log(`Warden ${warden.name} already exists.`);
          } else {
            throw err;
          }
        }
      }
      toast.success("Warden accounts initialized successfully!");
    } catch (error: any) {
      toast.error(`Bootstrap failed: ${error.message}`);
    } finally {
      setBootstrapping(false);
      await auth.signOut(); // Ensure we are signed out after bootstrapping
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const userDoc = await getDoc(doc(db, "users", userCredential.user.uid));
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        if (userData.role !== role) {
          await auth.signOut();
          toast.error(`This account is not registered as a ${role}.`);
          setLoading(false);
          return;
        }
        toast.success(`Welcome back, ${userData.name}!`);
        navigate("/dashboard");
      } else {
        await auth.signOut();
        toast.error("User profile not found.");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to login. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-6 bg-[radial-gradient(circle_at_50%_0%,#1a1a1a,black)]">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold tracking-tighter mb-4 uppercase">Login to <br /> <span className="text-white/40 italic font-serif">HostelEase</span></h2>
          <p className="text-white/40 text-sm uppercase tracking-widest">Access your dashboard</p>
        </div>

        {/* Role Switcher */}
        <div className="flex p-1 bg-white/5 rounded-full mb-8 border border-white/10">
          <button
            onClick={() => setRole('student')}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-3 rounded-full text-sm font-bold transition-all",
              role === 'student' ? "bg-white text-black" : "text-white/50 hover:text-white"
            )}
          >
            <User className="w-4 h-4" /> STUDENT
          </button>
          <button
            onClick={() => setRole('warden')}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-3 rounded-full text-sm font-bold transition-all",
              role === 'warden' ? "bg-white text-black" : "text-white/50 hover:text-white"
            )}
          >
            <ShieldCheck className="w-4 h-4" /> WARDEN
          </button>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-white/40 ml-4">Email Address</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-white transition-colors" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-white/40 transition-all"
                placeholder="name@example.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-white/40 ml-4">Password</label>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-white transition-colors" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-white/40 transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white text-black py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            {loading ? "AUTHENTICATING..." : "LOGIN"} 
            {!loading && <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
          </button>

          {role === 'student' && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex-1 h-px bg-white/10" />
                <span className="text-[10px] uppercase tracking-widest text-white/20">OR</span>
                <div className="flex-1 h-px bg-white/10" />
              </div>
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full bg-white/5 border border-white/10 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition-all disabled:opacity-50"
              >
                <Chrome className="w-5 h-5" /> CONTINUE WITH GOOGLE
              </button>
            </div>
          )}
        </form>

        <div className="mt-8 text-center space-y-4">
          <p className="text-white/40 text-sm">
            Don't have an account?{" "}
            <Link to="/register" className="text-white font-bold hover:underline">Register as Student</Link>
          </p>
          
          <div className="pt-8 border-t border-white/5">
            <button 
              onClick={handleBootstrap}
              disabled={bootstrapping}
              className="text-[10px] uppercase tracking-[0.2em] text-white/20 hover:text-white/60 transition-colors flex items-center justify-center gap-2 mx-auto"
            >
              <Database className="w-3 h-3" /> 
              {bootstrapping ? "INITIALIZING..." : "SETUP WARDEN ACCOUNTS (DEV ONLY)"}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
