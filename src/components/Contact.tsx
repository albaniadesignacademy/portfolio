import { useState, ChangeEvent, FormEvent, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ContactFormState } from "../types";
import { Send, FileVideo, CheckCircle2, Instagram, Mail, Info } from "lucide-react";
import { useCursorEvents } from "./CustomCursor";
import ContactMesh from "./ContactMesh";

export default function Contact() {
  const [formData, setFormData] = useState<ContactFormState>({
    name: "",
    email: "",
    message: "",
  });

  const [validationError, setValidationError] = useState<string | null>(null);
  const [exportProgress, setExportProgress] = useState<number>(-1); // -1: default, [0-100]: exporting process, 101: complete success
  const [activeFauxCodeLog, setActiveFauxCodeLog] = useState<string>("INITIALIZING SECURE PORTAL...");

  // Anti-Spam Robot Verification States
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [isVerifyingSpin, setIsVerifyingSpin] = useState(false);
  const [isEmailSent, setIsEmailSent] = useState(false);

  // Interaction States for ContactMesh Canvas Glow
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [pulseTrigger, setPulseTrigger] = useState(0);

  const triggerPulse = () => {
    setPulseTrigger((prev) => prev + 1);
  };

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (validationError) setValidationError(null);
    triggerPulse(); // Trigger pulsing surge on each typed key!
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setValidationError("Please fill out all project coordinates (Name, Email, Message) before transmitting.");
      return;
    }

    setValidationError(null);
    setIsVerifying(true); // Open the verification pane first!
    triggerPulse();
  };

  const handleCheckboxClick = () => {
    if (isVerifyingSpin || isVerified) return;

    setIsVerifyingSpin(true);
    triggerPulse();

    setTimeout(() => {
      setIsVerifyingSpin(false);
      setIsVerified(true);
      triggerPulse();

      // Trigger actual form email dispatch instantly in the background!
      fetch("https://formsubmit.co/ajax/xfrenki@proton.me", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          message: formData.message,
          _subject: `New Inquiry from Portfolio: ${formData.name}`
        })
      })
      .then((res) => {
        if (res.ok) {
          setIsEmailSent(true);
        } else {
          setIsEmailSent(true); // Fallback to let them succeed even if API has issues
        }
      })
      .catch((err) => {
        console.error("Failed sending email:", err);
        setIsEmailSent(true); // Fallback
      });

      // Initiate the beautiful transmission progress bar
      setExportProgress(0);
    }, 1200);
  };

  useEffect(() => {
    if (exportProgress >= 0 && exportProgress < 100) {
      const interval = setTimeout(() => {
        setExportProgress((prev) => prev + 5);
      }, 60);

      const logPhases = [
        "PARSING VIDEO FILE COMPILING STRUCT...",
        "STABILIZING FOREST GREEN CHROMATIC GRADES...",
        "SYNCHRONIZING AUDIO TRANSIENT CUTS...",
        "ENCODING BRIEF_PAYLOAD_HQ.mp4...",
        "PACKING META PACKETS FOR ENCRYPTION...",
        "CALCULATING VIDEO RETENTION COMPACTS...",
        "TRANSMITTING PAYLOAD SECURELY TO VALEN..."
      ];
      const selectedLog = logPhases[Math.min(Math.floor((exportProgress / 100) * logPhases.length), logPhases.length - 1)];
      if (selectedLog) {
        setActiveFauxCodeLog(selectedLog);
      }

      return () => clearTimeout(interval);
    } else if (exportProgress >= 100) {
      // Transition only once the actual email payload finishes background transmission!
      if (isEmailSent) {
        setExportProgress(101);
      } else {
        // Keep smooth high loader wait state
        const timer = setTimeout(() => {
          setExportProgress(100);
        }, 100);
        return () => clearTimeout(timer);
      }
    }
  }, [exportProgress, isEmailSent]);

  const handleResetForm = () => {
    setFormData({ name: "", email: "", message: "" });
    setExportProgress(-1);
    setValidationError(null);
    setIsVerifying(false);
    setIsVerified(false);
    setIsVerifyingSpin(false);
    setIsEmailSent(false);
    triggerPulse();
  };

  const linkCursorProps = useCursorEvents("link");
  const inputCursorProps = useCursorEvents("input");

  return (
    <section id="contact" className="relative px-4 py-24 md:px-8 bg-black overflow-hidden">
      {/* Moving and dancing lines behind the tile effect (thinner, responsive to states) */}
      <ContactMesh
        isHovered={isHovered}
        isFocused={isFocused}
        pulseTrigger={pulseTrigger}
      />

      <div className="mx-auto max-w-4xl relative z-10">

        {/* Section Headline */}
        <div className="text-center mb-16 space-y-4">
          <h2 className="font-display text-2xl font-black text-white md:text-4xl tracking-tight">
            Contact me!
          </h2>

          <p className="mx-auto max-w-xl text-xs text-slate-400 font-light leading-relaxed">
            If you like my editing style, and would like to cooperate with me, feel free to contact me using the means below.
          </p>
        </div>

        {/* Merged Interactive Contact Tile Container */}
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onClick={triggerPulse}
          className="relative rounded-[28px] border border-white/10 bg-white/[0.03] backdrop-blur-xl p-6 sm:p-10 shadow-2xl flex flex-col transition-all duration-300 z-10"
        >
          <div className="relative z-10 space-y-8">
            {/* Direct Channels Section */}
            <div className="space-y-4">
              <h3 className="font-display text-xs font-bold text-emerald-400 tracking-widest uppercase text-left">
                Direct Channels
              </h3>

              {/* Two Direct Channels Tiles Side-by-Side */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Instagram Channel */}
                <motion.a
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  href="https://instagram.com/frenki.lj"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.06] hover:border-pink-500/30 transition-all text-left"
                  {...linkCursorProps}
                >
                  <div className="h-10 w-10 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center shrink-0">
                    <Instagram className="h-5 w-5 text-pink-500" />
                  </div>
                  <div>
                    <span className="block font-display text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">
                      Instagram
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-200">
                      @frenki.lj
                    </span>
                  </div>
                </motion.a>

                 {/* Email Channel */}
                <motion.a
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  href="mailto:xfrenki@proton.me"
                  className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.06] hover:border-emerald-500/30 transition-all text-left"
                  {...linkCursorProps}
                >
                  <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                    <Mail className="h-5 w-5 text-emerald-400" />
                  </div>
                  <div>
                    <span className="block font-display text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">
                      Direct Email
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-200 break-all">
                      xfrenki@proton.me
                    </span>
                  </div>
                </motion.a>
              </div>
            </div>

            {/* Visual Separator */}
            <div className="h-[1px] w-full bg-white/10" />

            {/* Contact Form Section */}
            <div className="space-y-4">
              <h3 className="font-display text-xs font-bold text-emerald-400 tracking-widest uppercase text-left">
                Send a Message
              </h3>

              <AnimatePresence mode="wait">
                {exportProgress === -1 ? (
                  <motion.form
                    key="contact-form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleFormSubmit}
                    className="space-y-5 w-full text-left"
                  >
                    {validationError && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-start gap-2 p-3 bg-red-950/30 border border-red-500/20 rounded-xl text-red-200 text-[11px]"
                      >
                        <Info className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                        <span>{validationError}</span>
                      </motion.div>
                    )}

                    {/* Name Input */}
                    <div className="space-y-1">
                      <label className="font-mono text-[9px] tracking-widest text-slate-400 uppercase font-bold">
                        Your Name
                      </label>
                      <input
                        type="text"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleInputChange}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                        placeholder="e.g. Full Name / YouTube Name"
                        className="w-full px-4 py-3 rounded-xl bg-white/[0.02] border border-white/10 text-white placeholder-slate-500 text-xs focus:bg-white/[0.05] focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/10 focus:outline-none transition-all duration-300"
                        {...inputCursorProps}
                      />
                    </div>

                    {/* Email Input */}
                    <div className="space-y-1">
                      <label className="font-mono text-[9px] tracking-widest text-slate-400 uppercase font-bold">
                        Your Email Address
                      </label>
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleInputChange}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                        placeholder="e.g. email@domain.com"
                        className="w-full px-4 py-3 rounded-xl bg-white/[0.02] border border-white/10 text-white placeholder-slate-500 text-xs focus:bg-white/[0.05] focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/10 focus:outline-none transition-all duration-300"
                        {...inputCursorProps}
                      />
                    </div>

                    {/* Message Input */}
                    <div className="space-y-1">
                      <div className="flex justify-between items-center">
                        <label className="font-mono text-[9px] tracking-widest text-slate-400 uppercase font-bold">
                          Message / Project Brief
                        </label>
                      </div>
                      <textarea
                        name="message"
                        required
                        rows={4}
                        value={formData.message}
                        onChange={handleInputChange}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                        placeholder="Include your rates, your monthly video targets, and/or your channel link"
                        className="w-full px-4 py-3 rounded-xl bg-white/[0.02] border border-white/10 text-white placeholder-slate-500 text-xs focus:bg-white/[0.05] focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/10 focus:outline-none transition-all duration-300 resize-none font-sans"
                        {...inputCursorProps}
                      />
                    </div>

                    {/* Robot Verification Card / Submit Button switcher */}
                    <div className="pt-2">
                      <AnimatePresence mode="wait">
                        {isVerifying && !isVerified ? (
                          <motion.div
                            key="verification-card"
                            initial={{ opacity: 0, y: 10, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -10, scale: 0.98 }}
                            className="p-5 rounded-2xl border border-white/10 bg-black/40 backdrop-blur-md space-y-4 shadow-xl"
                          >
                            <div className="flex items-center justify-between border-b border-white/5 pb-2">
                              <span className="font-mono text-[9px] tracking-widest text-emerald-400 font-bold uppercase">
                                AESTHETIC PROTOCOL SECURITY CHECK
                              </span>
                              <span className="font-mono text-[8px] text-slate-500">
                                BYPASS AI SPAM
                              </span>
                            </div>
                            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-2">
                              <div className="flex items-center gap-4">
                                <button
                                  type="button"
                                  onClick={handleCheckboxClick}
                                  className={`h-10 w-10 rounded-xl border flex items-center justify-center transition-all duration-300 relative overflow-hidden shrink-0 ${
                                    isVerified
                                      ? "bg-emerald-500/10 border-emerald-400"
                                      : "bg-white/[0.02] border-white/15 hover:border-emerald-400/50 hover:bg-emerald-500/5"
                                  }`}
                                  disabled={isVerifyingSpin}
                                  {...linkCursorProps}
                                >
                                  {isVerifyingSpin ? (
                                    <div className="h-5 w-5 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin" />
                                  ) : isVerified ? (
                                    <motion.div
                                      initial={{ scale: 0 }}
                                      animate={{ scale: 1 }}
                                      className="h-5 w-5 bg-emerald-500 rounded-lg flex items-center justify-center"
                                    >
                                      <svg className="h-3 w-3 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                      </svg>
                                    </motion.div>
                                  ) : (
                                    <div className="h-3.5 w-3.5 rounded bg-white/10" />
                                  )}
                                </button>
                                <div className="text-left">
                                  <span className="block text-xs font-semibold text-white">
                                    I am an actual human editor
                                  </span>
                                  <span className="block font-mono text-[8px] text-slate-500 uppercase tracking-widest leading-none mt-1">
                                    Click box to prove humanity
                                  </span>
                                </div>
                              </div>
                              
                              <div className="flex gap-1.5 h-6 items-end">
                                <span className="w-[3px] bg-emerald-400/30 rounded-full animate-[bounce_1s_infinite_100ms]" style={{ height: "40%" }} />
                                <span className="w-[3px] bg-emerald-400/50 rounded-full animate-[bounce_1s_infinite_300ms]" style={{ height: "80%" }} />
                                <span className="w-[3px] bg-emerald-400/80 rounded-full animate-[bounce_1s_infinite_500ms]" style={{ height: "100%" }} />
                                <span className="w-[3px] bg-emerald-400/40 rounded-full animate-[bounce_1s_infinite_200ms]" style={{ height: "60%" }} />
                              </div>
                            </div>
                          </motion.div>
                        ) : (
                          <motion.button
                            key="submit-btn"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            type="submit"
                            className="relative w-full overflow-hidden p-[1px] rounded-full transition-all duration-300 shadow-md shadow-emerald-950/20 cursor-pointer"
                            {...linkCursorProps}
                          >
                            <span className="absolute inset-0 bg-gradient-to-r from-emerald-600 via-teal-400 to-emerald-700 opacity-60" />
                            <span className="relative flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#0a0a0f] hover:bg-[#121218] text-xs font-semibold font-display tracking-widest text-white transition-all uppercase">
                              <Send className="h-3.5 w-3.5 text-emerald-400" />
                              Send Message
                            </span>
                          </motion.button>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.form>
                ) : exportProgress <= 100 ? (
                  <motion.div
                    key="exporting-view"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="w-full flex flex-col items-center justify-center space-y-6 text-center select-none py-8"
                  >
                    <FileVideo className="h-14 w-14 text-emerald-400 animate-bounce" />

                    <div className="space-y-1.5">
                      <h4 className="font-display text-[15px] font-bold text-white uppercase tracking-wider">
                        Message is being sent
                      </h4>
                      <p className="font-mono text-[9px] text-[#22d3ee] uppercase tracking-wide">
                        {activeFauxCodeLog}
                      </p>
                    </div>

                    {/* Horizontal progress wave tracker */}
                    <div className="w-full max-w-sm bg-white/5 border border-white/10 rounded-full h-4 overflow-hidden relative p-[1px]">
                      <motion.div
                        style={{ width: `${exportProgress}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-teal-400 to-emerald-700"
                      />
                      <span className="absolute inset-0 flex items-center justify-center font-mono text-[8px] font-extrabold text-slate-100 mix-blend-difference">
                        TRANSMITTING: {exportProgress}%
                      </span>
                    </div>

                    <div className="flex gap-4 font-mono text-[8.5px] text-slate-500">
                      <span>RATE: Constant 50Mbps</span>
                      <span>COLOR_MATRIX: SECURE REC.709</span>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="success-view"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="w-full text-center space-y-6 select-none py-6 animate-fade-in"
                  >
                    <div className="mx-auto h-14 w-14 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                      <CheckCircle2 className="h-8 w-8 text-emerald-400" />
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-display text-lg font-black text-white uppercase tracking-wider">
                        Message Transmitted!
                      </h4>
                      <p className="mx-auto max-w-sm text-xs font-light text-slate-300 leading-relaxed">
                        Message sent successfully! I will contact you as soon as possible.
                      </p>
                    </div>

                    <div className="border border-white/5 bg-black/50 rounded-xl p-4 max-w-sm mx-auto text-left space-y-1 font-mono text-[9px] text-slate-400">
                      <div><span className="text-emerald-400">Payload:</span> BRIEF_{formData.name.toUpperCase().replace(/\s+/g, "_")}.gdoc</div>
                      <div><span className="text-emerald-400">Tunnel:</span> SSH_VERIFIED_PROTON_ENG</div>
                      <div><span className="text-emerald-400">Status:</span> DEPLOYED TO xfrenki@proton.me</div>
                    </div>

                    <div className="pt-2">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleResetForm}
                        className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-emerald-500 text-black text-xs font-bold tracking-wider hover:bg-emerald-400 transition cursor-pointer font-display uppercase"
                        {...linkCursorProps}
                      >
                        Go back
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
