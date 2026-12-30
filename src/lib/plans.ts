/** Keep the numbers in step with plan_limits() in the database migration. */
export type Plan = {
  id: "free" | "pro" | "business";
  name: string;
  price: string;
  blurb: string;
  generations: number;
  projects: number;
  features: string[];
  planned?: string[];
};

export const PLANS: Plan[] = [
  {
    id: "free", name: "Free", price: "$0", blurb: "Try every tool on real content.", generations: 300, projects: 200,
    features: ["300 AI generations a month", "200 saved projects", "All generators and analyzers", "Content calendar"],
  },
  {
    id: "pro", name: "Pro", price: "$15", blurb: "For creators who publish every week.", generations: 2000, projects: 5000,
    features: ["2,000 AI generations a month", "Unlimited saved projects (fair use: 5,000)", "Competitor content-gap analysis at volume", "Content planning at volume"],
  },
  {
    id: "business", name: "Business", price: "$49", blurb: "For agencies and larger channels.", generations: 10000, projects: 25000,
    features: ["10,000 AI generations a month", "25,000 saved projects", "Everything in Pro"],
    planned: ["Multiple workspaces", "Team members and roles"],
  },
];
