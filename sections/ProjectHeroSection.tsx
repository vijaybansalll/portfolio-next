import { Para } from "@/components/para";
import { Block } from "@/components/block";
import { HairlineFigure } from "@/components/hairline-figure";
import { Heading } from "@/components/heading";

const ProjectHeroSection = () => {
  return (
    <Block className="mt-0 border-0 pt-0 shadow-[none] dark:shadow-[none]">
      <div className="flex flex-row items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <Heading>Projects</Heading>
          <Para className="max-w-lg pt-4 text-sm md:text-base">
            Here are some of the projects I have worked on.
          </Para>
        </div>
        <HairlineFigure name="index-tray" compact className="w-[124px] shrink-0 sm:w-[165px] md:w-[190px]" />
      </div>
    </Block>
  );
};

export default ProjectHeroSection;
