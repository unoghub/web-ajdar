"use client";

import { contrastRatio, formatColor, parseColor } from "@ui-sdk/react/color";
import {
  type Color,
  type ColorChannel,
  ColorPickerAreaCanvas,
  ColorPickerArea as ColorPickerAreaPrimitive,
  ColorPickerAreaThumb as ColorPickerAreaThumbPrimitive,
  ColorPickerChannelInput as ColorPickerChannelInputPrimitive,
  ColorPickerEyeDropper as ColorPickerEyeDropperPrimitive,
  ColorPickerInput as ColorPickerInputPrimitive,
  ColorPicker as ColorPickerPrimitive,
  ColorPickerSlider as ColorPickerSliderPrimitive,
  type ColorPickerSliderState,
  ColorPickerSliderThumb as ColorPickerSliderThumbPrimitive,
  type ColorPickerSpace,
  type ColorPickerState,
  ColorPickerSwatches as ColorPickerSwatchesPrimitive,
  ColorPickerSwatchItem as ColorPickerSwatchItemPrimitive,
  ColorPickerSwatch as ColorPickerSwatchPrimitive,
} from "@ui-sdk/react/color-picker";
import { renderElement } from "@ui-sdk/react/primitive";
import { CheckIcon, PipetteIcon } from "lucide-react";
import React from "react";
import { cn } from "@/lib/utils";
import {
  type ButtonProps,
  buttonVariants,
} from "@/components/ui/button";
import { inputClassName } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export {
  type ColorChannel,
  type ColorPickerController,
  type ColorPickerSpace,
  type ColorPickerState,
  type ColorPickerValueChangeDetails,
  type ColorPickerValueCommitDetails,
  createColorPickerController,
} from "@ui-sdk/react/color-picker";

/** shadcn/ui's shape: a class string and plain children, around UI SDK's part props. */
type WithClassName<T> = Omit<T, "className" | "children"> & {
  className?: string;
  children?: React.ReactNode;
};

/*
 * UI SDK's color picker holds one value, a CSS color string, and every part
 * edits it: an area for two channels, a slider per channel, a text input
 * that reads any CSS color, number inputs per channel, presets and the
 * browser's eyedropper. `space` picks the channels (`hsv`, `hsl`, `srgb`,
 * `oklch`) and `format` how the value is written: hex by default.
 *
 * Its states: `data-disabled`, `data-readonly` and `data-out-of-gamut` on
 * every part, `data-channel` and `data-orientation` on a slider and its
 * thumb, `data-[selected]` on a preset, `data-unsupported` on the
 * eyedropper. Its variables: `--color-picker-color` (the color, or a
 * preset's own), `--color-area-background` and `--color-slider-background`.
 */

/** What the root hands its parts: its state, and the field around it. */
interface PickerContextValue {
  /** The description and errors of a field around it, which describe its inputs. */
  describedBy: string | undefined;
  /** Disabled by its own prop, a field or a `<fieldset>`. */
  disabled: boolean;
  /** Marked invalid by a field around it, or its own `aria-invalid`. */
  invalid: boolean;
  /** The label of a field around it, which names its text input. */
  labelledBy: string | undefined;
  /** The trigger, which a popup inside an input group lines up under. */
  trigger: React.RefObject<HTMLElement | null>;
}

const PickerContext = React.createContext<PickerContextValue | null>(null);

/** A ref of this file's joined to the author's, stable while both are. */
const useJoinedRef = <T,>(
  own: React.RefObject<T | null>,
  ref: React.Ref<T> | undefined
) =>
  React.useCallback(
    (node: T | null) => {
      own.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    },
    [own, ref]
  );

/** The color over a checkerboard, so a see-through color reads as one. */
const colorOverCheckerboard =
  "bg-[image:linear-gradient(var(--color-picker-color),var(--color-picker-color)),repeating-conic-gradient(var(--border)_0_25%,transparent_0_50%)] bg-size-[100%_100%,8px_8px]";

const opaque = (color: Color) => formatColor({ ...color, alpha: 1 });

