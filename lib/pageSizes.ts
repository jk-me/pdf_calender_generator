// All sizes in points (pt). 1 inch = 72pt, 1mm = 2.8346pt
// Width is always the shorter dimension; orientation is applied at usage time.

export interface PaperDimensions {
  widthPt: number;
  heightPt: number;
  label: string;
}

const mm = (mm: number) => Math.round(mm * 2.8346 * 100) / 100;

export const PAGE_SIZES: Record<string, PaperDimensions> = {
  Letter: { widthPt: 612, heightPt: 792, label: 'Letter (8.5" × 11")' },
  Legal: { widthPt: 612, heightPt: 1008, label: 'Legal (8.5" × 14")' },
  Tabloid: { widthPt: 792, heightPt: 1224, label: 'Tabloid (11" × 17")' },
  C: { widthPt: 1224, heightPt: 1584, label: 'C (17" × 22")' },
  D: { widthPt: 1584, heightPt: 2448, label: 'D (22" × 34")' },
  E: { widthPt: 2448, heightPt: 3168, label: 'E (34" × 44")' },
  A0: { widthPt: mm(841), heightPt: mm(1189), label: "A0 (841 × 1189mm)" },
  A1: { widthPt: mm(594), heightPt: mm(841), label: "A1 (594 × 841mm)" },
  A2: { widthPt: mm(420), heightPt: mm(594), label: "A2 (420 × 594mm)" },
  A3: { widthPt: mm(297), heightPt: mm(420), label: "A3 (297 × 420mm)" },
  A4: { widthPt: mm(210), heightPt: mm(297), label: "A4 (210 × 297mm)" },
  A5: { widthPt: mm(148), heightPt: mm(210), label: "A5 (148 × 210mm)" },
  A6: { widthPt: mm(105), heightPt: mm(148), label: "A6 (105 × 148mm)" },
  A7: { widthPt: mm(74), heightPt: mm(105), label: "A7 (74 × 105mm)" },
  B0: { widthPt: mm(1000), heightPt: mm(1414), label: "B0 (1000 × 1414mm)" },
  B1: { widthPt: mm(707), heightPt: mm(1000), label: "B1 (707 × 1000mm)" },
  B2: { widthPt: mm(500), heightPt: mm(707), label: "B2 (500 × 707mm)" },
  B3: { widthPt: mm(353), heightPt: mm(500), label: "B3 (353 × 500mm)" },
  B4: { widthPt: mm(250), heightPt: mm(353), label: "B4 (250 × 353mm)" },
  B5: { widthPt: mm(176), heightPt: mm(250), label: "B5 (176 × 250mm)" },
  B6: { widthPt: mm(125), heightPt: mm(176), label: "B6 (125 × 176mm)" },
  B7: { widthPt: mm(88), heightPt: mm(125), label: "B7 (88 × 125mm)" },
};

export const PAGE_SIZE_KEYS = Object.keys(
  PAGE_SIZES,
) as (keyof typeof PAGE_SIZES)[];

/** Returns width/height in pt respecting orientation */
export function getOrientedDimensions(
  sizeKey: string,
  orientation: "portrait" | "landscape",
): { width: number; height: number } {
  const size = PAGE_SIZES[sizeKey];
  if (!size) throw new Error(`Unknown page size: ${sizeKey}`);
  const w = size.widthPt;
  const h = size.heightPt;
  if (orientation === "landscape")
    return { width: Math.max(w, h), height: Math.min(w, h) };
  return { width: Math.min(w, h), height: Math.max(w, h) };
}

/** How many calendar tiles (calW × calH) fit in a page (pageW × pageH) */
export function tilesPerPage(
  pageW: number,
  pageH: number,
  calW: number,
  calH: number,
  gutterPt: number,
): { cols: number; rows: number; total: number } {
  const cols = Math.max(1, Math.floor((pageW + gutterPt) / (calW + gutterPt)));
  const rows = Math.max(1, Math.floor((pageH + gutterPt) / (calH + gutterPt)));
  // Cap at 1 if calendar doesn't fit at all
  const fitsH = calW <= pageW;
  const fitsV = calH <= pageH;
  return {
    cols: fitsH ? cols : 1,
    rows: fitsV ? rows : 1,
    total: (fitsH ? cols : 1) * (fitsV ? rows : 1),
  };
}

const FIT_TOLERANCE_PT = 1;

/** True if tiles fill the page exactly (within tolerance), suppressing outer cut marks */
export function fillsPageExactly(
  pageW: number,
  pageH: number,
  calW: number,
  calH: number,
  cols: number,
  rows: number,
  gutterPt: number,
): boolean {
  const tiledW = cols * calW + (cols - 1) * gutterPt;
  const tiledH = rows * calH + (rows - 1) * gutterPt;
  return (
    Math.abs(tiledW - pageW) <= FIT_TOLERANCE_PT &&
    Math.abs(tiledH - pageH) <= FIT_TOLERANCE_PT
  );
}
