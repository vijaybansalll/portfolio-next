import Image from "next/image";
import { Para } from "@/components/para";
import { AvatarGroup } from "@/components/ui/avatar-group";
import {
  Bootstrap,
  CSS,
  HTML5,
  JavaScript,
  Nextjs,
  React,
  ShadcnUI,
  TailwindCSS,
} from "@/components/icons";
import { WORK_COMPANIES_PROPS } from "@/types/types";

const WorkCard = ({
  companyName,
  companyLogo,
  role,
  duration,
  description,
}: WORK_COMPANIES_PROPS) => {
  const techStack = [
    { icon: <HTML5 />, name: "HTML5" },
    { icon: <CSS />, name: "CSS" },
    { icon: <JavaScript />, name: "JavaScript" },
    { icon: <Bootstrap />, name: "Bootstrap" },
    { icon: <React />, name: "React" },
    { icon: <Nextjs />, name: "Nextjs" },
    { icon: <TailwindCSS />, name: "Tailwind CSS" },
    { icon: <ShadcnUI />, name: "Shadcn UI" },
  ];

  return (
    <article className="group relative flex flex-col gap-4 rounded-xl border border-neutral-200/70 bg-neutral-50/40 p-4 transition-colors duration-200 hover:border-neutral-300 hover:bg-white sm:flex-row sm:items-start sm:justify-between dark:border-neutral-800/70 dark:bg-neutral-950/60 dark:hover:border-neutral-700 dark:hover:bg-neutral-950">
      <div className="min-w-0 flex-1">
        <div className="mb-2 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-vj-primary dark:text-vj-primary-dark text-sm font-semibold tracking-tight md:text-[15px]">
              {companyName}
            </h3>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-x-3 gap-y-0.5 text-xs">
              <span className="text-vj-primary dark:text-vj-primary-dark font-medium">
                {role}
              </span>
              <span className="text-[11px] text-neutral-400 tabular-nums dark:text-neutral-500">
                {duration}
              </span>
            </div>
          </div>
          <div className="flex h-9 w-20 shrink-0 items-center justify-end sm:hidden">
            <Image
              src={companyLogo}
              alt={`${companyName} company logo`}
              width={96}
              height={36}
              sizes="80px"
              className="max-h-full max-w-full object-contain"
            />
          </div>
        </div>
        <Para className="max-w-xl text-xs leading-relaxed md:text-[13px]">
          {description}
        </Para>
        <AvatarGroup
          className="mt-3.5 cursor-pointer select-none"
          avatarUrls={techStack}
        />
      </div>
      <div className="hidden h-11 w-28 shrink-0 items-center justify-end sm:flex">
        <Image
          src={companyLogo}
          alt={`${companyName} company logo`}
          width={112}
          height={44}
          sizes="112px"
          className="max-h-full max-w-full object-contain"
        />
      </div>
    </article>
  );
};

export default WorkCard;
