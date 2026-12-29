"use client";

import { usePathname } from "next/navigation";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { FloatingDock, FloatingDockItem } from "@/components/ui/floating-dock";
import { Home03 } from "@/components/animate-ui/icons/hugeicons/home-03";
import { MailOpen } from "@/components/animate-ui/icons/hugeicons/mail-open";
import { Airplay } from "@/components/animate-ui/icons/hugeicons/airplay";
import { User } from "@/components/animate-ui/icons/hugeicons/user";
import { FileText } from "@/components/animate-ui/icons/file-text";

export default function FloatingDockDemo() {
  const pathname = usePathname() ?? "/";

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const links: FloatingDockItem[] = [
    {
      title: "Home",
      icon: <Home03 animateOnHover className="h-full w-full text-current" />,
      href: "/",
      active: isActive("/"),
    },
    {
      title: "Projects",
      icon: <Airplay animateOnHover className="h-full w-full text-current" />,
      href: "/projects",
      active: isActive("/projects"),
    },
    {
      title: "About",
      icon: <User animateOnHover className="h-full w-full text-current" />,
      href: "/about",
      active: isActive("/about"),
    },
    {
      title: "Blogs",
      icon: <FileText animateOnHover className="h-full w-full text-current" />,
      href: "/blog",
      active: isActive("/blog"),
    },
    {
      title: "Contact",
      icon: <MailOpen animateOnHover className="h-full w-full text-current" />,
      href: "/contact",
      active: isActive("/contact"),
    },

    {
      separator: true,
    },

    {
      title: "Toggle Theme",
      icon: (
        <AnimatedThemeToggler
          className="flex h-full w-full cursor-pointer items-center justify-center rounded-xl border-none p-0 text-current hover:bg-transparent focus:outline-none dark:hover:bg-transparent"
          iconClassName="h-full w-full text-current"
        />
      ),
    },
  ];

  return (
    <div className="fixed inset-x-0 bottom-5 z-50 mx-auto flex w-fit items-center justify-center">
      <FloatingDock items={links} />
    </div>
  );
}
