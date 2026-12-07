import type { Metadata } from "next";
import { Rulebook } from "@/components/Rulebook";

export const metadata: Metadata = { title: "Team Rulebook — FairCall" };

export default function RulebookPage() {
  return <Rulebook />;
}