// MARK: Root

type ColorPickerPrimitiveProps = React.ComponentProps<
  typeof ColorPickerPrimitive
>;

export interface ColorPickerProps
  extends Omit<ColorPickerPrimitiveProps, "className" | "children"> {
  /** The parts, or a function of the picker's state (`value`, `color`, `space`…) that returns them. */
  children?: React.ReactNode | ((state: ColorPickerState) => React.ReactNode);
  /** Classes for the root: a column of the parts. */
  className?: string;
}

/**
 * The picker: a group around its parts, with the hidden input a form
 * submits under `name`. Inside a `Field`, the field's label names it, and
 * the field disables it or marks it invalid. Put a `ColorPickerPopover`
 * inside to open the parts from a swatch, or lay them out in place.
 */
export const ColorPicker = (props: ColorPickerProps) => {
  const { className, render, ...rest } = props;
  const trigger = React.useRef<HTMLElement>(null);

  return (
    <ColorPickerPrimitive
      className={cn(
        "gap-3 group/color-picker flex min-w-0 flex-col",
        className
      )}
      // The root's attributes carry what a field gives it, its label,
      // description and invalid state, which the inputs inside take on.
      render={(attrs, state) => {
        const invalid = attrs["aria-invalid"];
        const shared: PickerContextValue = {
          describedBy: attrs["aria-describedby"],
          disabled: state.disabled,
          invalid: invalid === true || invalid === "true",
          labelledBy: attrs["aria-labelledby"],
          trigger,
        };
        return renderElement(
          "div",
          {
            ...attrs,
            children: (
              <PickerContext.Provider value={shared}>
                {attrs.children}
              </PickerContext.Provider>
            ),
          },
          render,
          state
        );
      }}
      {...rest}
    />
  );
};

// MARK: Popover

/**
 * Opens the parts from a swatch: UI SDK's `Popover`, inside the picker so
 * its parts edit the same color. `open`, `defaultOpen` and
 * `onOpenChange(open, details)` control it.
 */
export const ColorPickerPopover = Popover;

type ColorPickerTriggerProps = WithClassName<
  React.ComponentProps<typeof PopoverTrigger>
>;

/**
 * The button that opens the popover: the color's swatch by default, named
 * "Pick a color" and the color, like "vivid red". Pass `render` to draw it
 * as another component, like a `Button`, and children to show more.
 * Disabled with the picker.
 */
export const ColorPickerTrigger = (props: ColorPickerTriggerProps) => {
  const { className, children, disabled, render, ref, ...rest } = props;
  const picker = React.useContext(PickerContext);
  const own = React.useRef<HTMLElement>(null);
  const joined = useJoinedRef(
    picker?.trigger ?? own,
    ref as React.Ref<HTMLElement>
  );

  return (
    <PopoverTrigger
      className={cn(
        !render &&
          "rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring relative inline-flex shrink-0 items-center justify-center pointer-coarse:after:absolute pointer-coarse:after:inset-[min(0px,calc((100%-2.75rem)/2))] disabled:pointer-events-none disabled:opacity-50",
        className
      )}
      disabled={disabled ?? picker?.disabled}
      ref={joined}
      render={render}
      {...rest}
    >
      {children ?? (
        <>
          <span className="sr-only">Pick a color, </span>
          <ColorPickerSwatch />
        </>
      )}
    </PopoverTrigger>
  );
};

type ColorPickerContentProps = React.ComponentProps<typeof PopoverContent>;

/**
 * The popover's panel, holding the parts. It opens below the trigger, or
 * below the input group around it, lined up at its start; `side`, `align`,
 * the offsets and `anchor` place it elsewhere.
 */
