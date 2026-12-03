// Color sobrio y estable por etiqueta. La paleta son tonos desaturados (oklch de baja croma) que
// quedan elegantes sobre el fondo oscuro; cada etiqueta cae siempre en el mismo tono.

export interface TagColor {
  text: string;
  background: string;
  border: string;
}

// Tonos (hue de oklch) cuidados para que convivan sin estridencias: ámbar, verde, cian, azul,
// índigo, violeta, magenta, rosa.
const HUES = [45, 150, 195, 230, 275, 305, 340, 15];

// Agrupaciones queridas: etiquetas afines comparten tono aunque el hash diría otra cosa.
const PINNED: Record<string, number> = {
  oscp: 45,
  web: 195,
  sqli: 275,
  rce: 15,
  webshell: 340,
  "file upload": 150,
  "x-forwarded-for": 230,
  "auth bypass": 305,
};

export function tagColor(tag: string): TagColor {
  const key = tag.trim().toLowerCase();
  let hue = PINNED[key];
  if (hue === undefined) {
    let hash = 0;
    for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    hue = HUES[hash % HUES.length] ?? HUES[0]!;
  }
  return {
    text: `oklch(0.82 0.1 ${hue})`,
    background: `oklch(0.82 0.1 ${hue} / 0.09)`,
    border: `oklch(0.82 0.1 ${hue} / 0.32)`,
  };
}
