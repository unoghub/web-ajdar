import { context, type Assets } from "./assets";
import { crop, heights, type EventInfo, type Pan, type Poster, type Shadow } from "./model";
import { balancedLines, dosis, posterTitle, textTools } from "./text";

function rgba(hex: string, alpha: number) {
  const n = parseInt(hex.slice(1), 16);
  return "rgba(" + [(n >> 16) & 255, (n >> 8) & 255, n & 255, alpha].join(",") + ")";
}

function shadow(ctx: CanvasRenderingContext2D, { preset, color, direction }: Shadow) {
  if (preset === "none") return;

  const [opacity, blur, distance] = {
    soft: [0.48, 4, 5],
    medium: [0.62, 9, 8],
    strong: [0.78, 16, 11],
  }[preset];

  ctx.shadowColor = rgba(color, opacity);
  ctx.shadowBlur = blur;
  ctx.shadowOffsetX = direction === "downright" ? distance * 0.7 : 0;
  ctx.shadowOffsetY = direction === "center" ? 0 : distance;
}

// Compare horizontal contrast in the two logo bands of the unstyled crop.
function logoPlacement(canvas: HTMLCanvasElement) {
  const sample = document.createElement("canvas");
  sample.width = 45;
  sample.height = 18;
  const ctx = context(sample, true);

  function contrast(y: number, end: number) {
    ctx.clearRect(0, 0, 45, 18);
    ctx.drawImage(canvas, 0, y, 1080, end - y, 0, 0, 45, 18);
    const data = ctx.getImageData(0, 0, 45, 18).data;

    let score = 0;
    let previous = 0;

    for (let i = 0; i < data.length; i += 4) {
      const light = (data[i] + data[i + 1] + data[i + 2]) / 3;
      if (i % (45 * 4)) score += Math.abs(light - previous);
      previous = light;
    }

    return score;
  }

  const positions = new WeakMap<HTMLImageElement, { key: string; top: boolean }>();

  return (image: HTMLImageElement, x: number, y: number, w: number) => {
    const h = canvas.height;
    const key = [x, y, w, h].join(",");
    const cached = positions.get(image);
    if (cached?.key === key) return cached.top;

    const top = contrast(0, h * 0.12) <= contrast(h * 0.86, h) * 1.12;
    positions.set(image, { key, top });
    return top;
  };
}

function gradient(ctx: CanvasRenderingContext2D, settings: Poster["standard"]) {
  const { gradientPos, gradientStrength, gradientColor } = settings;
  if (gradientPos === "none") return;

  const h = ctx.canvas.height;
  const top = gradientPos === "top";
  const a = gradientStrength / 100;
  const y = top ? 0 : h * 0.64;
  const end = top ? h * 0.36 : h;

  const fill = ctx.createLinearGradient(0, y, 0, end);
  fill.addColorStop(0, rgba(gradientColor, top ? a : 0));
  fill.addColorStop(top ? 0.48 : 0.52, rgba(gradientColor, a * 0.48));
  fill.addColorStop(1, rgba(gradientColor, top ? 0 : a));

  ctx.fillStyle = fill;
  ctx.fillRect(0, y, 1080, end - y);
}

const bodySize = (40 * 96) / 72;
const logoHeight = 110;
const gap = 80;

type Ink = { fill: string; stroke: string; line: number };

