import { paragraph, type Alignment } from "./format";

export function balancedLines(text: string) {
  const words = text.trim().toUpperCase().split(/\s+/).filter(Boolean);
  const title = words.join(" ");
  if (words.length <= 2) return [title];

  let offset = -1;
  let best = Infinity;
  let split = 0;

  for (const word of words.slice(0, -1)) {
    offset += word.length + 1;
    const right = title.length - offset - 1;
    const score = Math.abs(offset - right) + Math.max(offset, right) * 0.08;

    if (score < best) {
      best = score;
      split = offset;
    }
  }

  return [title.slice(0, split), title.slice(split + 1)];
}

export function dosis(size: number, bold: boolean) {
  return bold ? "600 " + size + "px DosisSemiBoldUNOG" : "400 " + size + "px DosisRegularUNOG";
}

type Line = {
  align: Alignment;
  width: number;
  items: { text: string; font: string; x: number }[];
};

export function textTools(ctx: CanvasRenderingContext2D) {
  const widths = new Map<string, number>();

  function width(font: string, text: string) {
    const key = font + "\n" + text;
    const cached = widths.get(key);
    if (cached !== undefined) return cached;

    ctx.font = font;
    const measured = ctx.measureText(text).width;

    if (widths.size >= 2048) widths.clear();
    widths.set(key, measured);
    return measured;
  }

  function fitTitle(lines: string[], maxWidth: number, start: number, min: number) {
    for (let size = start; size > min; size -= 2) {
      if (lines.every((line) => width(size + "px KGHappy", line) <= maxWidth)) return size;
    }
    return min;
  }

  function wrap(text: string, maxHeight: number) {
    const paragraphs = text
      .replace(/\r/g, "")
      .split("\n")
      .map((raw) => {
        const { align, body } = paragraph(raw);
        const words = body.split("**").flatMap((part, index) =>
          part
            .trim()
            .split(/\s+/)
            .filter(Boolean)
            .map((text) => ({ text, bold: index % 2 === 1 })),
        );
        return { align, words, blank: !raw.trim() };
      });

    for (let size = 40; ; size = Math.max(25, size - 2)) {
      const lines: Line[] = [];

      for (const { align, words, blank } of paragraphs) {
        let line: Line = { align, width: 0, items: [] };

        for (const word of words) {
          const font = dosis(size, word.bold);
          const w = width(font, word.text);
          const space = line.items.length ? width(font, " ") : 0;

          if (line.items.length && line.width + space + w > 1080 * 0.84) {
            lines.push(line);
            line = { align, width: 0, items: [] };
          }

          const x = line.width + (line.items.length ? space : 0);
          line.items.push({ text: word.text, font, x });
          line.width = x + w;
        }

        if (blank || line.items.length) lines.push(line);
      }

      const lineHeight = size * (size === 25 ? 1.28 : 1.34);
      const height = Math.max(1, lines.length) * lineHeight;
      if (height <= maxHeight || size === 25) return { height, lines, lineHeight };
    }
  }

  let last: { text: string; maxHeight: number; layout: ReturnType<typeof wrap> } | undefined;

  function description(text: string, maxHeight: number) {
    if (!last || last.text !== text || last.maxHeight !== maxHeight) {
      last = { text, maxHeight, layout: wrap(text, maxHeight) };
    }

    return last.layout;
  }

  return { width, fitTitle, description };
}
