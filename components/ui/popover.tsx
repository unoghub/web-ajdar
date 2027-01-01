"use client";

import {
  PopoverClose as PopoverClosePrimitive,
  PopoverContent as PopoverContentPrimitive,
  PopoverDescription as PopoverDescriptionPrimitive,
  Popover as PopoverPrimitive,
  PopoverTitle as PopoverTitlePrimitive,
  PopoverTrigger as PopoverTriggerPrimitive,
} from "@ui-sdk/react/popover";
import type React from "react";
import { cn } from "@/lib/utils";

/** shadcn/ui's shape: a class string and plain children, around UI SDK's part props. */
type WithClassName<T> = Omit<T, "className" | "children"> & {
  className?: string;
  children?: React.ReactNode;
};

export const Popover = PopoverPrimitive;

export const PopoverTrigger = PopoverTriggerPrimitive;

type PopoverContentProps = WithClassName<
  React.ComponentProps<typeof PopoverContentPrimitive>
>;

/**
 * The panel, placed against its trigger, named by its title and described
 * by its description. UI SDK shows it in the browser's top layer from where
 * it's written, so it keeps that place's direction, theme and style; it
 * moves focus into it, closes it on Escape or a press outside, and returns
 * focus to the trigger.
 */
export const PopoverContent = (props: PopoverContentProps) => {
  const {
    className,
    align = "center",
    alignOffset = 0,
    side = "bottom",
    sideOffset = 4,
    collisionPadding = 8,
    ...rest
  } = props;

  return (
    <PopoverContentPrimitive
      align={align}
      alignOffset={alignOffset}
      className={cn(
        "bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 flex flex-col gap-2.5 rounded-lg p-2.5 text-sm shadow-md ring-1 duration-100 data-[side=inline-start]:slide-in-from-end-2 data-[side=inline-end]:slide-in-from-start-2 z-50 w-72 max-w-[calc(100vw-2rem)] origin-(--transform-origin) outline-hidden transition-[opacity,scale]",
        className
      )}
      collisionPadding={collisionPadding}
      side={side}
      sideOffset={sideOffset}
      {...rest}
    />
  );
};

export const PopoverHeader = (props: React.ComponentProps<"div">) => {
  const { className, ...rest } = props;

  return (
    <div
      className={cn("flex flex-col gap-0.5 text-sm", className)}
      data-slot="popover-header"
      {...rest}
    />
  );
};

export const PopoverTitle = (
  props: WithClassName<React.ComponentProps<typeof PopoverTitlePrimitive>>
) => {
  const { className, ...rest } = props;

  return (
    <PopoverTitlePrimitive
      className={cn("font-medium", className)}
      {...rest}
    />
  );
};

export const PopoverDescription = (
  props: WithClassName<React.ComponentProps<typeof PopoverDescriptionPrimitive>>
) => {
  const { className, ...rest } = props;

  return (
    <PopoverDescriptionPrimitive
      className={cn("text-muted-foreground", className)}
      {...rest}
    />
  );
};

export const PopoverClose = PopoverClosePrimitive;
