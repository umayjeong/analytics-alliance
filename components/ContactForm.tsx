"use client";

import { useState, useRef } from "react";
import { Send } from "lucide-react";

const RECIPIENT = "oo.meh823@topper.wku.edu";

export default function ContactForm() {
  const [name, setName]       = useState("");
  const [email, setEmail]     = useState("");
  const [message, setMessage] = useState("");
  const linkRef = useRef<HTMLAnchorElement>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const subject = encodeURIComponent(`Analytics Alliance — Message from ${name}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\n\n${message}`
    );
    const href = `mailto:${RECIPIENT}?subject=${subject}&body=${body}`;
    const a = linkRef.current!;
    a.href = href;
    a.click();
  }

  const inputBase =
    "w-full rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 px-4 py-3 text-sm text-text-light dark:text-slate-200 font-sans placeholder:text-text-light/30 dark:placeholder:text-slate-500 " +
    "focus:outline-none focus:ring-2 focus:ring-teal focus:border-teal dark:focus:ring-teal dark:focus:border-teal transition-colors";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="name" className="block text-xs font-medium font-sans text-text-light/60 dark:text-slate-400 mb-1.5 uppercase tracking-wide">
          Name
        </label>
        <input
          id="name"
          type="text"
          required
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputBase}
        />
      </div>

      <div>
        <label htmlFor="email" className="block text-xs font-medium font-sans text-text-light/60 dark:text-slate-400 mb-1.5 uppercase tracking-wide">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputBase}
        />
      </div>

      <div>
        <label htmlFor="message" className="block text-xs font-medium font-sans text-text-light/60 dark:text-slate-400 mb-1.5 uppercase tracking-wide">
          Message
        </label>
        <textarea
          id="message"
          required
          rows={6}
          placeholder="Tell us what's on your mind…"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={`${inputBase} resize-y min-h-[120px]`}
        />
      </div>

      <button
        type="submit"
        className="group w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-navy text-white text-sm font-semibold font-sans hover:bg-navy/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-navy transition-all duration-200 hover:-translate-y-0.5"
      >
        Send Message
        <Send size={15} className="group-hover:translate-x-0.5 transition-transform" />
      </button>

      {/* Hidden anchor the form clicks programmatically */}
      <a ref={linkRef} href="#" className="hidden" aria-hidden="true" />

      <p className="text-xs text-text-light/40 dark:text-slate-500 font-sans text-center">
        Opens your default mail client with the message pre-filled.
      </p>
    </form>
  );
}
