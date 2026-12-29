"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Para } from "@/components/para";
import { AvatarGroup } from "@/components/ui/avatar-group";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { MorphText } from "@/components/morph-text";

interface ProjectCardProps {
  index: number;
  websiteURL: string;
  img: string;
  title: string;
  domain?: string;
  description: React.ReactNode;
  techStack: { icon: React.ReactNode; name: string }[];
  priority?: boolean;
}

export const ProjectCard = ({
  index,
  websiteURL,
  img,
  title,
  domain,
  description,
  techStack,
  priority = false,
}: ProjectCardProps) => {
  const [hovered, setHovered] = useState(false);

  return (
    <div className="h-full">
      <motion.article
        className="h-full list-none"
        initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{
          delay: index * 0.08,
          duration: 0.32,
          ease: [0.22, 1, 0.36, 1],
        }}
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
      >
        <a
          href={websiteURL}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "group flex h-full flex-col overflow-hidden rounded-xl border border-neutral-200/80 bg-neutral-50/40 transition-[transform,border-color,background-color,box-shadow] duration-200",
            "hover:-translate-y-0.5 hover:border-neutral-300 hover:bg-white hover:shadow-sm",
            "dark:border-neutral-800/80 dark:bg-neutral-950/60 dark:hover:border-neutral-700 dark:hover:bg-neutral-950",
          )}
        >
          {/* Quiet miniature browser chrome framing the product preview */}
          <div className="flex items-center justify-between border-b border-neutral-200/70 bg-neutral-100/70 px-2.5 py-1.5 dark:border-neutral-800/70 dark:bg-neutral-900/60">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="size-1.5 rounded-full bg-red-400/90" />
              <span className="size-1.5 rounded-full bg-amber-400/90" />
              <span className="size-1.5 rounded-full bg-emerald-400/90" />
            </div>
            <span className="truncate font-mono text-[10px] tracking-tight text-neutral-400 dark:text-neutral-500">
              <MorphText duration={360} preset="scramble">
                {hovered ? "Open live site" : title}
              </MorphText>
            </span>
            <ArrowUpRight className="size-3 shrink-0 text-neutral-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-neutral-700 dark:text-neutral-500 dark:group-hover:text-neutral-200" />
          </div>

          {/* Cropped viewport preview driven by motion/react */}
          <div className="relative h-36 w-full overflow-hidden border-b border-neutral-200/60 bg-neutral-100 dark:border-neutral-800/60 dark:bg-neutral-900">
            <motion.div
              className="h-[300%] w-full"
              animate={
                hovered
                  ? { y: "0%" }
                  : { y: ["0%", "0%", "-66.66%", "-66.66%", "0%"] }
              }
              transition={
                hovered
                  ? { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
                  : {
                      duration: 15,
                      delay: index * 0.4,
                      repeat: Infinity,
                      times: [0, 0.1, 0.45, 0.55, 0.9],
                      ease: "easeInOut",
                    }
              }
            >
              <Image
                src={img}
                alt={`${title} project preview screenshot`}
                width={500}
                height={1500}
                priority={priority}
                sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                className="h-full w-full object-cover object-top"
              />
            </motion.div>
          </div>

          {/* Focused card metadata */}
          <div className="flex flex-1 flex-col gap-2.5 p-3.5">
            <h3 className="text-vj-primary dark:text-vj-primary-dark text-sm leading-5 font-semibold tracking-tight">
              {domain} Platform
            </h3>
            <Para className="line-clamp-2 text-xs leading-relaxed tracking-tight md:text-[13px]">
              {description}
            </Para>
            <div className="mt-auto pt-2">
              <AvatarGroup className="select-none" avatarUrls={techStack} />
            </div>
          </div>
        </a>
      </motion.article>
    </div>
  );
};
