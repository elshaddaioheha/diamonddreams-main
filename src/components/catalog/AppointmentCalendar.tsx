"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { shopInput, shopPanel } from "./ShopLayout";

const months = Array.from({ length: 12 }, (_, month) => new Intl.DateTimeFormat("en-GB", {
  month: "long", timeZone: "UTC",
}).format(new Date(Date.UTC(2026, month, 1))));
const dayLabel = new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeZone: "UTC" });

export default function AppointmentCalendar({ min }: { min: string }) {
  const minYear = Number(min.slice(0, 4));
  const minMonth = Number(min.slice(5, 7)) - 1;
  const [date, setDate] = useState("");
  const [month, setMonth] = useState({ year: minYear, index: minMonth });
  const [open, setOpen] = useState(false);
  const first = new Date(Date.UTC(month.year, month.index, 1));
  const days = new Date(Date.UTC(month.year, month.index + 1, 0)).getUTCDate();

  function move(offset: number) {
    const next = new Date(Date.UTC(month.year, month.index + offset, 1));
    if (next.getTime() < Date.UTC(minYear, minMonth, 1)) return;
    setMonth({ year: next.getUTCFullYear(), index: next.getUTCMonth() });
  }

  function select(value: string) {
    setDate(value);
    if (value >= min && value.length === 10) {
      setMonth({ year: Number(value.slice(0, 4)), index: Number(value.slice(5, 7)) - 1 });
    }
  }

  return <div className="sm:col-span-2">
    <label className="block text-sm font-semibold">Preferred date
      <input type="date" name="date" className={shopInput} min={min} value={date} onChange={(event) => select(event.target.value)} required />
    </label>
    <button type="button" aria-expanded={open} aria-controls="appointment-calendar" className="mt-2 text-sm font-semibold text-[#715516] underline underline-offset-4" onClick={() => setOpen(!open)}>
      {open ? "Hide calendar" : "Open calendar"}
    </button>
    {open && <div id="appointment-calendar" className={shopPanel + " mt-2 max-w-sm"}>
      <p className="mb-3 text-sm font-semibold">Choose a preferred date</p>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <button type="button" className="grid size-9 place-items-center rounded-lg border border-gold/40 disabled:opacity-40" onClick={() => move(-1)}
          disabled={month.year === minYear && month.index <= minMonth} aria-label="Previous month"><ChevronLeft size={18} /></button>
        <select aria-label="Month" value={month.index} className="rounded-lg border border-gold/40 bg-white px-2 py-1.5 text-sm"
          onChange={(event) => setMonth({ ...month, index: Number(event.target.value) })}>
          {months.map((label, index) => <option key={label} value={index} disabled={month.year === minYear && index < minMonth}>{label}</option>)}
        </select>
        <select aria-label="Year" value={month.year} className="rounded-lg border border-gold/40 bg-white px-2 py-1.5 text-sm"
          onChange={(event) => {
            const year = Number(event.target.value);
            setMonth({ year, index: year === minYear ? Math.max(month.index, minMonth) : month.index });
          }}>
          {Array.from({ length: Math.max(11, month.year - minYear + 3) }, (_, index) =>
            <option key={minYear + index} value={minYear + index}>{minYear + index}</option>)}
        </select>
        <button type="button" className="grid size-9 place-items-center rounded-lg border border-gold/40" onClick={() => move(1)} aria-label="Next month"><ChevronRight size={18} /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((label) => <span key={label} className="mb-1 font-semibold">{label}</span>)}
        {Array.from({ length: first.getUTCDay() }, (_, index) => <span key={"spacer-" + index} />)}
        {Array.from({ length: days }, (_, index) => {
          const day = new Date(Date.UTC(month.year, month.index, index + 1));
          const value = day.toISOString().slice(0, 10);
          return <button type="button" key={value} aria-label={dayLabel.format(day)} aria-pressed={value === date} disabled={value < min}
            onClick={() => select(value)} className="min-h-9 rounded-lg hover:bg-[#f6ead1] focus-visible:outline-2 focus-visible:outline-navy disabled:text-navy/30 disabled:hover:bg-transparent aria-pressed:bg-gold aria-pressed:font-semibold">
            {index + 1}
          </button>;
        })}
      </div>
    </div>}
  </div>;
}