export const ColorPickerContent = (props: ColorPickerContentProps) => {
  const { className, align = "start", anchor, ref, ...rest } = props;
  const picker = React.useContext(PickerContext);
  const content = React.useRef<HTMLDivElement>(null);
  const joined = useJoinedRef(content, ref as React.Ref<HTMLDivElement>);
  // Read each time the popup is placed: the input group around the trigger,
  // else the trigger, else the picker the panel sits in.
  const [underTrigger] = React.useState(() => ({
    getBoundingClientRect: () => {
      const trigger = picker?.trigger.current;
      const target =
        trigger?.closest('[data-slot="input-group"]') ??
        trigger ??
        content.current?.parentElement?.closest('[data-slot="color-picker"]');
      return target?.getBoundingClientRect() ?? new DOMRect();
    },
  }));

  return (
    <PopoverContent
      align={align}
      anchor={anchor === undefined ? underTrigger : anchor}
      className={cn("gap-3 p-3 w-64", className)}
      ref={joined}
      {...rest}
    />
  );
};

// MARK: Area

/** Whether gradients draw the area: saturation by brightness or lightness. */
const drawnByGradients = (
  space: ColorPickerSpace,
  x: ColorChannel | undefined,
  y: ColorChannel | undefined
) =>
  (space === "hsv" &&
    (x ?? "saturation") === "saturation" &&
    (y ?? "brightness") === "brightness") ||
  (space === "hsl" &&
    (x ?? "saturation") === "saturation" &&
    (y ?? "lightness") === "lightness");

type ColorPickerAreaProps = WithClassName<
  React.ComponentProps<typeof ColorPickerAreaPrimitive>
> & {
  /**
   * Lays a grid of dots over the area, to read positions against.
   * @default false
   */
  showDots?: boolean;
};

/**
 * A surface for two channels, `x` across and `y` up: saturation and
 * brightness by default. Gradients draw it where they can, a canvas
 * elsewhere, and an `alpha` axis fades it over a checkerboard. It holds a
 * `ColorPickerAreaThumb` unless you pass children of your own.
 */
export const ColorPickerArea = (props: ColorPickerAreaProps) => {
  const { className, showDots = false, children, x, y, ...rest } = props;

  return (
    <ColorPickerAreaPrimitive
      className={cn(
        "h-40 rounded-md border border-border bg-(image:--color-area-background) relative isolate w-full shrink-0 touch-none select-none forced-color-adjust-none data-disabled:pointer-events-none data-disabled:opacity-50",
        showDots &&
          "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:bg-[radial-gradient(circle,var(--border)_1px,transparent_1px)] after:bg-size-[8px_8px]",
        className
      )}
      x={x}
      y={y}
      {...rest}
    >
      {(state: ColorPickerState) => (
        <>
          {x === "alpha" || y === "alpha" ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-20 rounded-[inherit] bg-[image:repeating-conic-gradient(var(--border)_0_25%,transparent_0_50%)] bg-size-[8px_8px]"
            />
          ) : null}
          {drawnByGradients(state.space, x, y) ? null : (
            <ColorPickerAreaCanvas
              className={cn(
                "-z-10 rounded-[inherit]",
                y === "alpha" &&
                  "[mask-image:linear-gradient(to_top,transparent,black)]",
                x === "alpha" &&
                  "[mask-image:linear-gradient(to_right,transparent,black)] rtl:[mask-image:linear-gradient(to_left,transparent,black)]"
              )}
            />
          )}
          {children ?? <ColorPickerAreaThumb />}
        </>
      )}
    </ColorPickerAreaPrimitive>
  );
};

type ColorPickerAreaThumbProps = WithClassName<
  React.ComponentProps<typeof ColorPickerAreaThumbPrimitive>
>;

/**
 * Where the color sits in the area: a slider screen readers hear as both
 * channels, filled with the color, opaque.
 */
export const ColorPickerAreaThumb = (props: ColorPickerAreaThumbProps) => {
  const { className, style, ...rest } = props;

  return (
    <ColorPickerAreaThumbPrimitive
      className={cn(
        "size-4 rounded-full border-2 border-white shadow-sm ring-1 ring-black/10 outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border-background dark:ring-white/20 z-10 -translate-x-1/2 -translate-y-1/2 bg-(--color-picker-thumb) forced-color-adjust-none rtl:translate-x-1/2",
        className
      )}
      style={(state: ColorPickerState) =>
        ({
          ...(typeof style === "function" ? style(state) : style),
          "--color-picker-thumb": opaque(state.color),
        }) as React.CSSProperties
      }
      {...rest}
    />
  );
};

