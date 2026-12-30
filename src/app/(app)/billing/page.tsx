import { PageHeader } from "@/components/ui/card";
import { BillingScreen } from "@/components/screens/billing";

export const metadata = { title: "Pricing" };

export default function Page() {
  return <><PageHeader title="Pricing">Compare plans and see what you are on.</PageHeader><BillingScreen /></>;
}
