import { getAllPosts } from "@/lib/posts";
import { Block } from "@/components/block";
import BlogCard from "@/components/blog-card";
import { HairlineFigure } from "@/components/hairline-figure";
import { SectionHeading } from "@/components/section-heading";

const HomeBlogSection = () => {
  const POSTS = getAllPosts();

  return (
    <Block>
      <div className="mb-6 flex flex-row items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <SectionHeading>Sharing knowledge as I learn</SectionHeading>
          <p className="mt-2.5 max-w-md text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
            Field notes on UI engineering, motion, Tailwind CSS, and modern
            Next.js architecture.
          </p>
        </div>
        <HairlineFigure name="writing-desk" compact className="w-[124px] shrink-0 sm:w-[165px] md:w-[190px]" />
      </div>
      <div className="flex flex-col divide-y divide-neutral-100 dark:divide-neutral-900">
        {POSTS.map((post) => (
          <div key={post.slug} className="py-1 first:pt-0 last:pb-0">
            <BlogCard {...post} />
          </div>
        ))}
      </div>
    </Block>
  );
};

export default HomeBlogSection;
