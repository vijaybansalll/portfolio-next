"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { BLOG_CARDS_PROPS } from "@/types/types";
import { Para } from "@/components/para";
import { MorphText } from "@/components/morph-text";
import Link from "next/link";

const BlogCard = ({
  slug,
  title,
  description,
  date,
  featured = false,
}: BLOG_CARDS_PROPS) => {
  const [hovered, setHovered] = useState(false);

  return (
    <Link
      href={featured ? `/blog` : `/blog/${slug}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group -mx-3 flex flex-col gap-2 rounded-xl border border-transparent p-3 transition-[border-color,background-color] duration-200 hover:border-neutral-200/80 hover:bg-neutral-50/80 sm:flex-row sm:items-start sm:justify-between dark:hover:border-neutral-800/80 dark:hover:bg-neutral-900/40"
    >
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex items-center gap-1.5">
          <h3 className="text-vj-primary dark:text-vj-primary-dark text-sm font-semibold tracking-tight transition-colors group-hover:text-neutral-950 md:text-[15px] dark:group-hover:text-white">
            {title}
          </h3>
          <ArrowUpRight className="size-3.5 shrink-0 text-neutral-400 opacity-0 transition-[transform,opacity] duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 dark:text-neutral-500" />
        </div>
        <Para className="line-clamp-2 max-w-xl text-xs leading-relaxed md:text-[13px]">
          {description}
        </Para>
      </div>
      <Para className="shrink-0 font-mono text-[11px] text-neutral-400 tabular-nums sm:pt-0.5 dark:text-neutral-500">
        <MorphText duration={360} preset="mask">
          {hovered ? "Read article" : date}
        </MorphText>
      </Para>
    </Link>
  );
};

export default BlogCard;
