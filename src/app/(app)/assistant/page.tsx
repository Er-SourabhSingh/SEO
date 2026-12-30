import { PageHeader } from "@/components/ui/card";
import { AssistantScreen } from "@/components/screens/assistant";

export const metadata = { title: "AI Chat Assistant" };

export default function Page() {
  return <><PageHeader title="AI Chat Assistant">Practical help with your content, in your language.</PageHeader><AssistantScreen /></>;
}
