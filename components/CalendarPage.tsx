'use client';

import React from 'react';
import type { CalendarOptions } from '@/lib/types';
import { getOrientedDimensions, tilesPerPage, fillsPageExactly } from '@/lib/pageSizes';
import { addMonths } from 'date-fns';
import CalendarMonth from './CalendarMonth';

// Fixed gutter between tiles in pt
const GUTTER_PT = 2.835; // ~1mm

// Cut mark dimensions in pt
const CUT_MARK_LENGTH_PT = 8.504; // ~3mm
const CUT_MARK_THICKNESS_PT = 1;
const CUT_MARK_COLOR = '#CCCCCC';
// Gap between tile edge and start of cut mark line (pt)
const CUT_MARK_GAP_PT = 2;

interface Props {
  options: CalendarOptions;
  /** Page index (0-based) */
  pageIndex: number;
  /** Scale factor for preview (pt → px). 1 for PDF. */
  scale: number;
}

export default function CalendarPage({ options, pageIndex, scale }: Props) {
  const paper = getOrientedDimensions(options.paperSize, 'portrait'); // paper always portrait for now
  const cal = getOrientedDimensions(options.calendarSize, options.calendarOrientation);

  const { cols, rows, total } = tilesPerPage(paper.width, paper.height, cal.width, cal.height, GUTTER_PT);
  const exactFit = fillsPageExactly(paper.width, paper.height, cal.width, cal.height, cols, rows, GUTTER_PT);

  const startMonthIndex = pageIndex * total;

  const pageWidthPx = paper.width * scale;
  const pageHeightPx = paper.height * scale;
  const calWidthPx = cal.width * scale;
  const calHeightPx = cal.height * scale;
  const gutterPx = GUTTER_PT * scale;
  const cutMarkLenPx = CUT_MARK_LENGTH_PT * scale;
  const cutMarkGapPx = CUT_MARK_GAP_PT * scale;
  const cutMarkThicknessPx = CUT_MARK_THICKNESS_PT * scale;

  // Build tiles for this page
  const tiles: { col: number; row: number; year: number; month: number }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const monthOffset = startMonthIndex + r * cols + c;
      if (monthOffset >= options.numberOfMonths) break;
      const d = addMonths(new Date(options.firstYear, options.firstMonth - 1, 1), monthOffset);
      tiles.push({ col: c, row: r, year: d.getFullYear(), month: d.getMonth() + 1 });
    }
  }

  // Cut mark SVG: draw marks at each interior grid intersection, plus outer corners if not exact fit
  const cutMarkLines: React.ReactNode[] = [];
  // Grid intersection points (corners of tiles)
  // x positions: left edge of each col, right edge of last col
  const xPositions = Array.from({ length: cols + 1 }, (_, i) =>
    i * (calWidthPx + gutterPx) - (i > 0 ? gutterPx / 2 : 0)
  );
  // More precisely: tile left edges plus the right edge of the last tile
  const tileLeftX = Array.from({ length: cols }, (_, i) => i * (calWidthPx + gutterPx));
  const tileTopY  = Array.from({ length: rows }, (_, i) => i * (calHeightPx + gutterPx));

  // Corner coordinates where cut marks should appear: all 4 corners of every tile
  // Then suppress outer edges if exactFit
  const corners: { x: number; y: number; isLeft: boolean; isRight: boolean; isTop: boolean; isBottom: boolean }[] = [];
  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c <= cols; c++) {
      const x = c < cols ? tileLeftX[c] : tileLeftX[cols - 1] + calWidthPx;
      const y = r < rows ? tileTopY[r]  : tileTopY[rows - 1]  + calHeightPx;
      corners.push({
        x, y,
        isLeft:   c === 0,
        isRight:  c === cols,
        isTop:    r === 0,
        isBottom: r === rows,
      });
    }
  }

  corners.forEach(({ x, y, isLeft, isRight, isTop, isBottom }) => {
    const outerEdge = (isLeft || isRight || isTop || isBottom);
    if (exactFit && outerEdge) {
      // Suppress marks that are purely on an outer edge only (no interior direction)
      const isOuterOnly =
        (isLeft  && !isRight && isTop    && !isBottom) ||
        (isLeft  && !isRight && !isTop   && isBottom)  ||
        (!isLeft && isRight  && isTop    && !isBottom) ||
        (!isLeft && isRight  && !isTop   && isBottom)  ||
        (isLeft  && !isRight && !isTop   && !isBottom) ||
        (!isLeft && isRight  && !isTop   && !isBottom) ||
        (!isLeft && !isRight && isTop    && !isBottom) ||
        (!isLeft && !isRight && !isTop   && isBottom);
      if (isOuterOnly) return;
    }

    const key = `${x}-${y}`;
    // Horizontal arms
    if (!isLeft || !exactFit) {
      // Left arm (going left from x)
      cutMarkLines.push(
        <line key={`${key}-hl`}
          x1={x - cutMarkGapPx - cutMarkLenPx} y1={y}
          x2={x - cutMarkGapPx}                y2={y}
          stroke={CUT_MARK_COLOR} strokeWidth={cutMarkThicknessPx}
        />
      );
    }
    if (!isRight || !exactFit) {
      cutMarkLines.push(
        <line key={`${key}-hr`}
          x1={x + cutMarkGapPx}                y1={y}
          x2={x + cutMarkGapPx + cutMarkLenPx} y2={y}
          stroke={CUT_MARK_COLOR} strokeWidth={cutMarkThicknessPx}
        />
      );
    }
    if (!isTop || !exactFit) {
      cutMarkLines.push(
        <line key={`${key}-vt`}
          x1={x} y1={y - cutMarkGapPx - cutMarkLenPx}
          x2={x} y2={y - cutMarkGapPx}
          stroke={CUT_MARK_COLOR} strokeWidth={cutMarkThicknessPx}
        />
      );
    }
    if (!isBottom || !exactFit) {
      cutMarkLines.push(
        <line key={`${key}-vb`}
          x1={x} y1={y + cutMarkGapPx}
          x2={x} y2={y + cutMarkGapPx + cutMarkLenPx}
          stroke={CUT_MARK_COLOR} strokeWidth={cutMarkThicknessPx}
        />
      );
    }
  });

  return (
    <div
      style={{
        position: 'relative',
        width: pageWidthPx,
        height: pageHeightPx,
        backgroundColor: '#fff',
        flexShrink: 0,
      }}
    >
      {/* Cut marks */}
      <svg
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}
        width={pageWidthPx}
        height={pageHeightPx}
      >
        {cutMarkLines}
      </svg>

      {/* Tiles */}
      {tiles.map(({ col, row, year, month }) => (
        <div
          key={`${year}-${month}`}
          style={{
            position: 'absolute',
            left: tileLeftX[col] * scale,
            top:  tileTopY[row]  * scale,
          }}
        >
          <CalendarMonth
            year={year}
            month={month}
            options={options}
            widthPx={calWidthPx}
            heightPx={calHeightPx}
          />
        </div>
      ))}
    </div>
  );
}
