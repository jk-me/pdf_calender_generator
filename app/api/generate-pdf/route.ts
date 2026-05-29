import { NextRequest, NextResponse } from "next/server";
import puppeteer from "puppeteer";
import { PDFDocument } from "pdf-lib";
import type { CalendarOptions } from "@/lib/types";
import {
  buildMonthGrid,
  getWeekdayLabel,
  formatTitle,
  formatDayLabel,
  effectiveFontFamily,
  cjkFontFace,
} from "@/lib/calendarUtils";
import {
  getOrientedDimensions,
  tilesPerPage,
  fillsPageExactly,
} from "@/lib/pageSizes";
import { addMonths } from "date-fns";

const GUTTER_PT = 2.835; // 1mm
const CUT_MARK_LENGTH_PT = 8.504; // 3mm
const CUT_MARK_GAP_PT = 2;
const CUT_MARK_COLOR = "#CCCCCC";
const CUT_MARK_THICKNESS_PT = 1;

function renderMonthHTML(
  year: number,
  month: number,
  opts: CalendarOptions,
  widthPt: number,
  heightPt: number,
): string {
  const grid = buildMonthGrid(year, month, opts.firstDayOfWeek);
  const lang = opts.language;
  const title = formatTitle(year, month, opts.titleFormat, lang);
  const orderedDow = Array.from(
    { length: 7 },
    (_, i) => (opts.firstDayOfWeek + i) % 7,
  );
  const totalCols = 7 + (opts.displayWeekNumbers ? 1 : 0);
  const fontFamily = effectiveFontFamily(opts.font, lang);
  const titleHeightPct = opts.titleFormat !== "none" ? 8 : 0;
  const headerRowPct = 14;
  const dataRowCount = grid.rows.length;
  const borderVal = opts.showBorders
    ? `${opts.borderLineWidth}pt solid #888`
    : "none";

  const headerCells = [
    opts.displayWeekNumbers
      ? `<div style="display:flex;align-items:center;justify-content:center;font-size:${opts.dayLabelFontSize}pt;font-weight:bold;color:${opts.dayLabelColor};border-right:${borderVal};padding:1px 2px;">Wk</div>`
      : "",
    ...orderedDow.map(
      (dow) =>
        `<div style="display:flex;align-items:center;justify-content:center;font-size:${opts.dayLabelFontSize}pt;font-weight:bold;color:${opts.dayLabelColor};border-right:${borderVal};padding:1px 2px;overflow:hidden;">${getWeekdayLabel(dow, opts.weekdayFormat, lang)}</div>`,
    ),
  ].join("");

  const dataRows = grid.rows
    .map((row, ri) => {
      const wkCell = opts.displayWeekNumbers
        ? `<div style="display:flex;align-items:flex-start;justify-content:center;padding:2px 3px;border-right:${borderVal};font-size:${opts.dayLabelFontSize}pt;color:#888;">${row.weekNumber}</div>`
        : "";
      const dayCells = orderedDow
        .map((dow, di) => {
          const cell = row.days.find((d) => d.date.getDay() === dow)!;
          const dayLabel = formatDayLabel(cell, opts.crossMonthFormat);
          const dayOfYearLabel =
            opts.displayDayOfYear && cell.isCurrentMonth
              ? `<span style="font-size:${opts.dayLabelFontSize * 0.75}pt;color:#999;line-height:1;">${cell.dayOfYear}</span>`
              : "";
          const bg = !cell.isCurrentMonth ? opts.shadingColor : "transparent";
          const opacity = cell.isCurrentMonth ? 1 : 0.5;
          const alignItems =
            opts.dayLabelAlign === "left"
              ? "flex-start"
              : opts.dayLabelAlign === "right"
                ? "flex-end"
                : "center";
          return `<div style="background:${bg};opacity:${opacity};border-right:${di < 6 ? borderVal : "none"};display:flex;flex-direction:column;justify-content:flex-start;align-items:${alignItems};padding:2px 3px;overflow:hidden;">
        <span style="font-size:${opts.dayLabelFontSize}pt;color:${opts.dayLabelColor};line-height:1.2;">${dayLabel}</span>
        ${dayOfYearLabel}
      </div>`;
        })
        .join("");
      return `<div style="display:grid;grid-template-columns:repeat(${totalCols},1fr);flex:1;border-bottom:${ri < grid.rows.length - 1 ? borderVal : "none"};">${wkCell}${dayCells}</div>`;
    })
    .join("");

  return `<div style="width:${widthPt}pt;height:${heightPt}pt;font-family:${fontFamily};box-sizing:border-box;overflow:hidden;display:flex;flex-direction:column;background:#fff;border:${borderVal};">
    ${opts.titleFormat !== "none" ? `<div style="height:${titleHeightPct}%;display:flex;align-items:center;justify-content:center;font-weight:bold;font-size:${opts.dayLabelFontSize * 1.6}pt;color:${opts.dayLabelColor};border-bottom:${borderVal};flex-shrink:0;">${title}</div>` : ""}
    <div style="flex:1;display:flex;flex-direction:column;">
      <div style="display:grid;grid-template-columns:repeat(${totalCols},1fr);height:${headerRowPct}%;border-bottom:${borderVal};flex-shrink:0;">${headerCells}</div>
      ${dataRows}
    </div>
  </div>`;
}

