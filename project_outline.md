# Free Printable PDF Calendar

## Tech Stack

- **Framework:** Next.js (App Router)
- **PDF generation:** Server-side via Puppeteer (Next.js API route)
  - Live preview renders calendar as HTML/CSS in the browser (client component)
  - On "Download PDF", the same HTML/CSS is sent to a `/api/generate-pdf` route
  - Puppeteer renders it at exact page dimensions and returns the PDF file
  - Chinese fonts (Noto Sans SC, Noto Sans TC) are hosted server-side — no large client downloads
- **PDF units:** pt (points) throughout
- **Scope:** Desktop-only web UI, English-only UI. Generated PDFs support English, Traditional Chinese, Simplified Chinese.
- **No existing code** — greenfield build

---

## Calendar Layout

- Standard monthly grid: 7 columns (weekdays) × up to 6 rows
- Each month tile is exactly the selected Calendar Size — grid cell dimensions are fixed and consistent across all months
- Calendar grid fills the tile as closely as possible with minimal margin
- "Wk" week number column appears as the leftmost column (before weekday columns), only when Display Week Numbers is on

### Cut Marks

- Printed at the corners of each calendar tile boundary on the page
- Fixed light grey color (`#CCCCCC`), not user-configurable
- Short tick lines (~3mm), outside the tile area so they don't overlap calendar content. 1mm thickness
- **Outside edge suppression:** if the tiled months fill the page exactly (e.g. 4× A6 on A4), cut marks on the outer page edges are omitted — only interior tile boundary marks are drawn. If there is any unused space around the tiled area, all cut marks including outer edges are shown.

### Gutter Between Tiles

- Fixed small gutter between tiled months on a page (e.g. 1mm)
- Small enough to be invisible if cut in a single pass between tiles
- Not user-configurable

---

## Form Fields & Options

**Title Format:**

- Options: `Month Year` (e.g. May 2026) | `Year Month` (e.g. 2026 May) | `Month` (e.g. May) | `No title`
- Title applies to each generated month page individually (e.g. each page auto-displays its own month/year per selected format)

**First Month:** (separate fields for month and year)
May | 2026

**Number of Months:**

- 1–40
- The number of calendar months to generate
- Months are tiled onto pages automatically at the maximum that fit per page (based on Calendar Size, Calendar Month Orientation, and Page Size)
- Total pages = `ceil(number of months / months per page)`

**First Day of the Week:**
Sunday

**Weekday Label Format:**

- Options: Full (e.g. Monday) | 3-char (e.g. Mon) | 2-char (e.g. Mo) | 1-char (e.g. M)

**Shading:**
Shade days not in month

**Shading Color:**
Color picker (any color) — default #EEEEEE

**Display Week Numbers (ISO-8601):**
Yes / No

- When Yes: a `Wk` column header appears on the left, with week numbers in that column for each row

**Display Day of the Year (1–365):**
Yes / No

**Font:**

- Options: Arial | Times New Roman | Courier New | Georgia | Verdana
- Note: for Chinese language output, a CJK-compatible font (Noto Sans SC / Noto Sans TC) is used automatically regardless of this selection

**Day Label Align:**
Left

**Day Label Color:**
Color picker (any color) — default #000000

**Day Label Font Size (pt):**
7

**Cross-month Day Labels (days that belong to adjacent months within the grid):**

- Option A: Show as `MM/DD` (e.g. `01/30` for Jan 30 appearing in the Feb grid)
- Option B: No month label — show day number only (e.g. `30`)

**Show Borders:**
Yes / No

**Border Line Width (pt):**
0.5

**Calendar Size:**
A5

- The dimensions of a single calendar month block
- Same size options as Page Size: Letter, Legal, Tabloid, C, D, E, A0–A7, B0–B7

**Calendar Orientation:**
Portrait | Landscape

- Controls the orientation of each individual calendar month block

**Paper Size:**
Letter / A Size (8.5" x 11")

- Supported: Letter, Legal, Tabloid, C, D, E, A0–A7, B0–B7
- Months per page is calculated automatically as the maximum that fit: `floor(page_width / cal_width) × floor(page_height / cal_height)`, using the selected Calendar Size and Calendar Orientation
- If Calendar Size ≥ Page Size, one month per page

**Language (for generated PDF content):**
English | Traditional Chinese | Simplified Chinese

---

## Live Preview

- Calendar renders live in the browser as the user changes options
- No state persistence — form resets on page reload

---

## Actions

Download PDF Calendar
