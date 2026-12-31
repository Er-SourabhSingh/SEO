"use client";
import { ChevronLeft, ChevronRight, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { PlatformIcon } from "@/components/brand/platform";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Segmented, Select, Textarea } from "@/components/ui/form";
import { ErrorNote } from "@/components/ui/states";
import { STATUSES } from "@/lib/data/store";
import { IG_TYPES, YT_TYPES } from "@/lib/tools/registry";
import type { Platform } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useCalendar, type Draft } from "@/viewmodels/use-calendar";

const DOT = { Idea: "bg-faint", Draft: "bg-warn", Ready: "bg-blue", Published: "bg-good" } as const;

function EntryForm({ initial, busy, onSave, onDelete }: { initial: Draft; busy: boolean; onSave: (d: Draft) => void; onDelete: (id: string) => void }) {
  const [d, setD] = useState(initial);
  const set = (patch: Partial<Draft>) => setD((x) => ({ ...x, ...patch }));
  const types: readonly string[] = d.platform === "youtube" ? YT_TYPES : IG_TYPES;
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); onSave(d); }}>
      <Field label="Title or idea" required>{(p) => <Input {...p} autoFocus value={d.title} maxLength={200} onChange={(e) => set({ title: e.target.value })} />}</Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Date" required>{(p) => <Input {...p} type="date" value={d.scheduled_date} onChange={(e) => set({ scheduled_date: e.target.value })} />}</Field>
        <Field label="Status">{(p) => <Select {...p} value={d.status} onChange={(e) => set({ status: e.target.value as Draft["status"] })}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</Select>}</Field>
        <Field label="Platform">{(p) => <Select {...p} value={d.platform} onChange={(e) => set({ platform: e.target.value as Platform, content_type: "" })}><option value="youtube">YouTube</option><option value="instagram">Instagram</option></Select>}</Field>
        <Field label="Content type">{(p) => <Select {...p} value={types.includes(d.content_type) ? d.content_type : ""} onChange={(e) => set({ content_type: e.target.value })}><option value="">Other</option>{types.map((t) => <option key={t}>{t}</option>)}</Select>}</Field>
      </div>
      <Field label="Caption or notes">{(p) => <Textarea {...p} className="min-h-32" value={d.caption} maxLength={5000} onChange={(e) => set({ caption: e.target.value })} />}</Field>
      <div className="flex gap-3">
        {d.id && <Button variant="danger" disabled={busy} onClick={() => onDelete(d.id!)}><Trash2 aria-hidden />Delete</Button>}
        <Button type="submit" variant="primary" className="flex-1" loading={busy}>{d.id ? "Save changes" : "Add to calendar"}</Button>
      </div>
    </form>
  );
}

export function CalendarScreen() {
  const vm = useCalendar();
  const [over, setOver] = useState<string | null>(null);
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1"><Button size="icon" aria-label="Previous" onClick={() => vm.move(-1)}><ChevronLeft /></Button><Button size="sm" onClick={vm.goToday}>Today</Button><Button size="icon" aria-label="Next" onClick={() => vm.move(1)}><ChevronRight /></Button></div>
        <h2 className="mr-auto text-lg font-semibold" aria-live="polite">{vm.label}</h2>
        <Select aria-label="Filter by platform" className="h-9 w-40" value={vm.platform} onChange={(e) => vm.setPlatform(e.target.value)}><option value="all">All platforms</option><option value="youtube">YouTube</option><option value="instagram">Instagram</option></Select>
        <Segmented label="View" value={vm.view} onChange={vm.setView} options={[{ value: "month", label: "Month" }, { value: "week", label: "Week" }]} />
        <Button size="sm" variant="primary" onClick={() => vm.create(vm.today)}><Plus aria-hidden />Add content</Button>
      </div>
      <ul className="mb-3 flex flex-wrap gap-4 text-xs text-soft">{STATUSES.map((s) => <li key={s} className="flex items-center gap-1.5"><span className={cn("size-2 rounded-full", DOT[s])} />{s}</li>)}</ul>
      {vm.error && <ErrorNote message={vm.error} onRetry={vm.reload} />}
      <div aria-busy={vm.loading} className="grid overflow-hidden rounded-2xl border border-line md:grid-cols-7">
        {vm.days.map((d, i) => {
          const items = vm.byDate.get(d.date) ?? [];
          return (
            <div key={d.date} data-date={d.date}
              onDragOver={(e) => { e.preventDefault(); setOver(d.date); }} onDragLeave={() => setOver(null)}
              onDrop={(e) => { e.preventDefault(); setOver(null); void vm.reschedule(e.dataTransfer.getData("text/plain"), d.date); }}
              className={cn("group min-w-0 border-line bg-overlay/2 p-2 transition not-last:border-b md:border-r md:nth-[7n]:border-r-0", vm.view === "month" ? "md:min-h-28" : "md:min-h-80", d.outside && "bg-transparent opacity-45", d.outside && !items.length && "max-md:hidden", over === d.date && "bg-violet/15")}>
              <div className="mb-1 flex items-center justify-between">
                <span className={cn("text-xs text-faint", vm.view === "month" && i > 6 && "md:invisible")}>{d.weekday}</span>
                <span className="flex items-center gap-1">
                  <button type="button" aria-label={`Add content on ${d.date}`} onClick={() => vm.create(d.date)} className="grid size-6 place-items-center rounded-md pointer-coarse:size-10 pointer-coarse:opacity-100 text-faint hover:bg-overlay/10 hover:text-ink focus-visible:opacity-100 md:opacity-0 md:group-hover:opacity-100"><Plus className="size-4" /></button>
                  <span className={cn("grid size-6 place-items-center rounded-full text-xs font-medium tabular-nums", d.date === vm.today && "bg-violet text-white")}>{d.day}</span>
                </span>
              </div>
              <ul className="space-y-1">
                {items.map((item) => (
                  <li key={item.id}>
                    <button type="button" draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", item.id)} onClick={() => vm.edit(item)} aria-label={`${item.title}, ${item.status}`}
                      className="flex w-full items-center gap-1.5 rounded-lg border border-line bg-raised px-1.5 py-1 pointer-coarse:py-2.5 text-left text-xs transition hover:border-violet">
                      <PlatformIcon platform={item.platform} className="size-4 rounded" /><span className="min-w-0 flex-1 truncate">{item.title}</span><span className={cn("size-2 shrink-0 rounded-full", DOT[item.status])} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <Dialog open={!!vm.draft} onClose={vm.close} title={vm.draft?.id ? "Edit content" : "Add content"}>{vm.draft && <EntryForm key={vm.draft.id ?? vm.draft.scheduled_date} initial={vm.draft} busy={vm.busy} onSave={vm.save} onDelete={vm.remove} />}</Dialog>
    </>
  );
}
