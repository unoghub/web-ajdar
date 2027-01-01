export const alignments = { left: "sol", center: "orta", right: "sağ" } as const;

export type Alignment = keyof typeof alignments;

const prefix = /^\s*\[(sol|orta|sağ|left|center|right)\]\s*/i;

export function paragraph(line: string) {
  const tag = line.match(prefix);
  const token = tag?.[1].toLowerCase();

  const align: Alignment =
    token === "sol" || token === "left"
      ? "left"
      : token === "sağ" || token === "right"
        ? "right"
        : "center";

  const label = tag?.[0] ?? "";

  return { align, label, body: line.slice(label.length) };
}

function isBold(line: string) {
  return /^\s*\*\*[\s\S]*\*\*\s*$/.test(paragraph(line).body);
}

function lineStart(value: string, start: number) {
  return value.slice(0, start).lastIndexOf("\n") + 1;
}

function surrounded(value: string, start: number, end: number) {
  return start >= 2 && value.slice(start - 2, start) === "**" && value.slice(end, end + 2) === "**";
}

export function selectedStyle(value: string, start: number, end: number) {
  const lines = value
    .slice(start, end)
    .split("\n")
    .filter((line) => line.trim());

  return {
    align: paragraph(value.slice(lineStart(value, start)).split("\n")[0]).align,
    bold:
      start !== end && (surrounded(value, start, end) || (lines.length > 0 && lines.every(isBold))),
  };
}

export function formatSelection(
  value: string,
  start: number,
  end: number,
  action: Alignment | "bold",
) {
  const replace = (text: string, inset = 0) => ({
    value: value.slice(0, start) + text + value.slice(end),
    start: start + inset,
    end: start + text.length - inset,
  });

  if (action !== "bold") {
    start = lineStart(value, start);
    const next = value.indexOf("\n", end);
    end = next === -1 ? value.length : next;

    return replace(
      value
        .slice(start, end)
        .split("\n")
        .map((line) =>
          line.trim() ? "[" + alignments[action] + "] " + paragraph(line).body : line,
        )
        .join("\n"),
    );
  }

  const selected = value.slice(start, end);
  if (!selected) return replace("****", 2);

  if (!selected.includes("\n") && surrounded(value, start, end)) {
    start -= 2;
    end += 2;

    return replace(selected);
  }

  const lines = selected.split("\n");
  const unwrap = lines.filter((line) => line.trim()).every(isBold);

  const result = lines
    .map((line) => {
      if (!line.trim()) return line;

      const { label, body } = paragraph(line);

      if (unwrap) return label + body.replace(/^(\s*)\*\*/, "$1").replace(/\*\*(\s*)$/, "$1");
      return isBold(line) ? line : label + "**" + body + "**";
    })
    .join("\n");

  return replace(
    result,
    lines.length === 1 && !unwrap && !paragraph(selected).label && selected.trim() ? 2 : 0,
  );
}
