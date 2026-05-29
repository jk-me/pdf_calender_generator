'use client';

import React, { useState, useMemo } from 'react';
import type { CalendarOptions } from '@/lib/types';
import { DEFAULT_OPTIONS, FONT_OPTIONS, LANGUAGE_OPTIONS } from '@/lib/types';
import { PAGE_SIZE_KEYS, getOrientedDimensions, tilesPerPage } from '@/lib/pageSizes';
import CalendarPage from '@/components/CalendarPage';

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];

const PREVIEW_SCALE = 0.45;

export default function Home() {
  const [opts, setOpts] = useState<CalendarOptions>(DEFAULT_OPTIONS);
  const [downloading, setDownloading] = useState(false);

  function set<K extends keyof CalendarOptions>(key: K, value: CalendarOptions[K]) {
    setOpts(prev => ({ ...prev, [key]: value }));
  }

  const paper = useMemo(() => getOrientedDimensions(opts.paperSize, 'portrait'), [opts.paperSize]);
  const cal = useMemo(() => getOrientedDimensions(opts.calendarSize, opts.calendarOrientation), [opts.calendarSize, opts.calendarOrientation]);
  const tiling = useMemo(() => tilesPerPage(paper.width, paper.height, cal.width, cal.height, 2.835), [paper, cal]);
  const totalPages = Math.ceil(opts.numberOfMonths / tiling.total);

  async function handleDownload() {
    setDownloading(true);
    try {
      const res = await fetch('/api/generate-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(opts),
      });
      if (!res.ok) throw new Error('PDF generation failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'calendar.pdf';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert('Error generating PDF. Please try again.');
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      <aside className="w-72 bg-white shadow-md overflow-y-auto flex-shrink-0 flex flex-col">
        <div className="p-4 border-b bg-gray-50">
          <h1 className="text-base font-bold text-gray-800">PDF Calendar Generator</h1>
        </div>
        <div className="p-4 flex flex-col gap-4 flex-1">

          <Section title="Title">
            <Select label="Format" value={opts.titleFormat} onChange={v => set('titleFormat', v as CalendarOptions['titleFormat'])}>
              <option value="month-year">Month Year (May 2026)</option>
              <option value="year-month">Year Month (2026 May)</option>
              <option value="month">Month only</option>
              <option value="none">No title</option>
            </Select>
          </Section>

          <Section title="Date Range">
            <label className="text-xs text-gray-600 font-medium">First Month</label>
            <div className="flex gap-2">
              <select className="flex-1 border rounded px-2 py-1 text-sm" value={opts.firstMonth} onChange={e => set('firstMonth', Number(e.target.value))}>
                {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
              </select>
              <input type="number" min={1900} max={2100} className="w-20 border rounded px-2 py-1 text-sm" value={opts.firstYear} onChange={e => set('firstYear', Number(e.target.value))} />
            </div>
            <NumberInput label="Number of Months (1-40)" value={opts.numberOfMonths} min={1} max={40} onChange={v => set('numberOfMonths', v)} />
            <p className="text-xs text-gray-400">{tiling.cols}x{tiling.rows} months/page - {totalPages} page{totalPages !== 1 ? 's' : ''}</p>
          </Section>

          <Section title="Layout">
            <Select label="First Day of Week" value={opts.firstDayOfWeek} onChange={v => set('firstDayOfWeek', Number(v))}>
              {['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].map((d, i) => <option key={i} value={i}>{d}</option>)}
            </Select>
            <Select label="Weekday Label Format" value={opts.weekdayFormat} onChange={v => set('weekdayFormat', v as CalendarOptions['weekdayFormat'])}>
              <option value="full">Full (Monday)</option>
              <option value="3char">3-char (Mon)</option>
              <option value="2char">2-char (Mo)</option>
              <option value="1char">1-char (M)</option>
            </Select>
            <Toggle label="Display Week Numbers (ISO-8601)" value={opts.displayWeekNumbers} onChange={v => set('displayWeekNumbers', v)} />
            <Toggle label="Display Day of Year (1-365)" value={opts.displayDayOfYear} onChange={v => set('displayDayOfYear', v)} />
          </Section>

          <Section title="Day Labels">
            <Select label="Align" value={opts.dayLabelAlign} onChange={v => set('dayLabelAlign', v as CalendarOptions['dayLabelAlign'])}>
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </Select>
            <ColorInput label="Color" value={opts.dayLabelColor} onChange={v => set('dayLabelColor', v)} />
            <NumberInput label="Font Size (pt)" value={opts.dayLabelFontSize} min={4} max={24} onChange={v => set('dayLabelFontSize', v)} />
            <Select label="Font" value={opts.font} onChange={v => set('font', v)}>
              {FONT_OPTIONS.map(f => <option key={f} value={f}>{f}</option>)}
            </Select>
          </Section>

          <Section title="Shading">
            <ColorInput label="Shading Color (days not in month)" value={opts.shadingColor} onChange={v => set('shadingColor', v)} />
          </Section>

          <Section title="Cross-month Labels">
            <Select label="Format" value={opts.crossMonthFormat} onChange={v => set('crossMonthFormat', v as CalendarOptions['crossMonthFormat'])}>
              <option value="day-only">Day number only (30)</option>
              <option value="mm-dd">MM/DD (01/30)</option>
            </Select>
          </Section>

          <Section title="Borders">
            <Toggle label="Show Borders" value={opts.showBorders} onChange={v => set('showBorders', v)} />
            {opts.showBorders && (
              <NumberInput label="Border Width (pt)" value={opts.borderLineWidth} min={0.1} max={5} step={0.1} onChange={v => set('borderLineWidth', v)} />
            )}
          </Section>

          <Section title="Sizes">
            <Select label="Calendar Size" value={opts.calendarSize} onChange={v => set('calendarSize', v)}>
              {PAGE_SIZE_KEYS.map(k => <option key={k} value={k}>{k}</option>)}
            </Select>
            <Select label="Calendar Orientation" value={opts.calendarOrientation} onChange={v => set('calendarOrientation', v as CalendarOptions['calendarOrientation'])}>
              <option value="portrait">Portrait</option>
              <option value="landscape">Landscape</option>
            </Select>
            <Select label="Paper Size" value={opts.paperSize} onChange={v => set('paperSize', v)}>
              {PAGE_SIZE_KEYS.map(k => <option key={k} value={k}>{k}</option>)}
            </Select>
          </Section>

          <Section title="Language">
            <Select label="PDF Language" value={opts.language} onChange={v => set('language', v as CalendarOptions['language'])}>
              {LANGUAGE_OPTIONS.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
            </Select>
          </Section>

        </div>
        <div className="p-4 border-t bg-gray-50">
          <button onClick={handleDownload} disabled={downloading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold py-2 px-4 rounded text-sm transition-colors">
            {downloading ? 'Generating PDF...' : 'Download PDF Calendar'}
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto p-6 flex flex-col items-center gap-6 bg-gray-200">
        <p className="text-xs text-gray-500 self-start">
          Live preview - {totalPages} page{totalPages !== 1 ? 's' : ''} - {tiling.total} month{tiling.total !== 1 ? 's' : ''}/page ({tiling.cols}x{tiling.rows})
        </p>
        {Array.from({ length: totalPages }, (_, i) => (
          <div key={i} className="shadow-lg">
            <CalendarPage options={opts} pageIndex={i} scale={PREVIEW_SCALE} />
          </div>
        ))}
      </main>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{title}</h2>
      {children}
    </div>
  );
}

function Select({ label, value, onChange, children }: {
  label: string; value: string | number; onChange: (v: string) => void; children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <label className="text-xs text-gray-600">{label}</label>
      <select className="border rounded px-2 py-1 text-sm bg-white" value={value} onChange={e => onChange(e.target.value)}>
        {children}
      </select>
    </div>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-700">
      <input type="checkbox" checked={value} onChange={e => onChange(e.target.checked)} className="w-4 h-4 accent-blue-600" />
      {label}
    </label>
  );
}

function NumberInput({ label, value, min, max, step = 1, onChange }: {
  label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <label className="text-xs text-gray-600">{label}</label>
      <input type="number" min={min} max={max} step={step} className="border rounded px-2 py-1 text-sm" value={value} onChange={e => onChange(Number(e.target.value))} />
    </div>
  );
}

function ColorInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-col gap-0.5">
      <label className="text-xs text-gray-600">{label}</label>
      <div className="flex gap-2 items-center">
        <input type="color" value={value} onChange={e => onChange(e.target.value)} className="w-8 h-8 border rounded cursor-pointer p-0.5" />
        <span className="text-xs text-gray-500 font-mono">{value.toUpperCase()}</span>
      </div>
    </div>
  );
}
