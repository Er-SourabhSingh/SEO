import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, PageHeader } from "@/components/ui/card";

export const metadata = { title: "Help & Support" };

const FAQ = [
  ["Why does it say AI is not configured?", "The generators need a Gemini or OpenAI key. A Gemini key is free to create. The SEO Analyzer, Tag Analyzer, calendar and manual competitor analysis work without one."],
  ["I reached a rate limit. What now?", "Free Gemini keys have daily limits that reset at midnight Pacific time. RankBoost AI switches to a lighter model automatically. If all are used up, wait for the reset, or add your own free key in Settings."],
  ["Can I use my own Gemini key?", "Yes. Open Settings and paste it under My Gemini key. It is saved in your browser only, and you add it again on another device or after logging out."],
  ["Are the scores official?", "No. They are estimates based on common metadata practices. YouTube and Instagram do not publish a ranking score."],
  ["Why is there no search volume?", "RankBoost AI has no source of measured search data, so it does not show numbers it cannot support. Keyword difficulty is an AI estimate."],
  ["Why only 5 hashtags for Instagram?", "Instagram announced a limit of 5 hashtags per post and Reel in December 2025."],
  ["Why can I not look up a personal Instagram account?", "Instagram's official API shares public data for Business and Creator accounts only. Use manual entry for others."],
  ["Is my content private?", "Saved work is visible only to your account. In demo mode it stays in this browser. Text you generate from is sent to the AI provider. Google may use free-tier Gemini requests to improve its products, so leave out confidential details."],
] as const;

export default function Page() {
  return (
    <>
      <PageHeader title="Help & Support">Answers to common questions and setup steps.</PageHeader>
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          {FAQ.map(([q, a]) => <details key={q} className="glass group rounded-2xl"><summary className="px-5 py-4 font-medium">{q}</summary><p className="px-5 pb-5 leading-relaxed text-soft">{a}</p></details>)}
        </div>
        <div className="space-y-6">
          <Card><h2 className="font-semibold">Start for free</h2><ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-soft"><li>Create a key at <a className="text-ink underline" href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">Google AI Studio</a>.</li><li>Paste it in Settings under My Gemini key.</li><li>Open a studio and generate.</li></ol><Button size="sm" className="mt-4" asChild><Link href="/settings#gemini-key">Open Settings</Link></Button></Card>
          <Card><h2 className="font-semibold">Need more help?</h2><p className="mt-2 text-sm text-soft">Ask the assistant about content and SEO. For setup and deployment, see README.md in the project folder.</p><Button size="sm" className="mt-4" asChild><Link href="/assistant">Ask the assistant</Link></Button></Card>
        </div>
      </div>
    </>
  );
}
