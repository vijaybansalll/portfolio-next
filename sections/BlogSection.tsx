import { Para } from "@/components/para";
import { Block } from "@/components/block";
import { HairlineFigure } from "@/components/hairline-figure";
import { Heading } from "@/components/heading";

const BlogSection = () => {
  return (
    <Block className="mt-0 border-0 pt-0 shadow-[none] dark:shadow-[none]">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <Heading>Blogs</Heading>
          <Para className="max-w-lg pt-4 text-sm md:text-base">
            A collection of blogs on coding, design, and development. Built to
            help you learn faster and build better.
          </Para>
        </div>
        <HairlineFigure name="writing-desk" compact className="shrink-0 sm:w-[190px]" />
      </div>
    </Block>
  );
};

export default BlogSection;
