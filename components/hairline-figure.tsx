"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

type HairlineHandle = {
  set: (value: number) => void;
  destroy: () => void;
};

type HairlineSpec = {
  name: string;
  means: string;
  rules: number[];
  range: [number, number, number];
  tour: Array<[number, number] | null> | null;
  mount: (
    ctx: {
      stage: HTMLElement;
      svg: SVGSVGElement;
      read: { textContent: string };
    },
    value: number,
  ) => HairlineHandle;
};

type HairlineKernel = {
  inject: (doc: Document) => void;
  mk: (
    tag: string,
    attrs: Record<string, string | number>,
    parent?: Element,
  ) => SVGElement;
};

declare global {
  interface Window {
    HL?: HairlineKernel;
  }
}

let kernelPromise: Promise<HairlineKernel> | null = null;
let injected = false;
const figureCache = new Map<string, Promise<HairlineSpec>>();

function loadKernel(): Promise<HairlineKernel> {
  if (window.HL) return Promise.resolve(window.HL);
  if (kernelPromise) return kernelPromise;

  kernelPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-hairline-kernel="true"]',
    );
    if (existing) {
      existing.addEventListener("load", () => {
        if (window.HL) resolve(window.HL);
        else reject(new Error("Hairline kernel did not expose window.HL"));
      });
      existing.addEventListener("error", () =>
        reject(new Error("Failed to load Hairline kernel")),
      );
      return;
    }

    const script = document.createElement("script");
    script.src = "/hairline/kernel.js";
    script.async = true;
    script.dataset.hairlineKernel = "true";
    script.onload = () => {
      if (window.HL) resolve(window.HL);
      else reject(new Error("Hairline kernel did not expose window.HL"));
    };
    script.onerror = () => reject(new Error("Failed to load Hairline kernel"));
    document.head.appendChild(script);
  });

  return kernelPromise;
}

function loadFigure(name: string): Promise<HairlineSpec> {
  const cached = figureCache.get(name);
  if (cached) return cached;

  const promise = Promise.all([
    loadKernel(),
    fetch(`/hairline/figures/${name}.js`).then((res) => {
      if (!res.ok) throw new Error(`Failed to load figure: ${name}`);
      return res.text();
    }),
  ]).then(([HL, code]) => {
    let spec: HairlineSpec | null = null;
    const register = (s: HairlineSpec) => {
      spec = s;
    };
    // Execute unmodified figure module against HL and local register callback.
    new Function("HL", "hairline", code)(HL, register);
    if (!spec) throw new Error(`Figure "${name}" did not call hairline()`);
    return spec;
  });

  figureCache.set(name, promise);
  return promise;
}

export interface HairlineFigureProps {
  name:
    | "macropad"
    | "index-tray"
    | "layer-deck"
    | "writing-desk"
    | "career-steps"
    | "mail-tray";
  className?: string;
  label?: string;
  compact?: boolean;
}

export function HairlineFigure({
  name,
  className,
  label,
  compact = false,
}: HairlineFigureProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const [ariaLabel, setAriaLabel] = useState(label ?? name);

  useEffect(() => {
    if (!resolvedTheme) return;
    document.documentElement.dataset.theme =
      resolvedTheme === "dark" ? "dark" : "light";
  }, [resolvedTheme]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let cancelled = false;
    let handle: HairlineHandle | null = null;

    loadFigure(name)
      .then((spec) => {
        if (cancelled || !stageRef.current) return;
        const HL = window.HL;
        if (!HL) return;

        if (!injected) {
          HL.inject(document);
          injected = true;
        }

        stage.replaceChildren();
        stage.setAttribute("data-hairline", spec.name);
        stage.setAttribute("role", "img");
        stage.setAttribute("aria-label", spec.means);
        setAriaLabel(spec.means);

        const svg = HL.mk(
          "svg",
          { viewBox: "0 0 400 320", "aria-hidden": "true" },
          stage,
        ) as unknown as SVGSVGElement;

        let currentText = "rest";
        const read = {
          get textContent() {
            return currentText;
          },
          set textContent(v: string) {
            currentText = v == null ? "" : String(v);
          },
        };

        handle = spec.mount({ stage, svg, read }, spec.range[1]);
      })
      .catch(() => {
        // Keep the container gracefully empty if loading fails.
      });

    return () => {
      cancelled = true;
      handle?.destroy();
      stage.replaceChildren();
    };
  }, [name]);

  return (
    <div
      className={cn(
        "relative m-0",
        compact ? "-mx-4 -my-5 w-full max-w-[200px]" : "-mx-6 -my-6 w-full max-w-[280px]",
        className,
      )}
    >
      <div
        ref={stageRef}
        aria-label={ariaLabel}
        className="w-full [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
      />
    </div>
  );
}
