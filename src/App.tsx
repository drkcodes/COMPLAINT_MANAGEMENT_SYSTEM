import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, getDocFromServer } from "firebase/firestore";
import { auth, db } from "./firebase";
import { UserProfile } from "./types";
import { Toaster } from "sonner";

// Pages
import LandingPage from "./components/LandingPage";
import LoginPage from "./components/LoginPage";
import RegisterPage from "./components/RegisterPage";
import StudentDashboard from "./components/StudentDashboard";
import WardenDashboard from "./components/WardenDashboard";
import Navbar from "./components/Navbar";

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
        console.log("Firestore connection successful");
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration. The client is offline.");
        }
      }
    };
    testConnection();
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
        if (userDoc.exists()) {
          setUser(userDoc.data() as UserProfile);
        } else {
          // Check if it's a pre-defined warden (mocking this for now)
          // In a real app, you'd have wardens in the DB already.
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black text-white">
        <div className="animate-pulse text-2xl font-light tracking-widest">HOSTELEASE</div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-black text-white selection:bg-white selection:text-black">
        <Navbar user={user} />
        <main className="pt-16">
          <Routes>
            <Route path="/" element={<LandingPage user={user} />} />
            <Route 
              path="/login" 
              element={user ? <Navigate to="/dashboard" /> : <LoginPage />} 
            />
            <Route 
              path="/register" 
              element={user ? <Navigate to="/dashboard" /> : <RegisterPage />} 
            />
            <Route 
              path="/dashboard" 
              element={
                user ? (
                  user.role === 'student' ? <StudentDashboard user={user} /> : <WardenDashboard user={user} />
                ) : <Navigate to="/login" />
              } 
            />
          </Routes>
        </main>
        <Toaster position="top-center" richColors theme="dark" />
      </div>
    </Router>
  );
}