function buildPageHTML(
  opts: CalendarOptions,
  pageIndex: number,
  paper: { width: number; height: number },
  cal: { width: number; height: number },
  cols: number,
  rows: number,
  total: number,
  exactFit: boolean,
): string {
  const fontFace = cjkFontFace(opts.language);
  const startMonthIndex = pageIndex * total;

  const tiles: { col: number; row: number; year: number; month: number }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = startMonthIndex + r * cols + c;
      if (idx >= opts.numberOfMonths) break;
      const d = addMonths(
        new Date(opts.firstYear, opts.firstMonth - 1, 1),
        idx,
      );
      tiles.push({
        col: c,
        row: r,
        year: d.getFullYear(),
        month: d.getMonth() + 1,
      });
    }
  }

  const tileLeftX = Array.from(
    { length: cols },
    (_, i) => i * (cal.width + GUTTER_PT),
  );
  const tileTopY = Array.from(
    { length: rows },
    (_, i) => i * (cal.height + GUTTER_PT),
  );

  const tileHTML = tiles
    .map(
      ({ col, row, year, month }) =>
        `<div style="position:absolute;left:${tileLeftX[col]}pt;top:${tileTopY[row]}pt;">
      ${renderMonthHTML(year, month, opts, cal.width, cal.height)}
    </div>`,
    )
    .join("");

  // Cut marks SVG
  const svgLines: string[] = [];
  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c <= cols; c++) {
      const x = c < cols ? tileLeftX[c] : tileLeftX[cols - 1] + cal.width;
      const y = r < rows ? tileTopY[r] : tileTopY[rows - 1] + cal.height;
      const isLeft = c === 0,
        isRight = c === cols,
        isTop = r === 0,
        isBottom = r === rows;
      const outerOnly =
        exactFit &&
        ((isLeft && isTop) ||
          (isLeft && isBottom) ||
          (isRight && isTop) ||
          (isRight && isBottom) ||
          (isLeft && !isRight && !isTop && !isBottom) ||
          (!isLeft && isRight && !isTop && !isBottom) ||
          (!isLeft && !isRight && isTop && !isBottom) ||
          (!isLeft && !isRight && !isTop && isBottom));
      if (outerOnly) continue;
      const drawLeft = !exactFit || !isLeft;
      const drawRight = !exactFit || !isRight;
      const drawTop = !exactFit || !isTop;
      const drawBottom = !exactFit || !isBottom;
      const s = `stroke="${CUT_MARK_COLOR}" stroke-width="${CUT_MARK_THICKNESS_PT}"`;
      if (drawLeft)
        svgLines.push(
          `<line ${s} x1="${x - CUT_MARK_GAP_PT - CUT_MARK_LENGTH_PT}" y1="${y}" x2="${x - CUT_MARK_GAP_PT}" y2="${y}"/>`,
        );
      if (drawRight)
        svgLines.push(
          `<line ${s} x1="${x + CUT_MARK_GAP_PT}" y1="${y}" x2="${x + CUT_MARK_GAP_PT + CUT_MARK_LENGTH_PT}" y2="${y}"/>`,
        );
      if (drawTop)
        svgLines.push(
          `<line ${s} x1="${x}" y1="${y - CUT_MARK_GAP_PT - CUT_MARK_LENGTH_PT}" x2="${x}" y2="${y - CUT_MARK_GAP_PT}"/>`,
        );
      if (drawBottom)
        svgLines.push(
          `<line ${s} x1="${x}" y1="${y + CUT_MARK_GAP_PT}" x2="${x}" y2="${y + CUT_MARK_GAP_PT + CUT_MARK_LENGTH_PT}"/>`,
        );
    }
  }

  const svgHTML = `<svg style="position:absolute;inset:0;overflow:visible;" width="${paper.width}pt" height="${paper.height}pt">${svgLines.join("")}</svg>`;

  return `<!DOCTYPE html><html><head><meta charset="utf-8">
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    body { width:${paper.width}pt; height:${paper.height}pt; overflow:hidden; }
    ${fontFace}
  </style>
  </head><body>
  <div style="position:relative;width:${paper.width}pt;height:${paper.height}pt;background:#fff;">
    ${svgHTML}
    ${tileHTML}
  </div>
  </body></html>`;
}

export async function POST(req: NextRequest) {
  const opts: CalendarOptions = await req.json();

  const paper = getOrientedDimensions(opts.paperSize, "portrait");
  const cal = getOrientedDimensions(
    opts.calendarSize,
    opts.calendarOrientation,
  );
  const { cols, rows, total } = tilesPerPage(
    paper.width,
    paper.height,
    cal.width,
    cal.height,
    GUTTER_PT,
  );
  const exactFit = fillsPageExactly(
    paper.width,
    paper.height,
    cal.width,
    cal.height,
    cols,
    rows,
    GUTTER_PT,
  );
  const totalPages = Math.ceil(opts.numberOfMonths / total);

  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox"],
  });
  const pdfPages: Buffer[] = [];

  try {
    for (let p = 0; p < totalPages; p++) {
      const html = buildPageHTML(
        opts,
        p,
        paper,
        cal,
        cols,
        rows,
        total,
        exactFit,
      );
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: "load" });
      const pdfBuffer = await page.pdf({
        width: `${paper.width}pt`,
        height: `${paper.height}pt`,
        printBackground: true,
        margin: { top: 0, bottom: 0, left: 0, right: 0 },
      });
      pdfPages.push(Buffer.from(pdfBuffer));
      await page.close();
    }
  } finally {
    await browser.close();
  }

  // For multi-page PDFs we concatenate raw PDF buffers. For a single page just return it.
  // Full merging would require pdf-lib; for now return first page or concatenate naively.
  // TODO: install pdf-lib for proper multi-page merge.
  const merged = await PDFDocument.create();
  for (const pageBuffer of pdfPages) {
    const src = await PDFDocument.load(pageBuffer);
    const [copiedPage] = await merged.copyPages(src, [0]);
    merged.addPage(copiedPage);
  }
  const finalPdf = new Uint8Array(await merged.save());

  return new NextResponse(finalPdf, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="calendar.pdf"',
    },
  });
}
