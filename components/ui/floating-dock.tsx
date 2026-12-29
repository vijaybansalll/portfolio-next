"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import {
  AnimatePresence,
  MotionValue,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { useRef, useState, useSyncExternalStore } from "react";
import { MorphText } from "@/components/morph-text";

export type FloatingDockItem = {
  title?: string;
  icon?: React.ReactNode;
  href?: string;
  onClick?: () => void;
  separator?: boolean;
  active?: boolean;
};

function useIsMobile(breakpoint = 768): boolean {
  return useSyncExternalStore(
    (callback) => {
      if (typeof window === "undefined") return () => {};
      const mql = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
      mql.addEventListener("change", callback);
      return () => mql.removeEventListener("change", callback);
    },
    () => {
      if (typeof window === "undefined") return false;
      return window.matchMedia(`(max-width: ${breakpoint - 1}px)`).matches;
    },
    () => false,
  );
}

export const FloatingDock = ({
  items,
  desktopClassName,
}: {
  items: FloatingDockItem[];
  desktopClassName?: string;
}) => {
  return <FloatingDockDesktop items={items} className={desktopClassName} />;
};

const FloatingDockDesktop = ({
  items,
  className,
}: {
  items: FloatingDockItem[];
  className?: string;
}) => {
  const isMobile = useIsMobile();
  const mouseX = useMotionValue(Infinity);

  return (
    <motion.nav
      aria-label="Primary navigation"
      onMouseMove={isMobile ? undefined : (e) => mouseX.set(e.clientX)}
      onMouseLeave={isMobile ? undefined : () => mouseX.set(Infinity)}
      className={cn(
        "mx-auto flex h-14 items-end gap-1.5 rounded-2xl border border-neutral-200 bg-white/95 px-2 pb-2 shadow-[0_8px_30px_rgb(0,0,0,0.12)] backdrop-blur-md md:gap-2 md:px-2.5 dark:border-neutral-800 dark:bg-neutral-950/95 dark:shadow-[0_8px_30px_rgb(0,0,0,0.55)]",
        className,
      )}
    >
      {items.map((item, idx) => {
        if (item.separator) {
          return (
            <div
              key={`separator-${idx}`}
              role="separator"
              aria-orientation="vertical"
              className="mx-0.5 mb-2 h-6 w-px shrink-0 self-end bg-neutral-200 dark:bg-neutral-800"
            />
          );
        }

        return (
          <IconContainer
            mouseX={mouseX}
            key={item.title || `item-${idx}`}
            title={item.title || ""}
            icon={item.icon}
            href={item.href}
            onClick={item.onClick}
            active={item.active}
            isMobile={isMobile}
          />
        );
      })}
    </motion.nav>
  );
};

function IconContainer({
  mouseX,
  title,
  icon,
  href,
  onClick,
  active = false,
  isMobile = false,
}: {
  mouseX: MotionValue;
  title: string;
  icon?: React.ReactNode;
  href?: string;
  onClick?: () => void;
  active?: boolean;
  isMobile?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const widthTransform = useTransform(distance, [-140, 0, 140], [38, 60, 38]);
  const heightTransform = useTransform(distance, [-140, 0, 140], [38, 60, 38]);

  const widthTransformIcon = useTransform(
    distance,
    [-140, 0, 140],
    [18, 28, 18],
  );
  const heightTransformIcon = useTransform(
    distance,
    [-140, 0, 140],
    [18, 28, 18],
  );

  const width = useSpring(widthTransform, {
    mass: 0.1,
    stiffness: 170,
    damping: 14,
  });
  const height = useSpring(heightTransform, {
    mass: 0.1,
    stiffness: 170,
    damping: 14,
  });

  const widthIcon = useSpring(widthTransformIcon, {
    mass: 0.1,
    stiffness: 170,
    damping: 14,
  });
  const heightIcon = useSpring(heightTransformIcon, {
    mass: 0.1,
    stiffness: 170,
    damping: 14,
  });

  const [hovered, setHovered] = useState(false);
  const isExternal = href && (href.startsWith("http") || href.startsWith("//"));

  const handleClick = (e: React.MouseEvent) => {
    const btn = ref.current?.querySelector("button");
    if (btn) {
      if (!btn.contains(e.target as Node)) {
        btn.click();
      }
      return;
    }
    onClick?.();
  };

  const motionCircle = (
    <motion.div
      ref={ref}
      onClick={!href ? handleClick : undefined}
      style={{
        width: isMobile ? 38 : width,
        height: isMobile ? 38 : height,
      }}
      onMouseEnter={() => !isMobile && setHovered(true)}
      onMouseLeave={() => !isMobile && setHovered(false)}
      aria-label={!href ? title : undefined}
      className={cn(
        "relative flex aspect-square cursor-pointer items-center justify-center rounded-xl border transition-[background-color,border-color,color] duration-150",
        active
          ? "border-neutral-900 bg-neutral-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900"
          : "border-neutral-200/70 bg-neutral-50/90 text-neutral-700 hover:border-neutral-300 hover:bg-neutral-100 hover:text-neutral-950 dark:border-neutral-800/80 dark:bg-neutral-900/90 dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-white",
      )}
    >
      <AnimatePresence>
        {hovered && title && !isMobile && (
          <motion.div
            initial={{ opacity: 0, y: 6, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 2, x: "-50%" }}
            transition={{ duration: 0.14 }}
            className="pointer-events-none absolute -top-9 left-1/2 w-fit rounded-md border border-neutral-800/20 bg-neutral-900 px-2.5 py-1 text-[11px] font-medium whitespace-pre text-white shadow-sm dark:border-neutral-200/20 dark:bg-neutral-100 dark:text-neutral-900"
          >
            <MorphText duration={300} ease={{ stiffness: 320, damping: 28 }}>
              {title}
            </MorphText>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.div
        style={{
          width: isMobile ? 18 : widthIcon,
          height: isMobile ? 18 : heightIcon,
        }}
        className="flex items-center justify-center"
      >
        {icon}
      </motion.div>
    </motion.div>
  );

  if (href) {
    return (
      <Link
        href={href}
        {...(isExternal
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {})}
        aria-label={title}
        aria-current={active ? "page" : undefined}
      >
        {motionCircle}
      </Link>
    );
  }

  return motionCircle;
}
