'use client';

import React from 'react';
import type { CalendarOptions } from '@/lib/types';
import {
  buildMonthGrid,
  getWeekdayLabel,
  formatTitle,
  formatDayLabel,
  effectiveFontFamily,
  cjkFontFace,
} from '@/lib/calendarUtils';

interface Props {
  year: number;
  month: number; // 1–12
  options: CalendarOptions;
  /** Width of this tile in px (for live preview scaling) */
  widthPx: number;
  /** Height of this tile in px */
  heightPx: number;
}

export default function CalendarMonth({ year, month, options, widthPx, heightPx }: Props) {
  const grid = buildMonthGrid(year, month, options.firstDayOfWeek);
  const lang = options.language;
  const title = formatTitle(year, month, options.titleFormat, lang);

  // Column count: 7 days + optional Wk column
  const extraCols = options.displayWeekNumbers ? 1 : 0;
  const totalCols = 7 + extraCols;

  // Ordered days of week starting from firstDayOfWeek
  const orderedDow = Array.from({ length: 7 }, (_, i) => (options.firstDayOfWeek + i) % 7);

  const fontFamily = effectiveFontFamily(options.font, lang);
  const fontFace = cjkFontFace(lang);

  // Fraction of tile height for title row (only if title shown)
  const titleHeightPct = options.titleFormat !== 'none' ? 8 : 0;
  const gridHeightPct = 100 - titleHeightPct;
  const headerRowPct = 14; // % of grid area for weekday headers
  const dataRowPct = (100 - headerRowPct) / grid.rows.length;

  const borderStyle = options.showBorders
    ? `${options.borderLineWidth}pt solid #888`
    : 'none';

  return (
    <div
      style={{
        width: widthPx,
        height: heightPx,
        fontFamily,
        boxSizing: 'border-box',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#fff',
        border: options.showBorders ? `${options.borderLineWidth}pt solid #888` : '1px solid #ddd',
      }}
    >
      {fontFace && (
        <style dangerouslySetInnerHTML={{ __html: fontFace }} />
      )}

      {/* Title */}
      {options.titleFormat !== 'none' && (
        <div
          style={{
            height: `${titleHeightPct}%`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            fontSize: `${options.dayLabelFontSize * 1.6}pt`,
            color: options.dayLabelColor,
            borderBottom: borderStyle,
            flexShrink: 0,
          }}
        >
          {title}
        </div>
      )}

      {/* Grid */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Header row */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${totalCols}, 1fr)`,
            height: `${headerRowPct}%`,
            borderBottom: borderStyle,
            flexShrink: 0,
          }}
        >
          {options.displayWeekNumbers && (
            <HeaderCell label="Wk" borderStyle={borderStyle} color={options.dayLabelColor} fontSize={options.dayLabelFontSize} />
          )}
          {orderedDow.map((dow) => (
            <HeaderCell
              key={dow}
              label={getWeekdayLabel(dow, options.weekdayFormat, lang)}
              borderStyle={borderStyle}
              color={options.dayLabelColor}
              fontSize={options.dayLabelFontSize}
            />
          ))}
        </div>

        {/* Data rows */}
        {grid.rows.map((row, ri) => (
          <div
            key={ri}
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${totalCols}, 1fr)`,
              flex: 1,
              borderBottom: ri < grid.rows.length - 1 ? borderStyle : 'none',
            }}
          >
            {options.displayWeekNumbers && (
              <DayCell
                label={String(row.weekNumber)}
                isCurrentMonth={true}
                shadingColor="transparent"
                align="center"
                color="#888"
                fontSize={options.dayLabelFontSize}
                borderStyle={borderStyle}
                subLabel=""
              />
            )}
            {orderedDow.map((dow, di) => {
              const cell = row.days.find(d => d.date.getDay() === dow)!;
              const dayLabel = formatDayLabel(cell, options.crossMonthFormat);
              const dayOfYearLabel = options.displayDayOfYear && cell.isCurrentMonth
                ? String(cell.dayOfYear)
                : '';
              return (
                <DayCell
                  key={dow}
                  label={dayLabel}
                  isCurrentMonth={cell.isCurrentMonth}
                  shadingColor={!cell.isCurrentMonth ? options.shadingColor : 'transparent'}
                  align={options.dayLabelAlign}
                  color={options.dayLabelColor}
                  fontSize={options.dayLabelFontSize}
                  borderStyle={di < 6 ? borderStyle : 'none'}
                  subLabel={dayOfYearLabel}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function HeaderCell({
  label, borderStyle, color, fontSize,
}: {
  label: string;
  borderStyle: string;
  color: string;
  fontSize: number;
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: `${fontSize}pt`,
        fontWeight: 'bold',
        color,
        borderRight: borderStyle,
        overflow: 'hidden',
        padding: '1px 2px',
      }}
    >
      {label}
    </div>
  );
}

function DayCell({
  label, isCurrentMonth, shadingColor, align, color, fontSize, borderStyle, subLabel,
}: {
  label: string;
  isCurrentMonth: boolean;
  shadingColor: string;
  align: 'left' | 'center' | 'right';
  color: string;
  fontSize: number;
  borderStyle: string;
  subLabel: string;
}) {
  return (
    <div
      style={{
        backgroundColor: shadingColor,
        borderRight: borderStyle,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-start',
        alignItems: align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center',
        padding: '2px 3px',
        overflow: 'hidden',
        opacity: isCurrentMonth ? 1 : 0.5,
      }}
    >
      <span style={{ fontSize: `${fontSize}pt`, color, lineHeight: 1.2 }}>{label}</span>
      {subLabel && (
        <span style={{ fontSize: `${fontSize * 0.75}pt`, color: '#999', lineHeight: 1 }}>
          {subLabel}
        </span>
      )}
    </div>
  );
}
