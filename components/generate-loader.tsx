"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface LoaderProps {
  text?: string;
  classNames?: string;
}

export const GenerateLoader: React.FC<LoaderProps> = ({
  text = "Loading...",
  classNames,
}) => {
  const letters = text.split("");

  return (
    <div className={cn("relative", classNames || "")}>
      {letters.map((letter, index) => (
        <motion.span
          key={index}
          className="inline-block text-black dark:text-white"
          initial={{ opacity: 0.4, scale: 1, y: 0 }}
          animate={{
            opacity: [0.4, 1, 0.7, 0.4],
            scale: [1, 1.15, 1, 1],
            y: [0, 0, 0, 0],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            delay: index * 0.1,
            times: [0, 0.2, 0.4, 1],
            ease: "easeInOut",
          }}
        >
          {letter}
        </motion.span>
      ))}
    </div>
  );
};
