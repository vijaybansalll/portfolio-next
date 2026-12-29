"use client";

import { motion, type HTMLMotionProps } from "motion/react";
import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: HTMLMotionProps<"div">) {
  return (
    <motion.div
      data-slot="skeleton"
      initial={{ opacity: 0.5 }}
      animate={{ opacity: [0.5, 0.9, 0.5] }}
      transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
      className={cn("rounded-md bg-black/10 dark:bg-white/10", className)}
      {...props}
    />
  );
}

export { Skeleton };
