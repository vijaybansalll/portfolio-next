import { FaChartLine, FaCode, FaWandMagicSparkles } from "react-icons/fa6";
import { Block } from "@/components/block";
import { HairlineFigure } from "@/components/hairline-figure";
import { SectionHeading } from "@/components/section-heading";
import { techIcon } from "@/components/tech-icons";
import { FOCUS_AREAS } from "@/data/profile";
import { MorphCounter } from "@/components/morph-text";

const ICONS = {
  code: FaCode,
  chart: FaChartLine,
  sparkles: FaWandMagicSparkles,
};

const FocusSection = () => {
  return (
    <Block>
      <div className="mb-6 flex flex-row items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <SectionHeading>What I do</SectionHeading>
          <p className="mt-2.5 max-w-md text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
            Crafting fast, clear interfaces with layered structure, tactile
            motion, and careful visual hierarchy.
          </p>
        </div>
        <HairlineFigure name="layer-deck" compact className="w-[124px] shrink-0 sm:w-[165px] md:w-[190px]" />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {FOCUS_AREAS.map((area, index) => {
          const Icon = ICONS[area.icon];
          return (
            <article
              key={area.title}
              className="group flex flex-col gap-3 rounded-xl border border-neutral-200/80 bg-neutral-50/40 p-4 transition-[transform,border-color,background-color] duration-200 hover:-translate-y-0.5 hover:border-neutral-300 hover:bg-white dark:border-neutral-800/80 dark:bg-neutral-950/60 dark:hover:border-neutral-700 dark:hover:bg-neutral-950"
            >
              <div className="flex items-center justify-between">
                <span className="grid size-8 place-items-center rounded-lg border border-neutral-200/70 bg-white text-neutral-700 transition-colors group-hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
                  <Icon className="size-3.5" />
                </span>
                <MorphCounter
                  value={`0${index + 1}`}
                  className="font-mono text-[10px] text-neutral-400 tabular-nums dark:text-neutral-500"
                />
              </div>
              <h3 className="text-vj-primary dark:text-vj-primary-dark text-sm font-semibold tracking-tight md:text-[15px]">
                {area.title}
              </h3>
              <p className="text-vj-secondary dark:text-vj-secondary-dark text-xs leading-relaxed md:text-[13px]">
                {area.description}
              </p>
              <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
                {area.tech.map((name) => (
                  <span
                    key={name}
                    className="dark:text-vj-secondary-dark inline-flex items-center gap-1 rounded-md border border-neutral-200/60 bg-white px-1.5 py-0.5 text-[11px] text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900"
                  >
                    {techIcon(name, "size-3 shrink-0")}
                    {name}
                  </span>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </Block>
  );
};

export default FocusSection;
