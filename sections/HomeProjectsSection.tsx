import { Block } from "@/components/block";
import { HairlineFigure } from "@/components/hairline-figure";
import { ProjectCard } from "@/components/project-card";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { ImagesBadge } from "@/components/ui/images-badge";
import { PROJECTS_DATA } from "@/data/projects";
import Link from "next/link";

const HomeProjectsSection = () => {
  return (
    <Block>
      <div className="mb-6 flex flex-row items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <SectionHeading>I love building things</SectionHeading>
          <p className="mt-2.5 max-w-md text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
            Selected web apps and product interfaces shipped with React,
            Next.js, and Tailwind CSS.
          </p>
        </div>
        <HairlineFigure name="index-tray" compact className="w-[124px] shrink-0 sm:w-[165px] md:w-[190px]" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:gap-4 [&>*]:min-w-0">
        {PROJECTS_DATA.slice(0, 3).map((item, index) => (
          <ProjectCard
            key={index}
            index={index}
            websiteURL={item.websiteURL}
            img={item.imagePath}
            title={item.title}
            domain={item.domain}
            description={item.description}
            techStack={item.techStack}
            priority={index < 3}
          />
        ))}
      </div>

      <div className="mx-auto mt-10 sm:w-fit">
        <Button variant={"link"}>
          <Link href="/projects">
            <ImagesBadge
              hoverImageSize={{ width: 80, height: 50 }}
              hoverTranslateY={-60}
              text="View all Projects"
              images={[
                "/projects/finsaix-full.webp",
                "/projects/everest-remit-full.webp",
                "/projects/bitnetx-full.webp",
              ]}
            />
          </Link>
        </Button>
      </div>
    </Block>
  );
};

export default HomeProjectsSection;
