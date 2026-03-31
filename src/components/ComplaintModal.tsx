import React, { useState, useEffect, useRef } from "react";
import { collection, addDoc, serverTimestamp, doc, updateDoc, onSnapshot, query, orderBy, getDoc, where } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { UserProfile, Complaint, ComplaintUpdate, CATEGORIES, WARDENS, ComplaintUrgency } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { X, Send, Paperclip, Image as ImageIcon, CheckCircle2, Clock, AlertCircle, User, Shield, SendHorizontal, Loader2, Plus, MessageSquare, FileText, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { cn } from "../lib/utils";

interface ComplaintModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  complaint: Complaint | null;
}

export default function ComplaintModal({ isOpen, onClose, user, complaint }: ComplaintModalProps) {
  const [loading, setLoading] = useState(false);
  const [updates, setUpdates] = useState<ComplaintUpdate[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [chatFiles, setChatFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatFileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // New Complaint Form State
  const [newComplaint, setNewComplaint] = useState({
    category: CATEGORIES[0],
    urgency: 'medium' as ComplaintUrgency,
    description: "",
    isAnonymous: false,
    wardenId: ""
  });

  useEffect(() => {
    const fetchWarden = async () => {
      if (!complaint && user.block && user.gender) {
        let wardenEmail = user.wardenEmail;
        
        if (!wardenEmail) {
          if (user.gender === "male") {
            wardenEmail = user.block === "block-A" ? "blockaboys@gmail.com" : "blockbboys@gmail.com";
          } else if (user.gender === "female") {
            wardenEmail = user.block === "block-A" ? "blockagirls@gmail.com" : "blockbgirls@gmail.com";
          }
        }

        if (wardenEmail) {
          const q = query(
            collection(db, "users"),
            where("role", "==", "warden"),
            where("email", "==", wardenEmail)
          );
          const unsubscribe = onSnapshot(q, (snapshot) => {
            if (!snapshot.empty) {
              const wardenData = snapshot.docs[0].data();
              setNewComplaint(prev => ({ ...prev, wardenId: snapshot.docs[0].id }));
              setWardenInfo({ name: wardenData.name, mobile: wardenData.mobile });
            } else {
              // Fallback to static info if warden not in DB yet
              const staticWarden = WARDENS.find(w => w.email === wardenEmail);
              if (staticWarden) {
                setWardenInfo({ name: staticWarden.name, mobile: staticWarden.mobile });
              }
            }
          }, (error) => {
            handleFirestoreError(error, OperationType.LIST, "users");
          });
          return () => unsubscribe();
        }
      }
    };
    fetchWarden();
  }, [user.block, user.gender, user.wardenEmail, complaint]);

  const [wardenInfo, setWardenInfo] = useState<{ name: string; mobile: string } | null>(null);

  useEffect(() => {
    if (complaint) {
      const q = query(
        collection(db, `complaints/${complaint.id}/updates`),
        orderBy("createdAt", "asc")
      );
      const unsubscribe = onSnapshot(q, (snapshot) => {
        setUpdates(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ComplaintUpdate)));
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, `complaints/${complaint.id}/updates`);
      });
      return () => unsubscribe();
    }
  }, [complaint]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [updates]);

  useEffect(() => {
    setFiles([]);
    setChatFiles([]);
    setNewMessage("");
  }, [complaint, isOpen]);

  const handleFileUpload = async (fileList: FileList | null, isChat: boolean = false) => {
    if (!fileList) return;
    const newFiles = Array.from(fileList);
    if (isChat) {
      setChatFiles(prev => [...prev, ...newFiles]);
    } else {
      setFiles(prev => [...prev, ...newFiles]);
    }
  };

  const uploadFiles = async (complaintId: string, isChat: boolean = false): Promise<string[]> => {
    const filesToUpload = isChat ? chatFiles : files;
    if (filesToUpload.length === 0) return [];
    
    const urls: string[] = [];
    
    for (const file of filesToUpload) {
      try {
        const formData = new FormData();
        formData.append("file", file);
        
        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        
        if (!response.ok) {
          let errorMessage = "Upload failed";
          try {
            const errorData = await response.json();
            errorMessage = errorData.error || errorMessage;
          } catch (e) {
            // If not JSON, get the text
            const errorText = await response.text();
            console.error("Non-JSON error response:", errorText);
            errorMessage = `Server error (${response.status})`;
          }
          throw new Error(errorMessage);
        }
        
        const data = await response.json();
        urls.push(data.url);
      } catch (error: any) {
        toast.error(`Failed to upload ${file.name}: ${error.message}`);
      }
    }
    
    return urls;
  };

  const handleSubmitComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Generate a human-readable complaint ID: HE-YYYYMMDD-XXXX
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      const randomStr = Math.random().toString(36).substring(2, 6).toUpperCase();
      const generatedId = `HE-${dateStr}-${randomStr}`;

      const complaintData = {
        ...newComplaint,
        complaintId: generatedId,
        studentId: user.uid,
        studentName: user.name,
        status: 'new',
        attachments: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const docRef = await addDoc(collection(db, "complaints"), complaintData);
      const attachmentUrls = await uploadFiles(docRef.id);
      await updateDoc(docRef, { attachments: attachmentUrls });

      // Notify Warden (Mock)
      if (wardenInfo) {
        try {
          await fetch("/api/notify-warden", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              wardenMobile: "+919100312120",
              complaintDetails: `${newComplaint.category}: ${newComplaint.description.substring(0, 50)}...`
            })
          });
        } catch (e) {
          console.log("Mock notification failed (expected in dev)");
        }
      }

      toast.success(`Complaint filed successfully! ID: ${generatedId}`);
      onClose();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "complaints");
    } finally {
      setLoading(false);
    }
  };

  const handlePostUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() && chatFiles.length === 0) return;
    if (!complaint) return;

    setLoading(true);
    try {
      const attachmentUrls = await uploadFiles(complaint.id, true);
      const updateData = {
        complaintId: complaint.id,
        authorId: user.uid,
        authorRole: user.role,
        text: newMessage,
        attachments: attachmentUrls,
        createdAt: new Date().toISOString()
      };

      await addDoc(collection(db, `complaints/${complaint.id}/updates`), updateData);
      await updateDoc(doc(db, "complaints", complaint.id), {
        status: user.role === 'warden' ? 'pending' : complaint.status,
        updatedAt: new Date().toISOString()
      });

      setNewMessage("");
      setChatFiles([]);
      toast.success("Update posted!");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "updates");
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async () => {
    if (!complaint) return;
    setLoading(true);
    try {
      await updateDoc(doc(db, "complaints", complaint.id), {
        status: 'resolved',
        updatedAt: new Date().toISOString()
      });
      toast.success("Complaint marked as resolved!");
      onClose();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, "complaints");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 md:p-6">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/90 backdrop-blur-sm"
      />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-4xl max-h-[90vh] bg-[#0a0a0a] border border-white/10 rounded-[2rem] overflow-hidden flex flex-col shadow-2xl"
      >
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/5">
          <div>
            <h2 className="text-2xl font-bold tracking-tighter uppercase">
              {complaint ? "Complaint Details" : "File New Complaint"}
            </h2>
            <p className="text-xs text-white/40 uppercase tracking-widest mt-1">
              {complaint ? `ID: ${complaint.complaintId || complaint.id.substring(0, 8)}` : "Help us improve your hostel experience"}
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className={cn("flex-1", !complaint ? "overflow-y-auto" : "overflow-hidden flex flex-col")}>
          {!complaint ? (
            /* New Complaint Form */
            <form onSubmit={handleSubmitComplaint} className="p-8 space-y-8">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs uppercase tracking-widest text-white/40 ml-4">Category</label>
                    <select 
                      value={newComplaint.category}
                      onChange={(e) => setNewComplaint({...newComplaint, category: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-4 focus:outline-none focus:border-white/40 transition-all appearance-none"
                    >
                      {CATEGORIES.map(c => <option key={c} value={c} className="bg-black">{c.toUpperCase()}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs uppercase tracking-widest text-white/40 ml-4">Urgency Level</label>
                    <div className="grid grid-cols-2 gap-2">
                      {['low', 'medium', 'high', 'critical'].map((u) => (
                        <button
                          key={u}
                          type="button"
                          onClick={() => setNewComplaint({...newComplaint, urgency: u as any})}
                          className={cn(
                            "py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest border transition-all",
                            newComplaint.urgency === u 
                              ? "bg-white text-black border-white" 
                              : "bg-white/5 text-white/40 border-white/10 hover:border-white/30"
                          )}
                        >
                          {u}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs uppercase tracking-widest text-white/40 ml-4">Assigned Warden</label>
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                        <Shield className="w-5 h-5 text-white/40" />
                      </div>
                      <div>
                        <div className="text-sm font-bold">{wardenInfo?.name || "Loading..."}</div>
                        <div className="text-[10px] text-white/40 uppercase tracking-widest">Block Warden • {user.block}</div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10">
                    <div className="text-xs uppercase tracking-widest text-white/40">Anonymous Complaint</div>
                    <button 
                      type="button"
                      onClick={() => setNewComplaint({...newComplaint, isAnonymous: !newComplaint.isAnonymous})}
                      className={cn(
                        "w-12 h-6 rounded-full transition-all relative",
                        newComplaint.isAnonymous ? "bg-white" : "bg-white/10"
                      )}
                    >
                      <div className={cn(
                        "absolute top-1 w-4 h-4 rounded-full transition-all",
                        newComplaint.isAnonymous ? "right-1 bg-black" : "left-1 bg-white/40"
                      )} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-white/40 ml-4">Problem Description</label>
                <textarea 
                  required
                  value={newComplaint.description}
                  onChange={(e) => setNewComplaint({...newComplaint, description: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-3xl py-4 px-6 focus:outline-none focus:border-white/40 transition-all min-h-[150px] resize-none"
                  placeholder="Describe the issue in detail..."
                />
              </div>

              <div className="space-y-4">
                <label className="text-xs uppercase tracking-widest text-white/40 ml-4">Attachments (Images/Videos/Audios)</label>
                <div className="flex flex-wrap gap-4">
                  {files.map((file, i) => (
                    <div key={i} className="relative w-20 h-20 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden group">
                      {file.type.startsWith('image/') ? (
                        <img src={URL.createObjectURL(file)} className="w-full h-full object-cover opacity-50" />
                      ) : (
                        <ImageIcon className="w-6 h-6 text-white/20" />
                      )}
                      <button 
                        type="button"
                        onClick={() => setFiles(files.filter((_, idx) => idx !== i))}
                        className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                  <button 
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-20 h-20 rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-1 text-white/20 hover:text-white hover:border-white/40 transition-all bg-white/5"
                  >
                    <Paperclip className="w-5 h-5" />
                    <span className="text-[8px] font-bold uppercase">Attach</span>
                  </button>
                </div>
                <input 
                  type="file" 
                  multiple 
                  ref={fileInputRef} 
                  onChange={(e) => handleFileUpload(e.target.files)} 
                  className="hidden" 
                />
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-white text-black py-5 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/90 transition-all disabled:opacity-50"
              >
                {loading ? "FILING COMPLAINT..." : "SUBMIT COMPLAINT"}
              </button>
            </form>
          ) : (
            /* Complaint Details & Chat */
            <div className="flex flex-col md:grid md:grid-cols-[1fr_350px] h-full overflow-hidden bg-black">
              {/* Details Pane */}
              <div className="flex-1 md:flex-none p-6 md:p-8 border-b md:border-b-0 md:border-r border-white/10 space-y-8 overflow-y-auto scrollbar-hide">
                <div className="flex items-start justify-between">
                  <div className={cn(
                    "px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
                    complaint.status === 'resolved' ? "bg-green-400/10 text-green-400" : 
                    complaint.status === 'pending' ? "bg-yellow-400/10 text-yellow-400" : "bg-blue-400/10 text-blue-400"
                  )}>
                    {complaint.status}
                  </div>
                  <div className="text-xs text-white/40 uppercase tracking-widest">
                    {new Date(complaint.createdAt).toLocaleString()}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold uppercase tracking-widest text-white/40">{complaint.category}</span>
                    <div className="w-1 h-1 rounded-full bg-white/20" />
                    <span className="text-xs font-bold uppercase tracking-widest text-red-400">{complaint.urgency} Priority</span>
                  </div>
                  <h3 className="text-2xl font-bold leading-tight">{complaint.description}</h3>
                </div>

                {complaint.attachments.length > 0 && (
                  <div className="space-y-4">
                    <label className="text-xs uppercase tracking-widest text-white/40">Attachments</label>
                    <div className="flex flex-wrap gap-4">
                      {complaint.attachments.map((url, i) => {
                        const isImage = url.match(/\.(jpg|jpeg|png|gif|webp)/i) || url.includes('image');
                        return (
                          <a key={i} href={url} target="_blank" rel="noreferrer" className="w-24 h-24 rounded-2xl bg-white/5 border border-white/10 overflow-hidden hover:border-white/40 transition-all flex items-center justify-center group/file relative">
                            {isImage ? (
                              <img src={url} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            ) : (
                              <FileText className="w-8 h-8 text-white/40 group-hover/file:text-white transition-colors" />
                            )}
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/file:opacity-100 transition-opacity flex items-center justify-center">
                              <ArrowRight className="w-5 h-5 -rotate-45" />
                            </div>
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="pt-8 border-t border-white/10">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center">
                      <User className="w-6 h-6 text-white/20" />
                    </div>
                    <div>
                      <div className="text-sm font-bold">{complaint.isAnonymous ? "Anonymous Student" : complaint.studentName}</div>
                      <div className="text-[10px] text-white/40 uppercase tracking-widest">Reporter</div>
                    </div>
                  </div>
                </div>

                {user.role === 'warden' && complaint.status !== 'resolved' && (
                  <button 
                    onClick={handleResolve}
                    disabled={loading}
                    className="w-full bg-green-500 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-green-600 transition-all disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-5 h-5" /> MARK AS RESOLVED
                  </button>
                )}
              </div>              {/* Chat Pane */}
              <div className="flex flex-col bg-white/[0.03] h-[600px] md:h-full overflow-hidden border-t md:border-t-0 md:border-l border-white/10">
                <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-white/40" />
                    <span className="text-xs font-bold uppercase tracking-widest">Progress & Chat</span>
                  </div>
                  {complaint.status === 'resolved' && (
                    <span className="text-[10px] font-bold uppercase tracking-widest text-green-400 bg-green-400/10 px-2 py-1 rounded">Resolved</span>
                  )}
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
                  {updates.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-8">
                      <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-4">
                        <Clock className="w-6 h-6 text-white/20" />
                      </div>
                      <p className="text-xs text-white/20 uppercase tracking-widest leading-relaxed">No progress updates yet. <br /> Start a conversation.</p>
                    </div>
                  ) : (
                    updates.map((update) => (
                      <div key={update.id} className={cn(
                        "flex flex-col max-w-[85%]",
                        update.authorId === user.uid ? "ml-auto items-end" : "items-start"
                      )}>
                        <div className={cn(
                          "p-3 rounded-2xl text-sm shadow-lg",
                          update.authorId === user.uid ? "bg-white text-black" : "bg-white/10 text-white border border-white/5"
                        )}>
                          {update.text}
                          {update.attachments?.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-2">
                              {update.attachments.map((url, i) => {
                                const isImage = url.match(/\.(jpg|jpeg|png|gif|webp)/i) || url.includes('image');
                                return (
                                  <a key={i} href={url} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-lg overflow-hidden border border-white/10 bg-white/5 flex items-center justify-center group/file relative">
                                    {isImage ? (
                                      <img src={url} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                    ) : (
                                      <FileText className="w-6 h-6 text-white/40 group-hover/file:text-white transition-colors" />
                                    )}
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/file:opacity-100 transition-opacity flex items-center justify-center">
                                      <ArrowRight className="w-4 h-4 -rotate-45" />
                                    </div>
                                  </a>
                                );
                              })}
                            </div>
                          )}
                        </div>
                        <span className="text-[8px] uppercase tracking-widest text-white/20 mt-1">
                          {update.authorRole} • {new Date(update.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    ))
                  )}
                  <div ref={chatEndRef} />
                </div>

                {complaint.status !== 'resolved' ? (
                  <form onSubmit={handlePostUpdate} className="p-4 border-t border-white/10 bg-black/60 backdrop-blur-md mt-auto">
                    {chatFiles.length > 0 && (
                      <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
                        {chatFiles.map((file, i) => (
                          <div key={i} className="relative w-16 h-16 rounded-xl bg-white/5 border border-white/10 flex-shrink-0 overflow-hidden group">
                            <button 
                              type="button"
                              onClick={() => setChatFiles(chatFiles.filter((_, idx) => idx !== i))}
                              className="absolute top-1 right-1 z-10 bg-white text-black rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                            >
                              <X className="w-3 h-3" />
                            </button>
                            {file.type.startsWith('image/') ? (
                              <img src={URL.createObjectURL(file)} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-white/5">
                                <FileText className="w-6 h-6 text-white/20" />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <button 
                        type="button"
                        onClick={() => chatFileInputRef.current?.click()}
                        className="p-3 bg-white/10 rounded-xl hover:bg-white/20 transition-colors text-white/60 hover:text-white flex-shrink-0 border border-white/10"
                        title="Attach files"
                      >
                        <Paperclip className="w-5 h-5" />
                      </button>
                      <input 
                        type="text" 
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-white/40 transition-all text-white"
                      />
                      <button 
                        type="submit"
                        disabled={loading || (!newMessage.trim() && chatFiles.length === 0)}
                        className="p-3 bg-white text-black rounded-xl hover:bg-white/90 transition-all disabled:opacity-50 flex-shrink-0 shadow-lg"
                      >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <SendHorizontal className="w-5 h-5" />}
                      </button>
                    </div>
                    <input 
                      type="file" 
                      multiple 
                      ref={chatFileInputRef} 
                      onChange={(e) => handleFileUpload(e.target.files, true)} 
                      className="hidden" 
                    />
                  </form>
                ) : (
                  <div className="p-4 border-t border-white/10 bg-black/20 text-center">
                    <p className="text-[10px] text-white/20 uppercase tracking-widest">This complaint is resolved. Chat is disabled.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
