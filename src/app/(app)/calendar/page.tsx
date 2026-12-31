import { PageHeader } from "@/components/ui/card";
import { CalendarScreen } from "@/components/screens/calendar";

export const metadata = { title: "Content Calendar" };

export default function Page() {
  return <><PageHeader title="Content Calendar">Plan by month or week. To move an entry, drag it or open it and change the date.</PageHeader><CalendarScreen /></>;
}