export function createRenderer(canvas: HTMLCanvasElement, assets: Assets) {
  const ctx = context(canvas);
  const autoTop = logoPlacement(canvas);
  const text = textTools(ctx);
  const logoWidth = assets.logo.width * (logoHeight / assets.logo.height);

  return function draw(state: Poster, pan: Pan) {
    const { image, format, layout, page, style, standard, collab } = state;
    const height = heights[format];

    if (canvas.width !== 1080) canvas.width = 1080;
    if (canvas.height !== height) canvas.height = height;

    ctx.clearRect(0, 0, 1080, height);

    if (!image) return true;

    const frame = crop(image, height, state.zoom, pan);
    ctx.drawImage(image, frame.x, frame.y, frame.w, frame.h);

    const title: Ink = {
      fill: style.titleFill,
      stroke: style.titleStroke,
      line: style.titleStrokeWidth,
    };

    const body: Ink = {
      fill: style.bodyFill,
      stroke: style.bodyStroke,
      line: style.bodyStrokeWidth,
    };

    const accent: Ink = { fill: collab.accentFill, stroke: collab.accentStroke, line: title.line };

    const logoY = height - logoHeight - gap;

    function logo(y: number) {
      ctx.save();
      shadow(ctx, style.shadow);
      ctx.drawImage(assets.logo, (1080 - logoWidth) / 2, y, logoWidth, logoHeight);
      ctx.restore();
    }

    function label(
      value: string,
      x: number,
      y: number,
      font: string,
      ink: Ink,
      align: "left" | "center" = "center",
    ) {
      ctx.save();
      ctx.textAlign = align;
      ctx.textBaseline = "top";
      ctx.font = font;
      ctx.lineJoin = "round";
      ctx.lineWidth = ink.line;
      ctx.strokeStyle = ink.stroke;
      ctx.fillStyle = ink.fill;
      shadow(ctx, style.shadow);
      if (ink.line > 0) ctx.strokeText(value, x, y);
      ctx.fillText(value, x, y);
      ctx.restore();
    }

    function clock(x: number, y: number) {
      const r = 46 * 0.46;

      function pass(color: string, width: number) {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y - r * 0.52);
        ctx.moveTo(x, y);
        ctx.lineTo(x + r * 0.42, y);
        ctx.stroke();
      }

      ctx.save();
      shadow(ctx, style.shadow);
      if (body.line > 0) pass(body.stroke, Math.max(2, r * 0.18) + body.line * 2);
      pass(body.fill, Math.max(3.6, r * 0.2));
      ctx.restore();
    }

    function pin(x: number, y: number) {
      const fill = assets.pin(body.fill);

      ctx.save();
      shadow(ctx, style.shadow);
      ctx.drawImage(fill, x, y);
      ctx.restore();

      if (body.line > 0) {
        const stroke = assets.pin(body.stroke);

        for (let i = 0; i < 32; i++) {
          const a = (2 * Math.PI * i) / 32;
          ctx.drawImage(stroke, x + Math.cos(a) * body.line, y + Math.sin(a) * body.line);
        }
      }
      ctx.drawImage(fill, x, y);
    }

    function block(first: string, second: string, size: number, kind: "time" | "location") {
      const bold = dosis(size, true);
      const regular = dosis(size, false);
      const width = 66 + Math.max(text.width(bold, first), text.width(regular, second));

      function paint(x: number, y: number) {
        if (kind === "time") clock(x + 23, y + size / 2);
        else pin(x, y + size / 2 - 23);
        label(first, x + 66, y, bold, body, "left");
        label(second, x + 66, y + size * 1.08, regular, body, "left");
      }

      return { width, paint };
    }

    function info(event: EventInfo, y: number) {
      const time = block(event.date, event.time, bodySize, "time");
      const location = block(event.venue, event.location, bodySize, "location");
      const x = (1080 - (time.width + gap + location.width)) / 2;

      time.paint(x, y);
      location.paint(x + time.width + gap, y);
    }

    function heading(value: string, y: number, ink: Ink, picnic = false) {
      const lines = balancedLines(value);
      const size = picnic
        ? text.fitTitle(lines, 1080 * 0.88, 1080 * 0.086, 1080 * 0.047)
        : text.fitTitle(lines, 1080 * 0.85, 1080 * 0.0713, 1080 * 0.0414);
      const spacing = size * (picnic ? 1.02 : 1.15);

      lines.forEach((line, i) => label(line, 540, y + i * spacing, size + "px KGHappy", ink));
      return y + size + (lines.length - 1) * spacing;
    }

    function picnicCover() {
      ctx.fillStyle = "rgba(0,0,0,.1)";
      ctx.fillRect(0, 0, 1080, height);

      const labelY = heading(collab.title, 58, accent, true) + 54;
      label("Tarih ve Saat", 540, labelY, dosis(31, true), { ...body, line: 0 });

      const divider = labelY + 42;
      ctx.strokeStyle = rgba(body.fill, 0.78);
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.moveTo(1080 * 0.16, divider);
      ctx.lineTo(1080 * 0.84, divider);
      ctx.stroke();

      const dateY = divider + 18;
      picnicInfo(dateY);
      logo(logoY);
    }

    function picnicInfo(dateY: number) {
      const cityY = dateY + 74;
      label((collab.date + " " + collab.time).trim(), 540, dateY, dosis(46, true), body);

      function city(x: number, name: string, venue: string, location: string) {
        label(name, x, cityY, "62px KGHappy", accent);
        const place = block(venue, location, (34 * 96) / 72, "location");
        const scale = Math.min(1, 440 / place.width);
        ctx.save();
        ctx.translate(x, cityY + 62 + 25);
        ctx.scale(scale, scale);
        place.paint(-place.width / 2, 0);
        ctx.restore();
      }

      city(1080 * 0.28, collab.city, collab.venue, collab.location);

      city(1080 * 0.72, collab.city2, collab.venue2, collab.location2);
    }

    function details() {
      const desc = state.descriptions[layout];
      const event = state[layout];

      ctx.fillStyle = rgba(desc.overlayColor, desc.opacity / 100);
      ctx.fillRect(0, 0, 1080, height);

      const line = posterTitle(event.title);
      const size = text.fitTitle([line], 1080 * 0.9, 1080 * 0.062, 1080 * 0.034);
      label(line, 540, 70, size + "px KGHappy", title);

      const infoY = logoY - gap - (layout === "collab" ? 260 : bodySize * 2.08);
      if (layout === "collab") picnicInfo(infoY);
      else info(event, infoY);

      const top = 70 + size + 58;
      const available = Math.max(120, infoY - 65 - top);
      const paragraph = text.description(desc.text, available);
      const y = top + Math.max(0, (available - paragraph.height) / 2);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, top, 1080, available);
      ctx.clip();
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = body.fill;
      shadow(ctx, desc.shadow);

      paragraph.lines.forEach(({ items, align, width }, index) => {
        const left =
          align === "left"
            ? 1080 * 0.08
            : align === "right"
              ? 1080 * 0.92 - width
              : 540 - width / 2;

        for (const item of items) {
          ctx.font = item.font;
          ctx.fillText(item.text, left + item.x, y + index * paragraph.lineHeight);
        }
      });
      ctx.restore();

      logo(logoY);
      return !paragraph.overflow;
    }

    if (page === 2) return details();
    if (layout === "collab") picnicCover();
    else {
      const top =
        standard.logoPos === "auto"
          ? autoTop(image, frame.x, frame.y, frame.w)
          : standard.logoPos === "top";

      gradient(ctx, standard);
      logo(top ? gap : logoY);
      info(standard, heading(standard.title, top ? gap * 2 + logoHeight : gap, title) + gap);
    }
    return true;
  };
}
