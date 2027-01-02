export const heights = {
  "4:5": 1350,
  "3:4": 1440,
  "9:16": 1920,
} as const;

export const layouts = {
  standard: "Standart Etkinlik",
  collab: "Collab Piknik",
};

export type Layout = keyof typeof layouts;
export type Format = keyof typeof heights;

export type Shadow = {
  preset: "none" | "soft" | "medium" | "strong";
  color: string;
  direction: "down" | "downright" | "center";
};

export type Description = {
  text: string;
  shadow: Shadow;
  overlayColor: string;
  opacity: number;
};

export type EventInfo = {
  title: string;
  date: string;
  time: string;
  venue: string;
  location: string;
};

export type Poster = {
  format: Format;
  page: 1 | 2;
  layout: Layout;
  image: HTMLImageElement | null;
  zoom: number;

  standard: EventInfo & {
    logoPos: "auto" | "top" | "bottom";
    gradientPos: "none" | "top" | "bottom";
    gradientStrength: number;
    gradientColor: string;
  };

  collab: EventInfo & {
    city: string;
    city2: string;
    venue2: string;
    location2: string;
    accentFill: string;
    accentStroke: string;
  };

  style: {
    titleFill: string;
    titleStroke: string;
    titleStrokeWidth: number;
    bodyFill: string;
    bodyStroke: string;
    bodyStrokeWidth: number;
    shadow: Shadow;
  };

  descriptions: Record<Layout, Description>;
};

const shadow: Shadow = { preset: "medium", color: "#000000", direction: "downright" };

const description: Description = {
  text: `Hey İstanbul,
Etkinliğimizin detaylarını burada paylaşabilirsin. Açıklama metni görselin ortasında, okunabilir ve ortalanmış şekilde yer alır.

**Katılım bilgisi, etkinlik içeriği ve diğer notları bu alandan düzenleyebilirsin.**`,
  shadow,
  overlayColor: "#000000",
  opacity: 55,
};

export const defaults: Poster = {
  format: "4:5",
  page: 1,
  layout: "standard",
  image: null,
  zoom: 100,

  standard: {
    title: "OYUN GELİŞTİRİCİ BULUŞMASI",
    date: "29 Ağustos",
    time: "Cmt 16.00",
    venue: "ÜNOG Cafe Pasta",
    location: "Kadıköy / İstanbul",
    logoPos: "auto",
    gradientPos: "top",
    gradientStrength: 68,
    gradientColor: "#0d0b1d",
  },

  collab: {
    title: "OYUN GELİŞTİRİCİ PİKNİĞİ",
    date: "22 Ağustos",
    time: "Cumartesi 14.00",
    city: "Ankara",
    venue: "Seğmenler Parkı",
    location: "Çankaya, Ankara",
    city2: "İstanbul",
    venue2: "Göztepe Özgürlük Parkı",
    location2: "Kadıköy, İstanbul",
    accentFill: "#ffe33d",
    accentStroke: "#25172a",
  },

  style: {
    titleFill: "#ffffff",
    titleStroke: "#25172a",
    bodyFill: "#ffffff",
    bodyStroke: "#25172a",
    titleStrokeWidth: 3,
    bodyStrokeWidth: 3,
    shadow,
  },

  descriptions: { standard: description, collab: description },
};

export type Pan = { x: number; y: number };

export function crop(
  image: Pick<HTMLImageElement, "naturalWidth" | "naturalHeight">,
  height: number,
  zoom: number,
  pan: Pan,
) {
  const scale = Math.max(1080 / image.naturalWidth, height / image.naturalHeight) * (zoom / 100);

  const w = image.naturalWidth * scale;
  const h = image.naturalHeight * scale;

  const dx = Math.max(0, (w - 1080) / 2);
  const dy = Math.max(0, (h - height) / 2);

  const x = Math.max(-dx, Math.min(dx, pan.x));
  const y = Math.max(-dy, Math.min(dy, pan.y));

  return { x: x - dx, y: y - dy, w, h, pan: { x, y } };
}
