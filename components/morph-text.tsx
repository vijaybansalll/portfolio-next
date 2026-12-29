"use client";

import * as React from "react";
import { TextMorph, type TextMorphProps } from "torph/react";
import { blur } from "torph/plugins/blur";
import { mask } from "torph/plugins/mask";
import { scramble } from "torph/plugins/scramble";
import { useInView } from "motion/react";

export type MorphPreset = "classic" | "blur" | "mask" | "scramble";

const PLUGIN_PRESETS: Record<MorphPreset, TextMorphProps["plugins"]> = {
  classic: undefined,
  blur: [blur({ amount: "4px", rise: "0.2em", stagger: 0.04 })],
  mask: [mask({ stagger: 0.03, cascade: "word" })],
  scramble: [scramble({ rate: 28, stagger: 0.03 })],
};

export interface MorphTextProps extends Omit<TextMorphProps, "plugins"> {
  preset?: MorphPreset;
  plugins?: TextMorphProps["plugins"];
  wrap?: boolean;
}

export function MorphText({
  preset = "classic",
  plugins,
  wrap = false,
  className,
  duration = 420,
  ease = "cubic-bezier(0.19, 1, 0.22, 1)",
  respectReducedMotion = true,
  ...props
}: MorphTextProps) {
  const resolvedPlugins = plugins ?? PLUGIN_PRESETS[preset];

  return (
    <TextMorph
      duration={duration}
      ease={ease}
      respectReducedMotion={respectReducedMotion}
      plugins={resolvedPlugins}
      className={wrap ? (className ? `morph-wrap ${className}` : "morph-wrap") : className}
      {...props}
    />
  );
}

export interface MorphCounterProps {
  value: string | number;
  from?: string | number;
  className?: string;
  duration?: number;
  preset?: MorphPreset;
  as?: React.ElementType;
}

export function MorphCounter({
  value,
  from = "00",
  className,
  duration = 550,
  preset = "classic",
  as = "span",
}: MorphCounterProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = React.useState<string | number>(from);

  React.useEffect(() => {
    if (!inView) return;
    const frame = requestAnimationFrame(() => setDisplay(value));
    return () => cancelAnimationFrame(frame);
  }, [inView, value]);

  return (
    <span ref={ref} className="inline-flex">
      <MorphText
        as={as}
        className={className}
        duration={duration}
        preset={preset}
      >
        {display}
      </MorphText>
    </span>
  );
}

export interface MorphSwapProps {
  text: string;
  hoverText: string;
  active?: boolean;
  className?: string;
  preset?: MorphPreset;
  duration?: number;
  as?: React.ElementType;
}

export function MorphSwap({
  text,
  hoverText,
  active,
  className,
  preset = "classic",
  duration = 360,
  as = "span",
}: MorphSwapProps) {
  const [hovered, setHovered] = React.useState(false);
  const isSwapped = active ?? hovered;

  return (
    <span
      onMouseEnter={active === undefined ? () => setHovered(true) : undefined}
      onMouseLeave={active === undefined ? () => setHovered(false) : undefined}
      className="inline-flex"
    >
      <MorphText
        as={as}
        className={className}
        duration={duration}
        preset={preset}
      >
        {isSwapped ? hoverText : text}
      </MorphText>
    </span>
  );
}
