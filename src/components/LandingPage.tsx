import { motion, useScroll, useTransform, AnimatePresence } from "motion/react";
import { Link } from "react-router-dom";
import { 
  ArrowRight, Shield, Zap, Clock, MessageSquare, CheckCircle, 
  Users, Smartphone, Bell, Lock, Globe, 
  Sparkles, Activity, Camera, EyeOff, LayoutGrid,
  Trash2, XCircle, Ban, FileX, Layout, ListChecks
} from "lucide-react";
import { UserProfile } from "../types";
import { useRef, useState } from "react";

export default function LandingPage({ user }: { user: UserProfile | null }) {
  const containerRef = useRef(null);
  const [activeTab, setActiveTab] = useState<'student' | 'warden'>('student');

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const y1 = useTransform(scrollYProgress, [0, 1], [0, -400]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, 400]);
  const rotate = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const scaleHero = useTransform(scrollYProgress, [0, 0.2], [1, 0.8]);
  const opacityHero = useTransform(scrollYProgress, [0, 0.2], [1, 0]);

  return (
    <div ref={containerRef} className="relative overflow-hidden bg-black text-white selection:bg-white selection:text-black">
      {/* Easter Egg: Floating Background Elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div 
          style={{ y: y1, rotate }}
          className="absolute top-1/4 -left-20 w-96 h-96 bg-white/5 rounded-full blur-3xl"
        />
        <motion.div 
          style={{ y: y2, rotate: -rotate }}
          className="absolute top-3/4 -right-20 w-[600px] h-[600px] bg-white/[0.03] rounded-full blur-3xl"
        />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.05),transparent_70%)]" />
      </div>

      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-6">
        <motion.div 
          style={{ scale: scaleHero, opacity: opacityHero }}
          className="relative z-10 text-center max-w-6xl mx-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="mb-12 inline-block px-4 py-1 rounded-full border border-white/10 bg-white/5 text-[10px] font-mono tracking-[0.3em] text-white/40 uppercase"
          >
            <Sparkles className="w-3 h-3 inline-block mr-2 mb-0.5 text-white/60" />
            The Future of Hostel Management
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-7xl md:text-[11vw] font-bold tracking-tighter mb-12 leading-[0.85]"
          >
            SEAMLESS <br />
            <span className="text-white/20 italic font-serif">RESOLUTION.</span>
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-lg md:text-2xl text-white/40 max-w-3xl mx-auto mb-16 leading-relaxed font-light"
          >
            Your hostel is your sanctuary. We bridge the gap between <br className="hidden md:block" />
            your concerns and their resolution with empathy.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex flex-col md:flex-row items-center justify-center gap-6"
          >
            {user ? (
              <Link 
                to="/dashboard" 
                className="group bg-white text-black px-12 py-6 rounded-full font-bold flex items-center gap-2 hover:bg-white/90 transition-all hover:scale-105 shadow-[0_0_40px_rgba(255,255,255,0.1)]"
              >
                GO TO DASHBOARD <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            ) : (
              <>
                <Link 
                  to="/register" 
                  className="group bg-white text-black px-12 py-6 rounded-full font-bold flex items-center gap-2 hover:bg-white/90 transition-all hover:scale-105 shadow-[0_0_40px_rgba(255,255,255,0.1)]"
                >
                  GET STARTED <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link 
                  to="/login" 
                  className="px-12 py-6 rounded-full font-bold border border-white/10 hover:bg-white/5 transition-all backdrop-blur-sm"
                >
                  SIGN IN
                </Link>
              </>
            )}
          </motion.div>
        </motion.div>

        {/* Hand Inspiration Graphic (Dotted Aesthetic) */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="relative w-full max-w-7xl mx-auto mt-24 pointer-events-none select-none overflow-hidden h-[400px] md:h-[700px]"
        >
          <div 
            className="absolute inset-0 opacity-70 grayscale contrast-[5] brightness-[1.4]"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&q=80&w=2070')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center 60%',
              maskImage: 'url("data:image/svg+xml,%3Csvg width=\'8\' height=\'8\' viewBox=\'0 0 8 8\' fill=\'none\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M4 0L8 4L4 8L0 4L4 0Z\' fill=\'black\'/%3E%3C/svg%3E")',
              maskSize: '10px 10px',
              WebkitMaskImage: 'url("data:image/svg+xml,%3Csvg width=\'8\' height=\'8\' viewBox=\'0 0 8 8\' fill=\'none\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M4 0L8 4L4 8L0 4L4 0Z\' fill=\'black\'/%3E%3C/svg%3E")',
              WebkitMaskSize: '10px 10px',
            }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center px-6">
              <motion.p 
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5, duration: 1 }}
                className="text-xl md:text-4xl font-serif italic text-white tracking-tight leading-tight max-w-4xl mx-auto drop-shadow-[0_0_20px_rgba(0,0,0,1)]"
              >
                "We understand that behind every report is a student who just wants to feel at home."
              </motion.p>
            </div>
          </div>
          {/* Bottom Fade to Black */}
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black to-transparent" />
        </motion.div>

        {/* Scroll Indicator Easter Egg */}
        <motion.div 
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-20"
        >
          <div className="w-[1px] h-12 bg-gradient-to-b from-white to-transparent" />
          <span className="text-[10px] uppercase tracking-widest">Scroll</span>
        </motion.div>
      </section>

      {/* Features Marquee */}
      <section className="py-20 border-y border-white/5 bg-white/[0.01] overflow-hidden">
        <div className="flex whitespace-nowrap animate-marquee">
          {[
            { icon: <Zap className="w-6 h-6" />, label: "Instant Filing" },
            { icon: <Shield className="w-6 h-6" />, label: "Secure & Private" },
            { icon: <MessageSquare className="w-6 h-6" />, label: "Real-time Chat" },
            { icon: <Clock className="w-6 h-6" />, label: "Priority Queue" },
            { icon: <CheckCircle className="w-6 h-6" />, label: "Media Proof" },
            { icon: <Bell className="w-6 h-6" />, label: "Smart Alerts" },
            { icon: <Smartphone className="w-6 h-6" />, label: "Mobile First" },
            { icon: <Lock className="w-6 h-6" />, label: "Encrypted" },
            { icon: <Globe className="w-6 h-6" />, label: "Centralized" }
          ].map((feature, i) => (
            <div key={i} className="flex items-center gap-6 mx-12">
              <div className="text-white/20">{feature.icon}</div>
              <span className="text-2xl font-bold text-white/10 tracking-tighter uppercase">{feature.label}</span>
              <div className="w-2 h-2 rounded-full bg-white/5" />
            </div>
          ))}
          {/* Duplicate for seamless loop */}
          {[
            { icon: <Zap className="w-6 h-6" />, label: "Instant Filing" },
            { icon: <Shield className="w-6 h-6" />, label: "Secure & Private" },
            { icon: <MessageSquare className="w-6 h-6" />, label: "Real-time Chat" },
            { icon: <Clock className="w-6 h-6" />, label: "Priority Queue" },
            { icon: <CheckCircle className="w-6 h-6" />, label: "Media Proof" },
            { icon: <Bell className="w-6 h-6" />, label: "Smart Alerts" },
            { icon: <Smartphone className="w-6 h-6" />, label: "Mobile First" },
            { icon: <Lock className="w-6 h-6" />, label: "Encrypted" },
            { icon: <Globe className="w-6 h-6" />, label: "Centralized" }
          ].map((feature, i) => (
            <div key={`dup-${i}`} className="flex items-center gap-6 mx-12">
              <div className="text-white/20">{feature.icon}</div>
              <span className="text-2xl font-bold text-white/10 tracking-tighter uppercase">{feature.label}</span>
              <div className="w-2 h-2 rounded-full bg-white/5" />
            </div>
          ))}
        </div>
      </section>

      {/* Bento Grid Advantage */}
      <section className="py-32 px-6 max-w-7xl mx-auto">
        <div className="mb-20">
          <h2 className="text-4xl md:text-7xl font-bold tracking-tighter mb-4">THE ADVANTAGE.</h2>
          <p className="text-white/40">Tools built specifically for the hostel ecosystem</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 auto-rows-[250px]">
          <motion.div 
            whileHover={{ scale: 0.98 }}
            className="md:col-span-2 md:row-span-2 p-10 rounded-[2rem] bg-white text-black flex flex-col justify-between overflow-hidden relative group"
          >
            <div className="relative z-10">
              <h3 className="text-4xl font-bold tracking-tighter mb-4">99.9% <br />UPTIME.</h3>
              <p className="text-black/60 max-w-[200px]">Always available when you need to report an emergency.</p>
            </div>
            <Activity className="absolute -bottom-10 -right-10 w-64 h-64 text-black/5 group-hover:text-black/10 transition-all" />
            <div className="relative z-10 flex items-center gap-2 text-sm font-bold">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              SYSTEMS OPERATIONAL
            </div>
          </motion.div>

          <motion.div 
            whileHover={{ scale: 0.98 }}
            className="md:col-span-2 p-10 rounded-[2rem] bg-white/5 border border-white/10 flex flex-col justify-between group"
          >
            <Camera className="w-10 h-10 text-white/40 group-hover:text-white transition-colors" />
            <div>
              <h3 className="text-2xl font-bold tracking-tight mb-2 uppercase">MEDIA ATTACHMENTS.</h3>
              <p className="text-white/40 text-sm">Attach photos or videos to your reports for faster resolution and clear evidence.</p>
            </div>
          </motion.div>

          <motion.div 
            whileHover={{ scale: 0.98 }}
            className="p-10 rounded-[2rem] bg-white/5 border border-white/10 flex flex-col justify-between group"
          >
            <EyeOff className="w-8 h-8 text-white/40 group-hover:text-white transition-colors" />
            <h4 className="text-lg font-bold uppercase tracking-tighter">ANONYMOUS <br /><span className="text-white/20">REPORTS</span></h4>
          </motion.div>

          <motion.div 
            whileHover={{ scale: 0.98 }}
            className="p-10 rounded-[2rem] bg-white/5 border border-white/10 flex flex-col justify-between group"
          >
            <LayoutGrid className="w-8 h-8 text-white/40 group-hover:text-white transition-colors" />
            <h4 className="text-lg font-bold uppercase tracking-tighter">SMART <br /><span className="text-white/20">CATEGORIES</span></h4>
          </motion.div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-32 px-6 max-w-7xl mx-auto border-t border-white/5">
        <div className="mb-20 text-center">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-8xl font-bold tracking-tighter mb-4"
          >
            HOW IT WORKS
          </motion.h2>
          <p className="text-white/40">Three simple steps to a better hostel experience.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-20 relative">
          <div className="hidden md:block absolute top-1/2 left-0 w-full h-[1px] bg-white/10 -translate-y-1/2 -z-10" />
          
          {[
            { step: "01", title: "File", desc: "Submit your issue with photos and a description. Categorize it for faster routing." },
            { step: "02", title: "Track", desc: "Monitor progress in real-time. Chat with your warden if they need more info." },
            { step: "03", title: "Resolve", desc: "Get notified once fixed. View proof of resolution and close the ticket." }
          ].map((item, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.2 }}
              className="relative bg-black p-8 text-center group"
            >
              <div className="w-20 h-20 bg-white text-black rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-8 group-hover:scale-110 transition-transform shadow-[0_0_30px_rgba(255,255,255,0.2)]">
                {item.step}
              </div>
              <h3 className="text-3xl font-bold mb-4 tracking-tighter">{item.title}</h3>
              <p className="text-white/40 leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Warden vs Student Section */}
      <section className="py-32 px-6 bg-white/[0.01] border-y border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-end justify-between mb-20 gap-8">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-5xl md:text-8xl font-bold tracking-tighter">
                BUILT FOR <br /><span className="text-white/20">EVERYONE.</span>
              </h2>
            </motion.div>

            <div className="flex bg-white/5 p-1 rounded-full border border-white/10 relative">
              <button
                onClick={() => setActiveTab('student')}
                className={`relative z-10 px-8 py-3 rounded-full text-xs font-bold tracking-widest uppercase transition-colors duration-300 ${
                  activeTab === 'student' ? 'text-black' : 'text-white/40 hover:text-white'
                }`}
              >
                Student
                {activeTab === 'student' && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-white rounded-full -z-10"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
              </button>
              <button
                onClick={() => setActiveTab('warden')}
                className={`relative z-10 px-8 py-3 rounded-full text-xs font-bold tracking-widest uppercase transition-colors duration-300 ${
                  activeTab === 'warden' ? 'text-black' : 'text-white/40 hover:text-white'
                }`}
              >
                Warden
                {activeTab === 'warden' && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-white rounded-full -z-10"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-24 items-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                className="space-y-12"
              >
                {activeTab === 'student' ? (
                  <>
                    <div className="flex gap-8 group">
                      <div className="w-16 h-16 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 group-hover:bg-white group-hover:text-black transition-all">
                        <Smartphone className="w-8 h-8" />
                      </div>
                      <div>
                        <h4 className="text-xl font-bold mb-3 tracking-tight uppercase">Mobile Reporting</h4>
                        <p className="text-white/40 leading-relaxed">No more running to the warden's office. File from your room, track from your phone, and get things fixed faster.</p>
                      </div>
                    </div>
                    <div className="flex gap-8 group">
                      <div className="w-16 h-16 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 group-hover:bg-white group-hover:text-black transition-all">
                        <MessageSquare className="w-8 h-8" />
                      </div>
                      <div>
                        <h4 className="text-xl font-bold mb-3 tracking-tight uppercase">Direct Communication</h4>
                        <p className="text-white/40 leading-relaxed">Chat directly with the maintenance team. Clarify issues instantly and avoid misunderstandings.</p>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex gap-8 group">
                      <div className="w-16 h-16 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 group-hover:bg-white group-hover:text-black transition-all">
                        <Layout className="w-8 h-8" />
                      </div>
                      <div>
                        <h4 className="text-xl font-bold mb-3 tracking-tight uppercase">Central Dashboard</h4>
                        <p className="text-white/40 leading-relaxed">A centralized dashboard to manage all complaints. Prioritize by urgency, block, or category.</p>
                      </div>
                    </div>
                    <div className="flex gap-8 group">
                      <div className="w-16 h-16 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 group-hover:bg-white group-hover:text-black transition-all">
                        <ListChecks className="w-8 h-8" />
                      </div>
                      <div>
                        <h4 className="text-xl font-bold mb-3 tracking-tight uppercase">Smart Analytics</h4>
                        <p className="text-white/40 leading-relaxed">Track resolution times, common issues, and maintenance efficiency with automated reporting.</p>
                      </div>
                    </div>
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative aspect-square rounded-[3rem] overflow-hidden border border-white/10 bg-white/5 p-12 flex items-center justify-center group"
            >
              <AnimatePresence mode="wait">
                <motion.div 
                  key={activeTab}
                  initial={{ opacity: 0, scale: 0.95, rotate: -2 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 1.05, rotate: 2 }}
                  transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                  className="w-full h-full rounded-[2rem] bg-black/60 border border-white/5 p-8 space-y-6 shadow-2xl relative overflow-hidden"
                >
                  <div className="h-6 w-1/3 bg-white/10 rounded-full" />
                  <div className="grid grid-cols-3 gap-6">
                    <div className="h-24 bg-white/5 rounded-2xl border border-white/5" />
                    <div className="h-24 bg-white/5 rounded-2xl border border-white/5" />
                    <div className="h-24 bg-white/5 rounded-2xl border border-white/5" />
                  </div>
                  <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="h-16 bg-white/5 rounded-2xl border border-white/5 flex items-center px-6 gap-6">
                        <div className="w-8 h-8 rounded-full bg-white/10" />
                        <div className="h-3 w-1/2 bg-white/10 rounded-full" />
                      </div>
                    ))}
                  </div>

                  {/* Contextual Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-8">
                    <div className="text-[10px] font-mono text-white/40 uppercase tracking-widest">
                      {activeTab === 'student' ? 'Student Interface v2.4' : 'Warden Command Center v1.0'}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
              
              {/* Floating UI Elements (Easter Egg) */}
              <AnimatePresence mode="wait">
                <motion.div 
                  key={`bubble-1-${activeTab}`}
                  initial={{ opacity: 0, scale: 0.5, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.5, y: -20 }}
                  className="absolute top-20 right-10 p-6 bg-white text-black rounded-3xl font-bold text-sm shadow-[0_20px_50px_rgba(255,255,255,0.2)] z-20"
                >
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 4, repeat: Infinity }}
                  >
                    {activeTab === 'student' ? 'NEW COMPLAINT!' : 'URGENT TASK!'}
                  </motion.div>
                </motion.div>
              </AnimatePresence>

              <AnimatePresence mode="wait">
                <motion.div 
                  key={`bubble-2-${activeTab}`}
                  initial={{ opacity: 0, scale: 0.5, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.5, y: -20 }}
                  className="absolute bottom-20 left-10 p-6 bg-green-500 text-white rounded-3xl font-bold text-sm shadow-[0_20px_50px_rgba(34,197,94,0.3)] z-20"
                >
                  <motion.div
                    animate={{ y: [0, 10, 0] }}
                    transition={{ duration: 5, repeat: Infinity, delay: 1 }}
                  >
                    {activeTab === 'student' ? 'RESOLVED ✓' : 'ASSIGNED ✓'}
                  </motion.div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Flaws of Traditional Systems Section */}
      <section className="py-32 px-6 max-w-7xl mx-auto border-t border-white/5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
          <div>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-6xl md:text-8xl font-black tracking-tighter mb-8 leading-[0.85]">
                BREAK FREE <br />
                <span className="text-white/20">FROM THE PAST.</span>
              </h2>
              <p className="text-xl text-white/40 max-w-md leading-relaxed">
                Manual registers and office visits belong in the last decade. Experience a system that respects your time and your peace of mind.
              </p>
              <div className="mt-12 flex items-center gap-4 text-sm font-mono text-white/20 uppercase tracking-widest">
                <Ban className="w-5 h-5" />
                No more compromise
              </div>
            </motion.div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { 
                icon: <FileX className="w-6 h-6 text-red-500/50" />, 
                title: "Paper Trails", 
                desc: "Lost forms and messy registers are a thing of the past. Digital precision only." 
              },
              { 
                icon: <Clock className="w-6 h-6 text-orange-500/50" />, 
                title: "The Black Hole", 
                desc: "Stop wondering if your complaint was seen. Get real-time status updates." 
              },
              { 
                icon: <XCircle className="w-6 h-6 text-yellow-500/50" />, 
                title: "Office Hours", 
                desc: "No more waiting for the warden. File your report 24/7 from your room." 
              },
              { 
                icon: <Trash2 className="w-6 h-6 text-blue-500/50" />, 
                title: "Misplaced Info", 
                desc: "Photos and videos eliminate 'he-said, she-said' disputes instantly." 
              }
            ].map((flaw, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-8 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all group relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  {flaw.icon}
                </div>
                <div className="text-xl font-bold tracking-tight mb-3 uppercase">
                  {flaw.title}
                </div>
                <p className="text-sm text-white/40 leading-relaxed">
                  {flaw.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-40 px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-white opacity-[0.02] -skew-y-6 translate-y-20" />
        <div className="relative z-10 max-w-4xl mx-auto">
          <h2 className="text-6xl md:text-9xl font-bold tracking-tighter mb-12">READY TO <br /><span className="text-white/20">UPGRADE?</span></h2>
          <Link 
            to={user ? "/dashboard" : "/register"}
            className="inline-flex items-center gap-4 bg-white text-black px-16 py-8 rounded-full text-2xl font-black hover:scale-105 transition-transform shadow-[0_0_60px_rgba(255,255,255,0.2)]"
          >
            {user ? "GO TO DASHBOARD" : "GET STARTED NOW"} <ArrowRight className="w-8 h-8" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 border-t border-white/5 px-6 relative overflow-hidden">
        <div className="max-w-7xl mx-auto flex flex-col gap-12">
          <div className="flex flex-col md:flex-row justify-center items-center gap-8">
            {/* Teammates Scrolling Animation */}
            <div className="max-w-4xl w-full overflow-hidden py-4 border-y border-white/10 px-4">
              <div className="flex whitespace-nowrap animate-marquee-slow">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="flex items-center gap-16 mx-8">
                    {["MOKSHITH", "DRK", "VIVEK", "KEDAR", "ABHI"].map((name) => (
                      <span key={name} className="text-sm md:text-base font-black text-white/70 uppercase tracking-[0.5em] hover:text-white transition-all cursor-default hover:scale-110 inline-block">
                        {name}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 40s linear infinite;
        }
        .animate-marquee-slow {
          animation: marquee 60s linear infinite;
        }
      `}</style>
    </div>
  );
}
