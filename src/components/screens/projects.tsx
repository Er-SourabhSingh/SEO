"use client";
import { Copy, FolderHeart, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PlatformTag } from "@/components/brand/platform";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { ConfirmDelete, Dialog } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { Empty, ErrorNote, Skeleton } from "@/components/ui/states";
import type { Project } from "@/lib/data/store";
import { formatDate } from "@/lib/utils";
import { useProjects } from "@/viewmodels/use-projects";

function EditForm({ project, busy, onSave }: { project: Project; busy: boolean; onSave: (title: string, content: string) => void }) {
  const [title, setTitle] = useState(project.title);
  const [content, setContent] = useState(project.content);
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); onSave(title, content); }}>
      <Field label="Title" required>{(p) => <Input {...p} value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} />}</Field>
      <Field label="Content">{(p) => <Textarea {...p} className="min-h-72" value={content} maxLength={100000} onChange={(e) => setContent(e.target.value)} />}</Field>
      <Button type="submit" variant="primary" className="w-full" loading={busy}>Save changes</Button>
    </form>
  );
}

export function ProjectsScreen() {
  const vm = useProjects();
  return (
    <>
      <div className="mb-6 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <Input type="search" aria-label="Search projects" placeholder="Search titles and content" value={vm.search} onChange={(e) => vm.setSearch(e.target.value)} />
        <Select aria-label="Filter by platform" className="sm:w-44" value={vm.platform} onChange={(e) => vm.setPlatform(e.target.value)}><option value="all">All platforms</option><option value="youtube">YouTube</option><option value="instagram">Instagram</option></Select>
        <Select aria-label="Filter by content type" className="sm:w-52" value={vm.type} onChange={(e) => vm.setType(e.target.value)}><option value="all">All content types</option>{vm.types.map((t) => <option key={t}>{t}</option>)}</Select>
      </div>
      {vm.error ? <ErrorNote message={vm.error} onRetry={vm.reload} /> : vm.loading ? <Skeleton /> : !vm.projects.length ? (
        <Empty icon={FolderHeart} title={vm.total ? "No projects match" : "Nothing saved yet"}>{vm.total ? "Change the search or filters." : <>Generate something and press Save. <Link href="/youtube" className="font-medium text-ink underline">Open YouTube Studio</Link></>}</Empty>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {vm.projects.map((p) => (
            <li key={p.id} className="contents">
              <Card className="flex flex-col transition hover:border-violet/50">
                <div className="flex items-center justify-between gap-2"><PlatformTag platform={p.platform} /><span className="text-xs text-faint">{formatDate(p.created_at)}</span></div>
                <h2 className="mt-3 line-clamp-2 font-semibold wrap-anywhere">{p.title}</h2>
                <div className="mt-2 flex flex-wrap gap-1.5"><Badge tone="violet">{p.tool}</Badge>{p.content_type !== "Other" && <Badge>{p.content_type}</Badge>}</div>
                <p className="mt-3 line-clamp-4 flex-1 text-sm wrap-anywhere whitespace-pre-line text-soft">{p.content}</p>
                <div className="mt-4 flex gap-2 border-t border-line pt-3">
                  <Button size="sm" variant="ghost" onClick={() => vm.copy(p)}><Copy aria-hidden />Copy</Button>
                  <Button size="sm" variant="ghost" onClick={() => vm.edit(p)}><Pencil aria-hidden />Edit</Button>
                  <Button size="icon" variant="ghost" className="ml-auto" aria-label={`Delete ${p.title}`} onClick={() => vm.askDelete(p)}><Trash2 /></Button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
      <Dialog open={!!vm.editing} onClose={() => vm.edit(null)} title="Edit project">{vm.editing && <EditForm key={vm.editing.id} project={vm.editing} busy={vm.busy} onSave={vm.saveEdit} />}</Dialog>
      <ConfirmDelete open={!!vm.deleting} name={vm.deleting?.title ?? ""} busy={vm.busy} onCancel={() => vm.askDelete(null)} onConfirm={vm.confirmDelete} />
    </>
  );
}
