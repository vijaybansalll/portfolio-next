import { Block } from "@/components/block";
import { HairlineFigure } from "@/components/hairline-figure";
import { SectionHeading } from "@/components/section-heading";
import WorkCard from "@/components/word-card";
import { WORK_COMPANIES } from "@/data/work-experiences";

const HomeCompaniesSection = () => {
  return (
    <Block>
      <div className="mb-6 flex flex-row items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <SectionHeading>Worked at reputed firm</SectionHeading>
          <p className="mt-2.5 max-w-md text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
            Building customer-facing web apps, design systems, and responsive
            marketing surfaces.
          </p>
        </div>
        <HairlineFigure name="career-steps" compact className="w-[124px] shrink-0 sm:w-[165px] md:w-[190px]" />
      </div>
      <div className="flex flex-col gap-3">
        {WORK_COMPANIES.map((company) => (
          <WorkCard key={company.companyName} {...company} />
        ))}
      </div>
    </Block>
  );
};

export default HomeCompaniesSection;