// MARK: Slider

/** The whole hue wheel, along a slider either way. */
const rainbows = {
  horizontal:
    "bg-[image:linear-gradient(to_right,#f00,#ff0_16.67%,#0f0_33.33%,#0ff_50%,#00f_66.67%,#f0f_83.33%,#f00)] rtl:bg-[image:linear-gradient(to_left,#f00,#ff0_16.67%,#0f0_33.33%,#0ff_50%,#00f_66.67%,#f0f_83.33%,#f00)]",
  vertical:
    "bg-[image:linear-gradient(to_top,#f00,#ff0_16.67%,#0f0_33.33%,#0ff_50%,#00f_66.67%,#f0f_83.33%,#f00)]",
};

/** What draws a slider's track: UI SDK's gradient, the whole wheel for hue, or alpha over a checkerboard. */
const trackBackground = (state: ColorPickerSliderState) => {
  if (
    state.channel === "hue" &&
    (state.space === "hsv" || state.space === "hsl")
  ) {
    return rainbows[state.orientation];
  }
  return state.channel === "alpha"
    ? "bg-[image:var(--color-slider-background),repeating-conic-gradient(var(--border)_0_25%,transparent_0_50%)] bg-size-[100%_100%,8px_8px]"
    : "bg-(image:--color-slider-background)";
};

type ColorPickerSliderProps = WithClassName<
  React.ComponentProps<typeof ColorPickerSliderPrimitive>
>;

/**
 * A track for one `channel`, like `hue` or `alpha`, drawn through it with
 * the other channels as they are. Hue in HSV or HSL shows the whole wheel,
 * and alpha fades over a checkerboard. It holds a `ColorPickerSliderThumb`
 * unless you pass children of your own.
 */
export const ColorPickerSlider = (props: ColorPickerSliderProps) => {
  const { className, children, orientation = "horizontal", ...rest } = props;

  return (
    <ColorPickerSliderPrimitive
      className={(state: ColorPickerSliderState) =>
        cn(
          "rounded-full data-horizontal:h-3 data-vertical:min-h-32 data-vertical:w-3 relative shrink-0 touch-none select-none forced-color-adjust-none before:absolute data-disabled:pointer-events-none data-vertical:h-full data-horizontal:w-full data-disabled:opacity-50 data-horizontal:before:inset-x-0 data-vertical:before:-inset-x-1.5 pointer-coarse:data-vertical:before:-inset-x-4 data-horizontal:before:-inset-y-1.5 data-vertical:before:inset-y-0 pointer-coarse:data-horizontal:before:-inset-y-4",
          trackBackground(state),
          className
        )
      }
      orientation={orientation}
      {...rest}
    >
      {children ?? <ColorPickerSliderThumb />}
    </ColorPickerSliderPrimitive>
  );
};

// What a slider's thumb shows: the pure hue on a hue slider, the color with
// its alpha on an alpha slider, else the color, opaque.
const thumbFill = (state: ColorPickerSliderState) => {
  if (
    state.channel === "hue" &&
    (state.space === "hsv" || state.space === "hsl")
  ) {
    return `hsl(${state.channelValue} 100% 50%)`;
  }
  return state.channel === "alpha"
    ? formatColor(state.color)
    : opaque(state.color);
};

type ColorPickerSliderThumbProps = WithClassName<
  React.ComponentProps<typeof ColorPickerSliderThumbPrimitive>
>;

