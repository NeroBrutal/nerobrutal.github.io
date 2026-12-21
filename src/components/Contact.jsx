import { useState } from "react";
import { motion } from "framer-motion";
import {
  FaTwitter,
  FaFacebookF,
  FaInstagram,
  FaLinkedin,
  FaGithub,
  FaWhatsapp,
} from "react-icons/fa";
import { HiOutlineLocationMarker, HiOutlinePaperAirplane } from "react-icons/hi";
import data from "../data/data.json";
import { WORKER_URL } from "../lib/workerUrl";
import { WHATSAPP_URL } from "../lib/whatsapp";
import MagneticButton from "./MagneticButton";

const inputClass =
  "w-full rounded-lg bg-surface border border-border px-4 py-3 text-sm text-text placeholder:text-muted outline-none transition-colors focus:border-accent/60";

const socials = [
  { Icon: FaGithub, href: data.socialLinks.github },
  { Icon: FaLinkedin, href: data.socialLinks.linkedin },
  { Icon: FaTwitter, href: data.socialLinks.twitter },
  { Icon: FaInstagram, href: data.socialLinks.instagram },
  { Icon: FaFacebookF, href: data.socialLinks.facebook },
];

const Contact = () => {
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error

  const submit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget;
    setStatus("sending");
    try {
      const res = await fetch(`${WORKER_URL}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!res.ok) throw new Error(`Contact error: ${res.status}`);
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error"); // what they typed stays in the form
    }
  };

  return (
    <div id="contact" className="relative max-w-5xl mx-auto px-4 py-24">
      <div className="text-center mb-14">
        <span className="eyebrow">Get in touch</span>
        <h1 className="section-title">Get In Touch</h1>
      </div>

      <div className="grid md:grid-cols-5 gap-8">
        {/* Info panel */}
        <motion.div
          className="md:col-span-2 glass-panel p-8 flex flex-col justify-between"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div>
            <div className="glass-pill inline-flex items-center gap-2 px-3 py-1.5 text-xs text-muted mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse-glow" />
              Open to lead AI engineering roles
            </div>
            <h3 className="text-xl font-display font-semibold text-text mb-3">
              Let's build something intelligent.
            </h3>
            <p className="text-sm text-muted leading-relaxed mb-6">
              Hiring for an AI team, or want to talk through a system you're
              building? Send me a message. I usually reply within a day or two.
            </p>
            <div className="flex items-center gap-2 text-sm text-muted">
              <HiOutlineLocationMarker className="text-accent" />
              {data.location}
            </div>
            {WHATSAPP_URL && (
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline-cosmic w-full mt-6 !px-4"
              >
                <FaWhatsapp size={18} aria-hidden="true" />
                Chat on WhatsApp
              </a>
            )}
          </div>

          <div className="flex gap-3 mt-8">
            {socials.map(({ Icon, href }, i) => (
              <a
                key={i}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-pill w-10 h-10 flex items-center justify-center text-muted hover:text-accent hover:-translate-y-1 transition-all duration-300"
              >
                <Icon size={16} />
              </a>
            ))}
          </div>
        </motion.div>

        {/* Form panel */}
        <motion.div
          id="contact-form"
          className="md:col-span-3 glass-panel p-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <form onSubmit={submit}>
            {/* Hidden from people; bots fill it in. */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs uppercase tracking-wide text-muted" htmlFor="name">
                  Name
                </label>
                <input id="name" className={inputClass} type="text" name="name" maxLength={100} autoComplete="name" required />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs uppercase tracking-wide text-muted" htmlFor="phone">
                  Phone
                </label>
                <input id="phone" className={inputClass} type="text" name="phone" maxLength={40} autoComplete="tel" />
              </div>
            </div>

            <div className="flex flex-col gap-2 mt-4">
              <label className="text-xs uppercase tracking-wide text-muted" htmlFor="email">
                Email
              </label>
              <input id="email" className={inputClass} type="email" name="email" maxLength={200} autoComplete="email" required />
            </div>

            <div className="flex flex-col gap-2 mt-4">
              <label className="text-xs uppercase tracking-wide text-muted" htmlFor="subject">
                Subject
              </label>
              <input id="subject" className={inputClass} type="text" name="subject" maxLength={150} />
            </div>

            <div className="flex flex-col gap-2 mt-4">
              <label className="text-xs uppercase tracking-wide text-muted" htmlFor="message">
                Message
              </label>
              <textarea
                id="message"
                className={`${inputClass} resize-none`}
                name="message"
                maxLength={5000}
                rows="6"
                required
              />
            </div>

            <MagneticButton className="w-full mt-6" strength={0.15}>
              <button
                type="submit"
                disabled={status === "sending"}
                className="btn-cosmic w-full disabled:opacity-60"
              >
                {status === "sending" ? "Sending..." : "Send Message"}
                <HiOutlinePaperAirplane className="rotate-90" size={16} />
              </button>
            </MagneticButton>

            <p role="status" className="mt-4 text-sm text-center min-h-[1.25rem]">
              {status === "sent" && (
                <span className="text-success">
                  Message sent. Thank you, I&apos;ll reply by email.
                </span>
              )}
              {status === "error" && (
                <span className="text-text">
                  Your message didn&apos;t send. Please try again, or{" "}
                  <a
                    href={data.socialLinks.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent underline"
                  >
                    message me on LinkedIn
                  </a>
                  .
                </span>
              )}
            </p>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default Contact;
