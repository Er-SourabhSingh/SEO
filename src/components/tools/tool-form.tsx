"use client";
import { Eraser, ImageUp, Sparkles, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { MAX_IMAGE_BYTES, type Field as FieldDef, type Tool } from "@/lib/tools/registry";
import type { Values } from "@/viewmodels/use-tool";

type ControlProps = { id: string; "aria-invalid": boolean; "aria-describedby"?: string };

function ChoiceField({ def, value, onChange, props }: { def: FieldDef; value: string; onChange: (v: string) => void; props: ControlProps }) {
  const [typing, setTyping] = useState(false);
  const other = def.custom && (typing || !def.options!.includes(value));
  return (
    <>
      <Select {...props} value={other ? "__other" : value} onChange={(e) => { const o = e.target.value === "__other"; setTyping(o); onChange(o ? "" : e.target.value); }}>
        {def.options!.map((o) => <option key={o}>{o}</option>)}
        {def.custom && <option value="__other">Other…</option>}
      </Select>
      {other && <Input aria-label={`Custom ${def.label.toLowerCase()}`} className="mt-2" value={value} maxLength={def.max} onChange={(e) => onChange(e.target.value)} placeholder="Type it here" />}
    </>
  );
}

function ImageField({ value, onChange, onError, props }: { value: string; onChange: (v: string) => void; onError: (m: string) => void; props: ControlProps }) {
  const pick = (file?: File) => {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return onError("Use a JPEG, PNG or WebP image");
    if (file.size > MAX_IMAGE_BYTES) return onError("Image must be 4 MB or smaller");
    const reader = new FileReader();
    reader.onload = () => onChange(String(reader.result));
    reader.onerror = () => onError("This file could not be read");
    reader.readAsDataURL(file);
  };
  if (value) return (
    <div className="relative w-fit">
      <Image src={value} alt="Selected upload" width={240} height={160} unoptimized className="max-h-40 w-auto rounded-xl object-contain" />
      <Button size="icon" className="absolute top-2 right-2 bg-bg" aria-label="Remove image" onClick={() => onChange("")}><X /></Button>
    </div>
  );
  return (
    <label className="grid cursor-pointer place-items-center gap-2 rounded-xl border border-dashed border-white/25 p-6 text-sm text-soft transition focus-within:border-violet hover:border-violet">
      <ImageUp className="size-6" aria-hidden /> Choose an image
      <input {...props} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
    </label>
  );
}

export function ToolForm({ tool, form, loading, hasResult, onSubmit, onClear }: { tool: Tool; form: UseFormReturn<Values>; loading?: boolean; hasResult: boolean; onSubmit: () => void; onClear: () => void }) {
  const { errors } = form.formState;
  const main = tool.fields.filter((f) => f.required || f.type === "image" || tool.fields.length <= 8);
  const extra = tool.fields.filter((f) => !main.includes(f));
  const hasExtraError = extra.some((f) => errors[f.name]);

  const render = (f: FieldDef) => (
    <Field key={f.name} label={f.label} required={f.required} help={f.help} error={errors[f.name]?.message}>
      {(props) => {
        if (f.type === "text") return <Input {...props} placeholder={f.placeholder} maxLength={f.max} {...form.register(f.name)} />;
        if (f.type === "textarea") return <Textarea {...props} placeholder={f.placeholder} maxLength={f.max} {...form.register(f.name)} />;
        return (
          <Controller control={form.control} name={f.name} render={({ field }) =>
            f.type === "select"
              ? <ChoiceField def={f} value={field.value} onChange={field.onChange} props={props} />
              : <ImageField value={field.value} onChange={(v) => { field.onChange(v); form.clearErrors(f.name); }} onError={(message) => form.setError(f.name, { message })} props={props} />} />
        );
      }}
    </Field>
  );

  return (
    <Card className="h-fit">
      <form noValidate className="space-y-4" onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
        {main.map(render)}
        {extra.length > 0 && (
          <details className="group rounded-xl border border-line" open={hasExtraError || undefined}>
            <summary className="px-4 py-3 text-sm font-medium text-soft hover:text-ink">More details for better results</summary>
            <div className="space-y-4 px-4 pt-1 pb-4">{extra.map(render)}</div>
          </details>
        )}
        <div className="flex gap-3 pt-1">
          <Button type="submit" variant="primary" className="flex-1" loading={loading}>{!loading && <Sparkles aria-hidden />}{loading ? "Generating…" : hasResult ? "Generate again" : "Generate"}</Button>
          <Button onClick={onClear} disabled={loading}><Eraser aria-hidden />Clear</Button>
        </div>
      </form>
    </Card>
  );
}