/** Where the channel sits along its slider: a slider for screen readers, filled with what the channel shows. */
export const ColorPickerSliderThumb = (props: ColorPickerSliderThumbProps) => {
  const { className, style, ...rest } = props;

  return (
    <ColorPickerSliderThumbPrimitive
      className={cn(
        "size-4 rounded-full border-2 border-white shadow-sm ring-1 ring-black/10 outline-none focus-visible:ring-2 focus-visible:ring-ring dark:border-background dark:ring-white/20 z-10 bg-(--color-picker-thumb) forced-color-adjust-none data-horizontal:top-1/2 data-vertical:left-1/2 data-horizontal:-translate-x-1/2 data-vertical:-translate-x-1/2 data-horizontal:-translate-y-1/2 data-vertical:translate-y-1/2 data-horizontal:rtl:translate-x-1/2",
        className
      )}
      style={(state: ColorPickerSliderState) =>
        ({
          ...(typeof style === "function" ? style(state) : style),
          "--color-picker-thumb": thumbFill(state),
        }) as React.CSSProperties
      }
      {...rest}
    />
  );
};

// MARK: Swatches

type ColorPickerSwatchProps = WithClassName<
  React.ComponentProps<typeof ColorPickerSwatchPrimitive>
>;

/**
 * The color itself, over a checkerboard, named for screen readers, like
 * "vivid red". A `span`, so it sits in a line of text or a button.
 */
export const ColorPickerSwatch = (props: ColorPickerSwatchProps) => {
  const { className, ...rest } = props;

  return (
    <ColorPickerSwatchPrimitive
      className={cn(
        "size-4 rounded-full border border-border relative inline-block shrink-0 forced-color-adjust-none",
        colorOverCheckerboard,
        className
      )}
      render={<span />}
      {...rest}
    />
  );
};

type ColorPickerSwatchesProps = WithClassName<
  React.ComponentProps<typeof ColorPickerSwatchesPrimitive>
>;

/**
 * A row of preset colors: a listbox with one tab stop, whose arrow keys,
 * Home and End move between the presets. Named "Preset colors" unless you
 * name it.
 */
export const ColorPickerSwatches = (props: ColorPickerSwatchesProps) => {
  const { className, ...rest } = props;
  const named = rest["aria-label"] ?? rest["aria-labelledby"];

  return (
    <ColorPickerSwatchesPrimitive
      aria-label={named ? undefined : "Preset colors"}
      className={cn(
        "gap-2 flex flex-wrap items-center",
        className
      )}
      {...rest}
    />
  );
};

const white = parseColor("#fff");
const black = parseColor("#000");

/** The ink that reads on a preset: white or black, whichever contrasts more. */
const inkOn = (value: string) => {
  const color = parseColor(value);
  if (!(color && white && black) || color.alpha < 0.5) {
    return;
  }
  const solid = { ...color, alpha: 1 };
  return contrastRatio(solid, white) >= contrastRatio(solid, black)
    ? "#fff"
    : "#000";
};

type ColorPickerSwatchItemProps = WithClassName<
  React.ComponentProps<typeof ColorPickerSwatchItemPrimitive>
>;

/**
 * A preset `value`, any CSS color, filled with it. Pressing it sets the
 * picker's color; it's selected (`data-[selected]`) while the picker's
 * color looks the same, however either is written.
 */
export const ColorPickerSwatchItem = (props: ColorPickerSwatchItemProps) => {
  const { className, style, value, ...rest } = props;
  const ink = inkOn(value);

  return (
    <ColorPickerSwatchItemPrimitive
      className={cn(
        "size-6 rounded-md border border-border outline-none focus-visible:ring-2 focus-visible:ring-ring data-[selected]:ring-2 data-[selected]:ring-ring data-[selected]:ring-offset-2 data-[selected]:ring-offset-background group/color-picker-swatch-item relative inline-flex shrink-0 items-center justify-center forced-color-adjust-none pointer-coarse:after:absolute pointer-coarse:after:inset-[min(0px,calc((100%-2.75rem)/2))] data-disabled:pointer-events-none data-disabled:opacity-50",
        colorOverCheckerboard,
        className
      )}
      style={(state) =>
        ({
          ...(typeof style === "function" ? style(state) : style),
          "--color-picker-ink": ink,
        }) as React.CSSProperties
      }
      value={value}
      {...rest}
    />
  );
};

