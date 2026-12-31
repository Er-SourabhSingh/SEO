"use client";
import { Copy, Eraser, SendHorizontal } from "lucide-react";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Segmented, Textarea } from "@/components/ui/form";
import { ErrorNote } from "@/components/ui/states";
import { cn } from "@/lib/utils";
import { copyText } from "@/viewmodels/copy";
import { useChat } from "@/viewmodels/use-chat";

const PROMPTS = {
  youtube: ["How can I improve my YouTube SEO?", "Suggest 5 video ideas for my niche", "Optimize my video title", "Help me plan a content strategy"],
  instagram: ["How can I grow my Instagram?", "What hashtags should I use?", "Improve my caption", "Suggest Reel ideas for my niche"],
};

/** Renders **bold** and line breaks. Everything else stays plain text, so model output cannot inject markup. */
const Rich = ({ text }: { text: string }) => <>{text.split(/\*\*(.+?)\*\*/g).map((t, i) => (i % 2 ? <strong key={i}>{t}</strong> : <Fragment key={i}>{t.replace(/^[*-] /gm, "• ")}</Fragment>))}</>;

export function AssistantScreen() {
  const vm = useChat();
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { if (vm.messages.length) end.current?.scrollIntoView({ block: "nearest" }); }, [vm.messages, vm.loading]);
  const send = (t: string) => { if (vm.loading || !t.trim()) return; setText(""); void vm.send(t); };

  return (
    <Card className="flex h-[calc(100dvh-15rem)] min-h-112 flex-col p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
        <Segmented label="Platform context" value={vm.platform} onChange={vm.setPlatform} options={[{ value: "youtube", label: "YouTube" }, { value: "instagram", label: "Instagram" }]} />
        <Button size="sm" variant="ghost" onClick={vm.clear} disabled={!vm.messages.length || vm.loading}><Eraser aria-hidden />Clear chat</Button>
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6" role="log" aria-label="Conversation">
        {!vm.messages.length && (
          <div className="grid h-full place-content-center justify-items-center gap-5 text-center">
            <LogoMark size={56} /><div><h2 className="text-lg font-semibold">RankBoost Assistant</h2><p className="text-sm text-faint">Ask about titles, hashtags, captions or strategy.</p></div>
            <ul className="flex max-w-xl flex-wrap justify-center gap-2">{PROMPTS[vm.platform].map((p) => <li key={p}><Button size="sm" onClick={() => send(p)}>{p}</Button></li>)}</ul>
          </div>
        )}
        {vm.messages.map((msg, i) => (
          <div key={i} className={cn("flex gap-3", msg.role === "user" && "justify-end")}>
            {msg.role === "assistant" && <LogoMark size={32} className="mt-1 size-8 shrink-0" />}
            <div className={cn("group max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap", msg.role === "user" ? "bg-violet/25" : "bg-overlay/6")}>
              {msg.role === "user" ? msg.content : <Rich text={msg.content} />}
              {msg.role === "assistant" && <div className="mt-2"><Button size="sm" variant="ghost" className="-ml-2 h-7 px-2 text-xs" onClick={() => copyText(msg.content)}><Copy aria-hidden />Copy</Button></div>}
            </div>
          </div>
        ))}
        {vm.loading && <p role="status" className="animate-pulse text-sm text-faint">RankBoost Assistant is writing…</p>}
        {vm.error && <ErrorNote message={vm.error} onRetry={vm.retry}>{!vm.aiReady && <Button size="sm" asChild><Link href="/settings#gemini-key">Add API key</Link></Button>}</ErrorNote>}
        <div ref={end} />
      </div>
      <form className="flex items-end gap-3 border-t border-line p-4" onSubmit={(e) => { e.preventDefault(); send(text); }}>
        <Textarea aria-label="Message" rows={1} className="h-12 min-h-12 resize-none py-2.5" placeholder="Ask anything about your content" value={text} maxLength={6000} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(text); } }} />
        <Button type="submit" variant="primary" className="size-12 px-0" aria-label="Send" loading={vm.loading} disabled={!text.trim()}>{!vm.loading && <SendHorizontal />}</Button>
      </form>
    </Card>
  );
}
