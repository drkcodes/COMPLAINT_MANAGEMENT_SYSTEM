import { useState, useEffect } from "react";
import { collection, query, orderBy, onSnapshot, doc, updateDoc, serverTimestamp, where } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { UserProfile, Complaint, ComplaintStatus } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2, Clock, AlertCircle, Filter, Search, ChevronRight, FileText, User, MapPin } from "lucide-react";
import { toast } from "sonner";
import { cn } from "../lib/utils";
import ComplaintModal from "./ComplaintModal";

export default function WardenDashboard({ user }: { user: UserProfile }) {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [filter, setFilter] = useState<ComplaintStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    // Wardens see complaints for their block
    const q = query(
      collection(db, "complaints"),
      where("wardenId", "==", user.uid),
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
      c.complaintId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.studentName?.toLowerCase().includes(searchQuery.toLowerCase())
    );

  // Priority sort: critical > high > medium > low
  const priorityMap = { critical: 0, high: 1, medium: 2, low: 3 };
  const sortedComplaints = [...filteredComplaints].sort((a, b) => {
    if (a.status === 'resolved' && b.status !== 'resolved') return 1;
    if (a.status !== 'resolved' && b.status === 'resolved') return -1;
    return priorityMap[a.urgency] - priorityMap[b.urgency];
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-bold tracking-tighter uppercase mb-2">Warden Portal <br /> <span className="text-white/40 italic font-serif">{user.name}</span></h1>
          <p className="text-white/40 text-sm uppercase tracking-widest">Managing {user.block} • {complaints.filter(c => c.status !== 'resolved').length} Active Issues</p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
            <input
              type="text"
              placeholder="Search complaints..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-full py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-white/40 transition-all"
            />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        {[
          { label: "Total Received", value: complaints.length, icon: <FileText className="w-5 h-5" /> },
          { label: "Critical", value: complaints.filter(c => c.urgency === 'critical' && c.status !== 'resolved').length, icon: <AlertCircle className="w-5 h-5 text-red-400" /> },
          { label: "Pending", value: complaints.filter(c => c.status === 'pending').length, icon: <Clock className="w-5 h-5 text-yellow-400" /> },
          { label: "Resolved Today", value: complaints.filter(c => c.status === 'resolved' && new Date(c.updatedAt).toDateString() === new Date().toDateString()).length, icon: <CheckCircle2 className="w-5 h-5 text-green-400" /> },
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
          <div className="py-20 text-center text-white/20 uppercase tracking-widest animate-pulse">Loading complaints...</div>
        ) : sortedComplaints.length === 0 ? (
          <div className="py-20 text-center text-white/20 uppercase tracking-widest border border-dashed border-white/10 rounded-3xl">No complaints found</div>
        ) : (
          sortedComplaints.map((complaint) => (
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
                  <h3 className="text-xl font-bold mb-2 group-hover:text-white transition-colors">{complaint.description.substring(0, 80)}{complaint.description.length > 80 ? '...' : ''}</h3>
                  <div className="flex items-center gap-4 text-xs text-white/40 uppercase tracking-widest">
                    <div className="flex items-center gap-1"><User className="w-3 h-3" /> {complaint.isAnonymous ? "Anonymous Student" : complaint.studentName || "Student"}</div>
                    <div className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(complaint.createdAt).toLocaleDateString()}</div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-white/40 group-hover:text-white transition-colors">
                  <span className="text-xs font-bold uppercase tracking-widest">Manage Issue</span>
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
