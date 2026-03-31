import { useState, useEffect } from "react";
import { collection, query, where, orderBy, onSnapshot, addDoc, serverTimestamp, doc, getDoc } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { UserProfile, Complaint, CATEGORIES, WARDENS, ComplaintStatus } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Clock, CheckCircle2, AlertCircle, FileText, ChevronRight, Filter, Search, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { cn } from "../lib/utils";
import ComplaintModal from "./ComplaintModal";

export default function StudentDashboard({ user }: { user: UserProfile }) {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [filter, setFilter] = useState<ComplaintStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const q = query(
      collection(db, "complaints"),
      where("studentId", "==", user.uid),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Complaint));
      setComplaints(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "complaints");
    });

    return () => unsubscribe();
  }, [user.uid]);

  const filteredComplaints = complaints
    .filter(c => filter === 'all' || c.status === filter)
    .filter(c => 
      c.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
      c.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.complaintId?.toLowerCase().includes(searchQuery.toLowerCase())
    );

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-bold tracking-tighter uppercase mb-2">Welcome, <br /> <span className="text-white/40 italic font-serif">{user.name}</span></h1>
          <p className="text-white/40 text-sm uppercase tracking-widest">{user.course} • {user.block} • Room {user.room}</p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
            <input
              type="text"
              placeholder="Search by ID or text..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-full py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-white/40 transition-all"
            />
          </div>
          <button 
            onClick={() => {
              setSelectedComplaint(null);
              setIsModalOpen(true);
            }}
            className="bg-white text-black px-8 py-4 rounded-full font-bold flex items-center gap-2 hover:bg-white/90 transition-all hover:scale-105 whitespace-nowrap"
          >
            <Plus className="w-5 h-5" /> FILE NEW COMPLAINT
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {[
          { label: "Total Filed", value: complaints.length, icon: <FileText className="w-5 h-5" /> },
          { label: "Pending", value: complaints.filter(c => c.status !== 'resolved').length, icon: <Clock className="w-5 h-5 text-yellow-400" /> },
          { label: "Resolved", value: complaints.filter(c => c.status === 'resolved').length, icon: <CheckCircle2 className="w-5 h-5 text-green-400" /> },
        ].map((stat, i) => (
          <div key={i} className="p-6 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-between">
            <div>
              <div className="text-xs uppercase tracking-widest text-white/40 mb-1">{stat.label}</div>
              <div className="text-3xl font-bold">{stat.value}</div>
            </div>
            <div className="p-3 bg-white/5 rounded-2xl">{stat.icon}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 mb-8 overflow-x-auto pb-2 scrollbar-hide">
        {['all', 'new', 'pending', 'resolved'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f as any)}
            className={cn(
              "px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all whitespace-nowrap",
              filter === f ? "bg-white text-black" : "bg-white/5 text-white/40 hover:text-white border border-white/10"
            )}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Complaints List */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-20 text-center text-white/20 uppercase tracking-widest animate-pulse">Loading your complaints...</div>
        ) : filteredComplaints.length === 0 ? (
          <div className="py-20 text-center text-white/20 uppercase tracking-widest border border-dashed border-white/10 rounded-3xl">No complaints found</div>
        ) : (
          filteredComplaints.map((complaint) => (
            <motion.div
              layout
              key={complaint.id}
              onClick={() => {
                setSelectedComplaint(complaint);
                setIsModalOpen(true);
              }}
              className="group p-6 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/[0.08] transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="flex items-start gap-6">
                <div className={cn(
                  "p-4 rounded-2xl",
                  complaint.status === 'resolved' ? "bg-green-400/10 text-green-400" : 
                  complaint.status === 'pending' ? "bg-yellow-400/10 text-yellow-400" : "bg-blue-400/10 text-blue-400"
                )}>
                  {complaint.status === 'resolved' ? <CheckCircle2 className="w-6 h-6" /> : 
                   complaint.status === 'pending' ? <Clock className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-xs font-bold uppercase tracking-widest text-white/40">{complaint.category}</span>
                    <span className={cn(
                      "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-tighter",
                      complaint.urgency === 'critical' ? "bg-red-500 text-white" :
                      complaint.urgency === 'high' ? "bg-orange-500 text-white" :
                      complaint.urgency === 'medium' ? "bg-yellow-500 text-black" : "bg-blue-500 text-white"
                    )}>
                      {complaint.urgency}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold mb-1 group-hover:text-white transition-colors">{complaint.description.substring(0, 60)}{complaint.description.length > 60 ? '...' : ''}</h3>
                  <p className="text-xs text-white/40 uppercase tracking-widest">Filed on {new Date(complaint.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex -space-x-2">
                   {complaint.attachments.slice(0, 3).map((_, i) => (
                     <div key={i} className="w-8 h-8 rounded-full border-2 border-black bg-white/10 flex items-center justify-center text-[10px]">
                       📎
                     </div>
                   ))}
                </div>
                <div className="flex items-center gap-2 text-white/40 group-hover:text-white transition-colors">
                  <span className="text-xs font-bold uppercase tracking-widest">View Details</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      <ComplaintModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        user={user} 
        complaint={selectedComplaint} 
      />
    </div>
  );
}
