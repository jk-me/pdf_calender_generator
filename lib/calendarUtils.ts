import {
  getDay,
  getDaysInMonth,
  getISOWeek,
  getDayOfYear,
  startOfMonth,
  addDays,
  addMonths,
} from "date-fns";
import type { CalendarOptions, Language, WeekdayFormat } from "./types";

export interface DayCell {
  date: Date;
  dayNumber: number;
  monthNumber: number; // actual month 1–12
  year: number;
  isCurrentMonth: boolean;
  weekNumber: number; // ISO-8601
  dayOfYear: number;
}

export interface WeekRow {
  weekNumber: number;
  days: DayCell[];
}

export interface MonthGrid {
  year: number;
  month: number; // 1–12
  rows: WeekRow[];
}

/** Build the 7-column grid for a given month, padding with prev/next month days */
export function buildMonthGrid(
  year: number,
  month: number,
  firstDayOfWeek: number,
): MonthGrid {
  const firstOfMonth = startOfMonth(new Date(year, month - 1, 1));
  const startDow = getDay(firstOfMonth); // 0=Sun

  // How many days to prepend from previous month
  let offset = (startDow - firstDayOfWeek + 7) % 7;
  let cursor = addDays(firstOfMonth, -offset);

  const rows: WeekRow[] = [];
  // Always generate enough rows to cover the month (max 6)
  for (let r = 0; r < 6; r++) {
    const days: DayCell[] = [];
    for (let d = 0; d < 7; d++) {
      days.push({
        date: cursor,
        dayNumber: cursor.getDate(),
        monthNumber: cursor.getMonth() + 1,
        year: cursor.getFullYear(),
        isCurrentMonth:
          cursor.getMonth() + 1 === month && cursor.getFullYear() === year,
        weekNumber: getISOWeek(cursor),
        dayOfYear: getDayOfYear(cursor),
      });
      cursor = addDays(cursor, 1);
    }
    rows.push({ weekNumber: days[0].weekNumber, days });
    // Stop after 5 rows if the 6th row would be entirely outside the month
    if (r === 4 && !rows[r].days.some((d) => d.isCurrentMonth)) break;
    if (r === 4) {
      const nextRowHasCurrentMonth = Array.from({ length: 7 }, (_, i) =>
        addDays(cursor, i),
      ).some((d) => d.getMonth() + 1 === month && d.getFullYear() === year);
      if (!nextRowHasCurrentMonth) break;
    }
  }

  return { year, month, rows };
}

/** Get all month grids for the calendar */
export function buildAllMonthGrids(opts: CalendarOptions): MonthGrid[] {
  const grids: MonthGrid[] = [];
  for (let i = 0; i < opts.numberOfMonths; i++) {
    const d = addMonths(new Date(opts.firstYear, opts.firstMonth - 1, 1), i);
    grids.push(
      buildMonthGrid(d.getFullYear(), d.getMonth() + 1, opts.firstDayOfWeek),
    );
  }
  return grids;
}

// ─── Localisation ────────────────────────────────────────────────────────────

const WEEKDAY_FULL: Record<Language, string[]> = {
  en: [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ],
  "zh-TW": [
    "星期日",
    "星期一",
    "星期二",
    "星期三",
    "星期四",
    "星期五",
    "星期六",
  ],
  "zh-CN": [
    "星期日",
    "星期一",
    "星期二",
    "星期三",
    "星期四",
    "星期五",
    "星期六",
  ],
};
const WEEKDAY_3: Record<Language, string[]> = {
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  "zh-TW": ["日", "一", "二", "三", "四", "五", "六"],
  "zh-CN": ["日", "一", "二", "三", "四", "五", "六"],
};
const WEEKDAY_2: Record<Language, string[]> = {
  en: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
  "zh-TW": ["日", "一", "二", "三", "四", "五", "六"],
  "zh-CN": ["日", "一", "二", "三", "四", "五", "六"],
};
const WEEKDAY_1: Record<Language, string[]> = {
  en: ["S", "M", "T", "W", "T", "F", "S"],
  "zh-TW": ["日", "一", "二", "三", "四", "五", "六"],
  "zh-CN": ["日", "一", "二", "三", "四", "五", "六"],
};

export function getWeekdayLabel(
  dow: number,
  format: WeekdayFormat,
  lang: Language,
): string {
  switch (format) {
    case "full":
      return WEEKDAY_FULL[lang][dow];
    case "3char":
      return WEEKDAY_3[lang][dow];
    case "2char":
      return WEEKDAY_2[lang][dow];
    case "1char":
      return WEEKDAY_1[lang][dow];
  }
}

const MONTH_NAMES: Record<Language, string[]> = {
  en: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
  "zh-TW": [
    "一月",
    "二月",
    "三月",
    "四月",
    "五月",
    "六月",
    "七月",
    "八月",
    "九月",
    "十月",
    "十一月",
    "十二月",
  ],
  "zh-CN": [
    "一月",
    "二月",
    "三月",
    "四月",
    "五月",
    "六月",
    "七月",
    "八月",
    "九月",
    "十月",
    "十一月",
    "十二月",
  ],
};

export function formatTitle(
  year: number,
  month: number,
  format: string,
  lang: Language,
): string {
  const monthName = MONTH_NAMES[lang][month - 1];
  switch (format) {
    case "month-year":
      return lang === "en" ? `${monthName} ${year}` : `${year}年${monthName}`;
    case "year-month":
      return lang === "en" ? `${year} ${monthName}` : `${year}年${monthName}`;
    case "month":
      return monthName;
    case "none":
      return "";
    default:
      return "";
  }
}

/** Format cross-month day label */
export function formatDayLabel(
  cell: DayCell,
  format: "mm-dd" | "day-only",
): string {
  if (cell.isCurrentMonth || format === "day-only") {
    return String(cell.dayNumber).padStart(2, "0");
  }
  // mm-dd
  return `${String(cell.monthNumber).padStart(2, "0")}/${String(cell.dayNumber).padStart(2, "0")}`;
}

/** CSS font stack for the selected font */
export function fontStack(font: string): string {
  const stacks: Record<string, string> = {
    Arial: '"Arial", "Helvetica Neue", Helvetica, sans-serif',
    "Times New Roman": '"Times New Roman", Times, serif',
    "Courier New": '"Courier New", Courier, monospace',
    Georgia: 'Georgia, "Times New Roman", Times, serif',
    Verdana: "Verdana, Geneva, Tahoma, sans-serif",
  };
  return stacks[font] ?? '"Arial", sans-serif';
}

/** For Chinese: override with Noto CJK font, served as web font from /fonts/ */
export function cjkFontFace(lang: Language): string {
  if (lang === "zh-TW") {
    return `@font-face {
  font-family: 'NotoSansCJK';
  src: url('/fonts/NotoSansTC-Regular.woff2') format('woff2');
  font-weight: normal;
}`;
  }
  if (lang === "zh-CN") {
    return `@font-face {
  font-family: 'NotoSansCJK';
  src: url('/fonts/NotoSansSC-Regular.woff2') format('woff2');
  font-weight: normal;
}`;
  }
  return "";
}

export function effectiveFontFamily(font: string, lang: Language): string {
  if (lang !== "en") return '"NotoSansCJK", sans-serif';
  return fontStack(font);
}
