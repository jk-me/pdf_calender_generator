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
- Each month = one page at the selected page size
- Calendar grid fills the page as closely as possible with minimal margin
- "Wk" week number column appears as the leftmost column (before weekday columns), only when Display Week Numbers is on

---

## Form Fields & Options

**Title Format:**

- Options: `Month Year` (e.g. May 2026) | `Year Month` (e.g. 2026 May) | `Month` (e.g. May) | `No title`
- Title applies to each generated month page individually (e.g. each page auto-displays its own month/year per selected format)

**First Month:** (separate fields for month and year)
May | 2026

**Number of Months (pages):**

- 1–40
- Each month is generated as its own page at the selected page size
- Multi-month option: select a paper size to print multiple months on a single sheet (e.g. 2-up, 4-up). Available multi-up layouts depend on selected page size.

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

**Page Size:**
Letter / A Size (8.5" x 11")

- Supported: Letter, Legal, Tabloid, C, D, E, A0–A7, B0–B7

**Page Orientation:**
Portrait

**Language (for generated PDF content):**
English | Traditional Chinese | Simplified Chinese

---

## Live Preview

- Calendar renders live in the browser as the user changes options
- No state persistence — form resets on page reload

---

## Actions

Download PDF Calendar
