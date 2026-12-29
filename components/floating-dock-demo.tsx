"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { motion } from "motion/react";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { FloatingDock, FloatingDockItem } from "@/components/ui/floating-dock";
import { Home03 } from "@/components/animate-ui/icons/hugeicons/home-03";
import { MailOpen } from "@/components/animate-ui/icons/hugeicons/mail-open";
import { Airplay } from "@/components/animate-ui/icons/hugeicons/airplay";
import { User } from "@/components/animate-ui/icons/hugeicons/user";
import { FileText } from "@/components/animate-ui/icons/file-text";

const emptySubscribe = () => () => {};

export default function FloatingDockDemo() {
  const pathname = usePathname() ?? "/";
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [visible, setVisible] = useState(true);
  const lastY = useRef(0);
  const accum = useRef(0);

  useEffect(() => {
    setVisible(true);
    lastY.current = window.scrollY;
    accum.current = 0;
  }, [pathname]);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;

      requestAnimationFrame(() => {
        const currentY = Math.max(0, window.scrollY);
        const delta = currentY - lastY.current;
        const nearBottom =
          window.innerHeight + currentY >=
          document.documentElement.scrollHeight - 80;

        if (nearBottom) {
          setVisible(false);
          accum.current = 0;
        } else if (currentY < 80) {
          setVisible(true);
          accum.current = 0;
        } else if (delta !== 0) {
          if (
            (delta > 0 && accum.current < 0) ||
            (delta < 0 && accum.current > 0)
          ) {
            accum.current = 0;
          }
          accum.current += delta;

          if (accum.current > 24) {
            setVisible(false);
            accum.current = 0;
          } else if (accum.current < -16) {
            setVisible(true);
            accum.current = 0;
          }
        }

        lastY.current = currentY;
        ticking = false;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const links: FloatingDockItem[] = [
    {
      title: "Home",
      icon: <Home03 animateOnHover className="h-full w-full text-current" />,
      href: "/",
      active: isActive("/"),
    },
    {
      title: "Projects",
      icon: <Airplay animateOnHover className="h-full w-full text-current" />,
      href: "/projects",
      active: isActive("/projects"),
    },
    {
      title: "About",
      icon: <User animateOnHover className="h-full w-full text-current" />,
      href: "/about",
      active: isActive("/about"),
    },
    {
      title: "Blogs",
      icon: <FileText animateOnHover className="h-full w-full text-current" />,
      href: "/blog",
      active: isActive("/blog"),
    },
    {
      title: "Contact",
      icon: <MailOpen animateOnHover className="h-full w-full text-current" />,
      href: "/contact",
      active: isActive("/contact"),
    },

    {
      separator: true,
    },

    {
      title: !mounted
        ? "Toggle Theme"
        : resolvedTheme === "dark"
          ? "Light Mode"
          : "Dark Mode",
      icon: (
        <AnimatedThemeToggler
          className="flex h-full w-full cursor-pointer items-center justify-center rounded-xl border-none p-0 text-current hover:bg-transparent focus:outline-none dark:hover:bg-transparent"
          iconClassName="h-full w-full text-current"
        />
      ),
    },
  ];

  return (
    <motion.div
      initial={false}
      animate={{
        y: visible ? 0 : 24,
        opacity: visible ? 1 : 0,
      }}
      transition={{
        duration: 0.32,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="fixed inset-x-0 bottom-5 z-50 mx-auto flex w-fit items-center justify-center transform-gpu"
      style={{
        pointerEvents: visible ? "auto" : "none",
      }}
    >
      <FloatingDock items={links} />
    </motion.div>
  );
}
