import { useState, ChangeEvent, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ContactFormState } from "../types";
import PixelIcon from "./PixelIcon";

const EMAIL = "xfrenki@proton.me";
const steps = (n: number) => (t: number) => Math.floor(t * n) / n;

type Status = "idle" | "sending" | "sent" | "error";

const fieldClass =
  "w-full border-2 border-line bg-ink-3 px-4 py-3 text-[15px] text-paper placeholder:text-faint transition-[border-color,background-color] duration-150 ease-[steps(2,end)] hover:border-[#3a403a] focus:border-accent focus:bg-ink focus:outline-none";

export default function Contact() {
  const [form, setForm] = useState<ContactFormState>({ name: "", email: "", message: "" });
  const [status, setStatus] = useState<Status>("idle");

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (status === "error") setStatus("idle");
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${EMAIL}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...form, _subject: `New inquiry from portfolio: ${form.name}` }),
      });
      setStatus(res.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  };

  const reset = () => {
    setForm({ name: "", email: "", message: "" });
    setStatus("idle");
  };

  return (
    <section id="contact" className="scroll-mt-20 border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-12 px-5 py-24 md:px-10 md:py-32 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <h2 className="text-[clamp(2.25rem,5vw,3.5rem)] font-extrabold leading-none tracking-[-0.035em] text-paper">
            Get in touch
          </h2>
          <p className="mt-6 max-w-[40ch] text-base leading-relaxed text-mute md:text-[17px]">
            If you like my editing style and would like to work together, send me a message or email me directly.
          </p>
          <a
            href={`mailto:${EMAIL}`}
            className="px-link mt-8 inline-flex items-center gap-3 text-lg font-semibold text-paper md:text-xl"
          >
            {EMAIL}
            <PixelIcon name="arrowUpRight" className="px-nudge text-accent" />
          </a>
        </div>

        <div className="border-2 border-line bg-ink-2 p-6 sm:p-8">
          <AnimatePresence mode="wait" initial={false}>
            {status === "sent" ? (
              <motion.div
                key="sent"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: steps(4) }}
                className="py-10"
                role="status"
              >
                <span className="flex h-12 w-12 items-center justify-center bg-accent text-accent-ink [clip-path:var(--px-corners)]">
                  <PixelIcon name="check" px={3} />
                </span>
                <h3 className="mt-6 text-2xl font-semibold tracking-tight text-paper">Message sent</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-mute">
                  Thanks, {form.name.split(" ")[0] || "there"}. I'll get back to you as soon as possible.
                </p>
                <button type="button" onClick={reset} className="px-link font-pixel mt-8 text-paper">
                  Send another message
                </button>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: steps(3) }}
                onSubmit={onSubmit}
                className="space-y-6"
              >
                <div className="grid gap-6 sm:grid-cols-2">
                  <label className="block">
                    <span className="font-pixel mb-3 block text-mute">Name</span>
                    <input
                      type="text"
                      name="name"
                      required
                      autoComplete="name"
                      value={form.name}
                      onChange={onChange}
                      placeholder="Full name or YouTube name"
                      className={fieldClass}
                    />
                  </label>
                  <label className="block">
                    <span className="font-pixel mb-3 block text-mute">Email</span>
                    <input
                      type="email"
                      name="email"
                      required
                      autoComplete="email"
                      value={form.email}
                      onChange={onChange}
                      placeholder="you@example.com"
                      className={fieldClass}
                    />
                  </label>
                </div>
                <label className="block">
                  <span className="font-pixel mb-3 block text-mute">Project brief</span>
                  <textarea
                    name="message"
                    required
                    rows={5}
                    value={form.message}
                    onChange={onChange}
                    placeholder="Include your rates, your monthly video targets, and/or your channel link"
                    className={`${fieldClass} resize-y`}
                  />
                </label>

                {status === "error" && (
                  <p
                    role="alert"
                    className="flex gap-3 border-2 border-red-400/40 bg-red-500/10 px-4 py-3 text-sm leading-relaxed text-red-200"
                  >
                    <PixelIcon name="alert" className="mt-[3px] text-red-300" />
                    <span>
                      The message couldn't be sent. Please try again, or email me directly at{" "}
                      <a href={`mailto:${EMAIL}`} className="font-semibold text-paper underline underline-offset-2">
                        {EMAIL}
                      </a>
                      .
                    </span>
                  </p>
                )}

                <button type="submit" disabled={status === "sending"} className="px-btn w-full sm:w-auto">
                  <span className="px-btn-face font-pixel">
                    {status === "sending" ? (
                      <>
                        Sending
                        <span className="px-load" aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        Send message
                        <PixelIcon name="arrowRight" className="px-nudge" />
                      </>
                    )}
                  </span>
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
