import { ARTWORKS, type Artwork } from "@/app/acervo/prints-data";

export function parseCm(dimensions: string) {
  const match = dimensions.match(/([\d,]+)\s*cm\s*×\s*([\d,]+)\s*cm/);
  if (!match) return { w: 40, h: 40 };
  return {
    w: Number(match[1].replace(",", ".")),
    h: Number(match[2].replace(",", ".")),
  };
}

export function artworkById(id: string): Artwork {
  const work = ARTWORKS.find((item) => item.id === id);
  if (!work) throw new Error(`Artwork "${id}" is missing from prints-data`);
  return work;
}
