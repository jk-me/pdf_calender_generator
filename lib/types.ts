export type TitleFormat = "month-year" | "year-month" | "month" | "none";
export type WeekdayFormat = "full" | "3char" | "2char" | "1char";
export type CrossMonthFormat = "mm-dd" | "day-only";
export type Language = "en" | "zh-TW" | "zh-CN";
export type CalendarOrientation = "portrait" | "landscape";

export interface CalendarOptions {
  // Title
  titleFormat: TitleFormat;

  // Date range
  firstMonth: number; // 1–12
  firstYear: number;
  numberOfMonths: number; // 1–40

  // Layout
  firstDayOfWeek: number; // 0 = Sunday, 1 = Monday … 6 = Saturday
  weekdayFormat: WeekdayFormat;

  // Shading
  shadingColor: string; // hex e.g. '#EEEEEE'

  // Week numbers
  displayWeekNumbers: boolean;

  // Day of year
  displayDayOfYear: boolean;

  // Font
  font: string; // 'Arial' | 'Times New Roman' | 'Courier New' | 'Georgia' | 'Verdana'

  // Day labels
  dayLabelAlign: "left" | "center" | "right";
  dayLabelColor: string; // hex
  dayLabelFontSize: number; // pt

  // Cross-month labels
  crossMonthFormat: CrossMonthFormat;

  // Borders
  showBorders: boolean;
  borderLineWidth: number; // pt

  // Sizes
  calendarSize: string; // key into PAGE_SIZES
  calendarOrientation: CalendarOrientation;
  paperSize: string; // key into PAGE_SIZES

  // Language
  language: Language;
}

export const DEFAULT_OPTIONS: CalendarOptions = {
  titleFormat: "month-year",
  firstMonth: new Date().getMonth() + 1,
  firstYear: new Date().getFullYear(),
  numberOfMonths: 1,
  firstDayOfWeek: 0,
  weekdayFormat: "3char",
  shadingColor: "#EEEEEE",
  displayWeekNumbers: false,
  displayDayOfYear: false,
  font: "Arial",
  dayLabelAlign: "left",
  dayLabelColor: "#000000",
  dayLabelFontSize: 7,
  crossMonthFormat: "day-only",
  showBorders: true,
  borderLineWidth: 0.5,
  calendarSize: "A5",
  calendarOrientation: "portrait",
  paperSize: "A4",
  language: "en",
};

export const FONT_OPTIONS = [
  "Arial",
  "Times New Roman",
  "Courier New",
  "Georgia",
  "Verdana",
];

export const LANGUAGE_OPTIONS: { value: Language; label: string }[] = [
  { value: "en", label: "English" },
  { value: "zh-TW", label: "Traditional Chinese" },
  { value: "zh-CN", label: "Simplified Chinese" },
];
