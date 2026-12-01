import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { motion } from "motion/react";
import { ChevronLeft } from "lucide-react";
import { fetchSiteContent, safeWebUrl } from "../api/site";
import { useSitePreviewVersion } from "../lib/sitePreview";

// Floating WhatsApp + Telegram shortcuts; their links come from Website Content in the admin panel.
export const WhatsAppIcon = () => (
  <svg viewBox="0 0 32 32" aria-hidden="true" className="h-5 w-5 fill-current">
    <path d="M16.02 3.2A12.65 12.65 0 0 0 5.1 22.22L3.3 28.8l6.75-1.77A12.7 12.7 0 1 0 16.02 3.2Zm0 22.95c-1.9 0-3.77-.51-5.4-1.49l-.39-.23-4 .99 1.07-3.9-.25-.4a10.47 10.47 0 1 1 8.97 5.03Zm5.75-7.85c-.31-.16-1.84-.91-2.13-1.01-.29-.11-.5-.16-.71.16-.21.31-.81 1.01-.99 1.22-.18.21-.36.24-.67.08-.31-.16-1.31-.48-2.49-1.53-.92-.82-1.54-1.84-1.72-2.15-.18-.31-.02-.48.14-.64.14-.14.31-.36.47-.54.16-.18.21-.31.31-.52.1-.21.05-.39-.03-.55-.08-.16-.71-1.71-.97-2.34-.26-.61-.52-.53-.71-.54h-.6c-.21 0-.55.08-.84.39-.29.31-1.1 1.07-1.1 2.62s1.13 3.04 1.29 3.25c.16.21 2.22 3.39 5.38 4.75.75.32 1.34.51 1.8.65.76.24 1.45.21 2 .13.61-.09 1.84-.75 2.1-1.47.26-.73.26-1.35.18-1.48-.08-.13-.29-.21-.6-.37Z" />
  </svg>
);

export const TelegramIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-current">
    <path d="M21.8 4.3 18.6 19.4c-.24 1.07-.87 1.33-1.76.83l-4.86-3.58-2.35 2.26c-.26.26-.48.48-.98.48l.35-4.95 9.01-8.14c.39-.35-.08-.54-.6-.19L6.27 13.18l-4.78-1.5c-1.04-.33-1.06-1.04.22-1.55L20.4 2.96c.86-.31 1.61.21 1.4 1.34Z" />
  </svg>
);

// The lesson page's buttons peek out by themselves for a moment, at random gaps.
const PEEK_MS = 4000;
const nextPeekMs = () => 20000 + Math.random() * 25000;

// A slim tab at the screen edge; the buttons slide out on hover, tap or keyboard, and peek out now and then.
function ContactDrawer({ children }) {
  // Opened by the visitor: a peek ending never closes it.
  const [opened, setOpened] = useState(false);
  const [peeking, setPeeking] = useState(false);
  const open = opened || peeking;
  const ref = useRef(null);

  const close = () => {
    setOpened(false);
    setPeeking(false);
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let timer;
    const schedule = () => {
      timer = setTimeout(() => {
        if (!document.hidden) setPeeking(true);
        timer = setTimeout(() => {
          setPeeking(false);
          schedule();
        }, PEEK_MS);
      }, nextPeekMs());
    };
    schedule();
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!ref.current?.contains(event.target)) close();
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={ref}
      // Hover is mouse only: a tap would otherwise open here and close again on its click.
      onPointerEnter={(event) => event.pointerType === "mouse" && setOpened(true)}
      onPointerLeave={(event) => event.pointerType === "mouse" && close()}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && close()}
      className="fixed bottom-7 right-0 z-[45] flex items-center"
    >
      <div onFocus={() => setOpened(true)} className={`absolute right-full pr-2 transition duration-200 motion-reduce:transition-none ${open ? "visible translate-x-0 opacity-100" : "invisible translate-x-3 opacity-0"}`}>
        {children}
      </div>
      <button
        type="button"
        aria-label="Contact options"
        aria-expanded={open}
        onClick={(event) => (open && event.nativeEvent.pointerType !== "mouse" ? close() : setOpened(true))}
        className="grid h-14 w-5 place-items-center rounded-l-lg bg-[#10251D] text-white shadow-lg transition-colors hover:bg-forest"
      >
        <ChevronLeft size={14} aria-hidden="true" className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
    </div>
  );
}

export default function FloatingContactButtons() {
  const { pathname } = useLocation();
  const [support, setSupport] = useState({});
  const previewVersion = useSitePreviewVersion();

  useEffect(() => {
    let cancelled = false;
    fetchSiteContent()
      .then((res) => {
        if (!cancelled && res?.success) setSupport(res.data?.support || {});
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [previewVersion]);

  const whatsappDigits = String(support.whatsapp || support.mobile || "").split("/")[0].replace(/\D/g, "");

  const buttons = (
    <div className="flex flex-row items-center gap-2">
      <motion.a
        href={safeWebUrl(support.telegramUrl) || "https://t.me/sbsecomlearninghub"}
        target="_blank"
        rel="noreferrer"
        aria-label="Contact us on Telegram"
        title="Telegram"
        initial={{ opacity: 0, x: 24, scale: 0.8 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        whileHover={{ scale: 1.08, y: -2 }}
        whileTap={{ scale: 0.94 }}
        transition={{ type: "spring", stiffness: 320, damping: 22, delay: 0.12 }}
        className="group relative flex h-10 w-10 items-center justify-center rounded-full bg-[#229ED9] text-white shadow-lg shadow-sky-900/20 ring-2 ring-white/80 transition-colors hover:bg-[#168ac2]"
      >
        <TelegramIcon />
        <span className="pointer-events-none absolute right-[calc(100%+12px)] whitespace-nowrap rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
          Chat on Telegram
        </span>
      </motion.a>

      <motion.a
        href={`https://wa.me/${whatsappDigits || "917041492302"}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Contact us on WhatsApp"
        title="WhatsApp"
        initial={{ opacity: 0, x: 24, scale: 0.8 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        whileHover={{ scale: 1.08, y: -2 }}
        whileTap={{ scale: 0.94 }}
        transition={{ type: "spring", stiffness: 320, damping: 22 }}
        className="group relative flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-green-900/25 ring-2 ring-white/80 transition-colors hover:bg-[#1fbd5b]"
      >
        <WhatsAppIcon />
        <span className="pointer-events-none absolute right-[calc(100%+12px)] whitespace-nowrap rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
          Chat on WhatsApp
        </span>
        <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-[#25D366]/35" />
      </motion.a>
    </div>
  );

  // Out in the open they would cover the lesson list.
  if (pathname.startsWith("/watch/")) return <ContactDrawer>{buttons}</ContactDrawer>;
  return <div className="fixed bottom-5 right-6 z-[45] sm:bottom-7">{buttons}</div>;
}
