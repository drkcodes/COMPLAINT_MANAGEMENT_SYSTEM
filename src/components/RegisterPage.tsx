import React, { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth, db } from "../firebase";
import { doc, setDoc } from "firebase/firestore";
import { motion } from "motion/react";
import { Mail, Lock, User, Phone, Hash, GraduationCap, Building, DoorOpen, ArrowRight, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { COURSES } from "../types";
import { cn } from "../lib/utils";

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const googleData = location.state as { email?: string; name?: string; isGoogle?: boolean } | null;

  const [formData, setFormData] = useState({
    name: googleData?.name || "",
    email: googleData?.email || "",
    password: "",
    gender: "male",
    regNo: "",
    year: "1",
    course: COURSES[0],
    section: "A",
    mobile: "",
    block: "block-A",
    room: ""
  });

  useEffect(() => {
    if (googleData) {
      setFormData(prev => ({
        ...prev,
        name: googleData.name || prev.name,
        email: googleData.email || prev.email
      }));
    }
  }, [googleData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let userUid = "";
      if (googleData?.isGoogle && auth.currentUser) {
        userUid = auth.currentUser.uid;
        // Update profile name if needed
        if (auth.currentUser.displayName !== formData.name) {
          await updateProfile(auth.currentUser, { displayName: formData.name });
        }
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
        userUid = userCredential.user.uid;
      }

      const { password, ...userData } = formData;
      
      let wardenEmail = "";
      if (formData.gender === "male") {
        wardenEmail = formData.block === "block-A" ? "blockaboys@gmail.com" : "blockbboys@gmail.com";
      } else if (formData.gender === "female") {
        wardenEmail = formData.block === "block-A" ? "blockagirls@gmail.com" : "blockbgirls@gmail.com";
      }

      await setDoc(doc(db, "users", userUid), {
        ...userData,
        uid: userUid,
        role: "student",
        wardenEmail,
        createdAt: new Date().toISOString()
      });

      toast.success("Registration successful! Welcome to HostelEase.");
      navigate("/dashboard");
    } catch (error: any) {
      toast.error(error.message || "Failed to register. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-6 bg-[radial-gradient(circle_at_50%_0%,#1a1a1a,black)]">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl"
      >
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold tracking-tighter mb-4 uppercase">Create Account <br /> <span className="text-white/40 italic font-serif">Student Registration</span></h2>
          <div className="flex items-center justify-center gap-4 text-xs uppercase tracking-widest text-white/40">
            <span className={cn(step === 1 ? "text-white font-bold" : "")}>01. Account</span>
            <div className="w-8 h-px bg-white/10" />
            <span className={cn(step === 2 ? "text-white font-bold" : "")}>02. Academic</span>
            <div className="w-8 h-px bg-white/10" />
            <span className={cn(step === 3 ? "text-white font-bold" : "")}>03. Hostel</span>
          </div>
        </div>

        <form onSubmit={handleRegister} className="space-y-8">
          {step === 1 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-white/40 ml-4">Full Name</label>
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-white transition-colors" />
                    <input type="text" name="name" required value={formData.name} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-white/40 transition-all" placeholder="John Doe" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-white/40 ml-4">Gender</label>
                  <select name="gender" value={formData.gender} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-4 focus:outline-none focus:border-white/40 transition-all appearance-none">
                    <option value="male" className="bg-black">Male</option>
                    <option value="female" className="bg-black">Female</option>
                    <option value="other" className="bg-black">Other</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-white/40 ml-4">Email Address</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-white transition-colors" />
                  <input type="email" name="email" required value={formData.email} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-white/40 transition-all" placeholder="name@example.com" />
                </div>
              </div>

              {!googleData?.isGoogle && (
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-white/40 ml-4">Password</label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-white transition-colors" />
                    <input type="password" name="password" required={!googleData?.isGoogle} value={formData.password} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-white/40 transition-all" placeholder="••••••••" />
                  </div>
                </div>
              )}

              <button type="button" onClick={() => setStep(2)} className="w-full bg-white text-black py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/90 transition-all group">
                CONTINUE <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-white/40 ml-4">Registration Number</label>
                  <div className="relative group">
                    <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-white transition-colors" />
                    <input type="text" name="regNo" required value={formData.regNo} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-white/40 transition-all" placeholder="2024CS001" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-white/40 ml-4">Year of Study</label>
                  <select name="year" value={formData.year} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-4 focus:outline-none focus:border-white/40 transition-all appearance-none">
                    <option value="1" className="bg-black">1st Year</option>
                    <option value="2" className="bg-black">2nd Year</option>
                    <option value="3" className="bg-black">3rd Year</option>
                    <option value="4" className="bg-black">4th Year</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-white/40 ml-4">Course</label>
                <div className="relative group">
                  <GraduationCap className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-white transition-colors" />
                  <select name="course" value={formData.course} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-white/40 transition-all appearance-none">
                    {COURSES.map(course => <option key={course} value={course} className="bg-black">{course}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-white/40 ml-4">Section</label>
                <select name="section" value={formData.section} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-4 focus:outline-none focus:border-white/40 transition-all appearance-none">
                  {["A", "B", "C", "D", "E", "F", "G"].map(sec => <option key={sec} value={sec} className="bg-black">Section {sec}</option>)}
                </select>
              </div>

              <div className="flex gap-4">
                <button type="button" onClick={() => setStep(1)} className="flex-1 border border-white/10 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/5 transition-all">
                  <ArrowLeft className="w-5 h-5" /> BACK
                </button>
                <button type="button" onClick={() => setStep(3)} className="flex-[2] bg-white text-black py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/90 transition-all group">
                  CONTINUE <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-white/40 ml-4">Mobile Number</label>
                <div className="relative group">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-white transition-colors" />
                  <input type="tel" name="mobile" required value={formData.mobile} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-white/40 transition-all" placeholder="9876543210" />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-white/40 ml-4">Hostel Block</label>
                  <div className="relative group">
                    <Building className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-white transition-colors" />
                    <select name="block" value={formData.block} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-white/40 transition-all appearance-none">
                      <option value="block-A" className="bg-black">Block A</option>
                      <option value="block-B" className="bg-black">Block B</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-white/40 ml-4">Room Number</label>
                  <div className="relative group">
                    <DoorOpen className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-white transition-colors" />
                    <input type="text" name="room" required value={formData.room} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-white/40 transition-all" placeholder="101" />
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setStep(2)} className="flex-1 border border-white/10 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/5 transition-all">
                  <ArrowLeft className="w-5 h-5" /> BACK
                </button>
                <button type="submit" disabled={loading} className="flex-[2] bg-white text-black py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/90 transition-all disabled:opacity-50 group">
                  {loading ? "CREATING ACCOUNT..." : "COMPLETE REGISTRATION"} 
                  {!loading && <CheckCircle className="w-5 h-5" />}
                </button>
              </div>
            </motion.div>
          )}
        </form>

        <div className="mt-8 text-center">
          <p className="text-white/40 text-sm">
            Already have an account?{" "}
            <Link to="/login" className="text-white font-bold hover:underline">Login here</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}

function CheckCircle({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
  );
}
