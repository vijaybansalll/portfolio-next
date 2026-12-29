import { ArrowUpRight } from "lucide-react";
import { Block } from "@/components/block";
import { HairlineFigure } from "@/components/hairline-figure";
import { SectionHeading } from "@/components/section-heading";
import { techIcon } from "@/components/tech-icons";
import { SKILL_GROUPS } from "@/data/skills";
import { MorphCounter } from "@/components/morph-text";

const pillClassName =
  "dark:text-vj-secondary-dark inline-flex items-center gap-1.5 rounded-md border border-neutral-200/70 bg-white px-2 py-1 text-xs text-neutral-600 transition-[border-color,color] duration-150 hover:border-neutral-300 hover:text-neutral-900 dark:border-neutral-800/80 dark:bg-neutral-900 dark:hover:border-neutral-700 dark:hover:text-neutral-100";

const SkillsSection = () => {
  return (
    <Block>
      <div className="mb-6 flex flex-row items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <SectionHeading>Skills</SectionHeading>
          <p className="mt-2.5 max-w-md text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
            Tools and technologies I reach for daily when shipping production
            front-end apps.
          </p>
        </div>
        <HairlineFigure name="macropad" compact className="w-[124px] shrink-0 sm:w-[165px] md:w-[190px]" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {SKILL_GROUPS.map((group) => (
          <div
            key={group.title}
            className="rounded-xl border border-neutral-200/70 bg-neutral-50/40 p-4 dark:border-neutral-800/70 dark:bg-neutral-950/60"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-vj-primary dark:text-vj-primary-dark text-sm font-semibold tracking-tight">
                {group.title}
              </h3>
              <MorphCounter
                value={String(group.items.length).padStart(2, "0")}
                className="font-mono text-[10px] text-neutral-400 tabular-nums dark:text-neutral-500"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {group.items.map((item) =>
                item.url ? (
                  <a
                    key={item.name}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${item.name} documentation`}
                    className={`group ${pillClassName}`}
                  >
                    {techIcon(item.name)}
                    {item.name}
                    <ArrowUpRight className="size-3 shrink-0 opacity-40 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                  </a>
                ) : (
                  <span key={item.name} className={pillClassName}>
                    {techIcon(item.name)}
                    {item.name}
                  </span>
                ),
              )}
            </div>
          </div>
        ))}
      </div>
    </Block>
  );
};

export default SkillsSection;
