/* eslint-disable no-unused-vars */
import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import data from "../data/data.json";

import { AiOutlineMail } from "react-icons/ai";
import { HiOutlineMenu, HiOutlineX, HiOutlineViewGrid } from "react-icons/hi";
import {
  HiOutlineBriefcase,
  HiOutlineChatBubbleLeftRight,
  HiOutlineCommandLine,
  HiOutlineCpuChip,
  HiOutlineDocumentText,
  HiOutlineGlobeAlt,
  HiOutlineSparkles,
} from "react-icons/hi2";
import useActiveOnScroll from "../lib/useActiveOnScroll";
import ThemeToggle from "./ThemeToggle";

// Names come straight from data.json's navbar entries.
const iconMap = {
  AiOutlineMail,
  HiOutlineBriefcase,
  HiOutlineChatBubbleLeftRight,
  HiOutlineCpuChip,
  HiOutlineDocumentText,
  HiOutlineGlobeAlt,
  HiOutlineSparkles,
  HiOutlineViewGrid,
};

const isExternal = (href) => !href.startsWith("#");

// Sections in page order. One without a menu entry counts towards the entry
// before it; `from` starts an entry earlier than the place it links to.
const sectionItems = data.navbar.filter((item) => !isExternal(item.href));
const askItem = data.navbar.find((item) => item.button);

const Navbar = () => {
  const [nav, setNav] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navbarItems = data.navbar;

  const getSections = useCallback(
    () => sectionItems.map((i) => document.querySelector(i.from || i.href)),
    []
  );
  const activeHref = sectionItems[useActiveOnScroll(getSections)]?.href;

  const handleNav = () => setNav(!nav);
  const openPalette = () =>
    window.dispatchEvent(new Event("toggle-command-palette"));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
        scrolled
          ? "bg-surface/80 backdrop-blur-xl border-b border-border"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="max-w-6xl mx-auto flex items-center justify-between px-4 sm:px-6 h-16">
        {/* Mark */}
        <a
          href="#main"
          className="font-display font-bold text-sm tracking-wide text-text hover:text-accent transition-colors"
        >
          MR<span className="text-accent">.</span>
        </a>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {navbarItems.map((item, index) => {
            if (item.button) return null;
            const active = activeHref === item.href;
            return (
              <a
                key={index}
                href={item.href}
                target={isExternal(item.href) ? "_blank" : undefined}
                rel={isExternal(item.href) ? "noopener noreferrer" : undefined}
                aria-current={active ? "true" : undefined}
                className="relative whitespace-nowrap px-3 py-2 text-sm font-medium text-muted hover:text-text transition-colors"
              >
                {active && (
                  <motion.span
                    layoutId="navbar-active"
                    className="absolute inset-x-2 -bottom-[1px] h-[2px] bg-accent rounded-full"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <span className={active ? "text-text" : ""}>{item.name}</span>
              </a>
            );
          })}
        </nav>

        {/* Right controls */}
        <div className="flex items-center gap-2">
          <a
            href={askItem.href}
            aria-current={activeHref === askItem.href ? "true" : undefined}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 h-9 text-xs font-semibold transition-colors ${
              activeHref === askItem.href
                ? "bg-accent text-bg border-accent"
                : "text-accent border-accent/40 hover:bg-accent/10"
            }`}
          >
            <HiOutlineChatBubbleLeftRight size={14} />
            {askItem.name}
          </a>

          <button
            onClick={openPalette}
            className="hidden sm:flex items-center gap-2 glass-pill pl-3 pr-2 py-1.5 text-xs text-muted hover:border-accent/40 hover:text-text transition-colors"
          >
            <HiOutlineCommandLine size={14} />
            <span className="lg:hidden xl:inline">Search</span>
            <kbd className="text-[10px] border border-border rounded px-1.5 py-0.5">
              ⌘K
            </kbd>
          </button>

          <button
            onClick={openPalette}
            aria-label="Open command palette"
            className="sm:hidden glass-pill w-9 h-9 flex items-center justify-center text-muted"
          >
            <HiOutlineCommandLine size={16} />
          </button>

          <ThemeToggle />

          <button
            aria-label={nav ? "Close menu" : "Open menu"}
            className="lg:hidden glass-pill w-9 h-9 flex items-center justify-center text-text"
            onClick={handleNav}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={nav ? "close" : "open"}
                initial={{ opacity: 0, rotate: -90 }}
                animate={{ opacity: 1, rotate: 0 }}
                exit={{ opacity: 0, rotate: 90 }}
                transition={{ duration: 0.2 }}
                className="flex"
              >
                {nav ? <HiOutlineX size={18} /> : <HiOutlineMenu size={18} />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {nav && (
          <motion.div
            key="mobile-nav"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="lg:hidden overflow-hidden bg-surface/95 backdrop-blur-xl border-b border-border"
          >
            <div className="px-4 py-3 flex flex-col gap-1">
              {navbarItems.map((item, index) => {
                const Icon = iconMap[item.icon];
                const active = activeHref === item.href;
                return (
                  <a
                    key={index}
                    href={item.href}
                    target={isExternal(item.href) ? "_blank" : undefined}
                    rel={
                      isExternal(item.href) ? "noopener noreferrer" : undefined
                    }
                    onClick={handleNav}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-accent/10 text-accent"
                        : "text-muted hover:bg-text/[0.05] hover:text-text"
                    }`}
                  >
                    {Icon && <Icon size={18} />}
                    {item.name}
                  </a>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

export default Navbar;