/** Shows inside the selected preset only: a check, in the ink that reads on its color, unless you pass another icon. */
export const ColorPickerSwatchIndicator = (
  props: React.ComponentProps<"span">
) => {
  const { className, children, ...rest } = props;

  return (
    <span
      aria-hidden="true"
      className={cn(
        "[&_svg:not([class*='size-'])]:size-3 pointer-events-none absolute inset-0 hidden items-center justify-center text-[var(--color-picker-ink,var(--foreground))] group-data-[selected]/color-picker-swatch-item:flex",
        className
      )}
      data-slot="color-picker-swatch-indicator"
      {...rest}
    >
      {children ?? <CheckIcon />}
    </span>
  );
};

// MARK: Inputs

type ColorPickerInputProps = WithClassName<
  React.ComponentProps<typeof ColorPickerInputPrimitive>
>;

/**
 * A text field that reads any CSS color, a hex code or `oklch(…)` alike,
 * on Enter or when it loses focus; text that isn't one, or Escape, puts the
 * value back. It shows the value in the picker's `format`. Inside a field,
 * the field's label names it; elsewhere it's named "Color" unless you name
 * it. Drawn as an `Input`, or through `render`, like `<InputGroupInput />`.
 */
export const ColorPickerInput = (props: ColorPickerInputProps) => {
  const { className, ...rest } = props;
  const picker = React.useContext(PickerContext);
  const named = rest["aria-label"] ?? rest["aria-labelledby"];

  return (
    <ColorPickerInputPrimitive
      aria-describedby={picker?.describedBy}
      aria-invalid={picker?.invalid || undefined}
      aria-label={named || picker?.labelledBy ? undefined : "Color"}
      aria-labelledby={named ? undefined : picker?.labelledBy}
      className={cn(inputClassName, "", className)}
      {...rest}
    />
  );
};

type ColorPickerChannelInputProps = WithClassName<
  React.ComponentProps<typeof ColorPickerChannelInputPrimitive>
>;

/**
 * A number field for one `channel`, in the units people read it in: 0 to
 * 255 for red, degrees for hue, percent for the rest. It sets the channel
 * on Enter, blur or a step of its arrows, and is named for its channel,
 * like "Red", unless you name it.
 */
export const ColorPickerChannelInput = (
  props: ColorPickerChannelInputProps
) => {
  const { className, ...rest } = props;
  const picker = React.useContext(PickerContext);

  return (
    <ColorPickerChannelInputPrimitive
      aria-describedby={picker?.describedBy}
      aria-invalid={picker?.invalid || undefined}
      className={cn(inputClassName, "", className)}
      {...rest}
    />
  );
};

// MARK: Eyedropper

interface ColorPickerEyeDropperProps
  extends WithClassName<
    React.ComponentProps<typeof ColorPickerEyeDropperPrimitive>
  > {
  /**
   * The button's size, as `Button`'s.
   * @default "icon-sm"
   */
  size?: ButtonProps["size"];
  /**
   * The button's look, as `Button`'s.
   * @default "outline"
   */
  variant?: ButtonProps["variant"];
}

/**
 * A button that picks a color from anywhere on the screen, through the
 * browser's EyeDropper; Escape cancels it. It hides where the browser has
 * none (`data-unsupported`), as in Firefox and Safari. Named "Pick a color
 * from the screen" unless you name it.
 */
export const ColorPickerEyeDropper = (props: ColorPickerEyeDropperProps) => {
  const {
    className,
    children,
    size = "icon-sm",
    variant = "outline",
    ...rest
  } = props;

  return (
    <ColorPickerEyeDropperPrimitive
      aria-label={
        rest["aria-labelledby"] ? undefined : "Pick a color from the screen"
      }
      className={cn(
        buttonVariants({ size, variant }),
        "data-unsupported:hidden",
        className
      )}
      data-size={size}
      data-variant={variant}
      {...rest}
    >
      {children ?? <PipetteIcon aria-hidden="true" />}
    </ColorPickerEyeDropperPrimitive>
  );
};
