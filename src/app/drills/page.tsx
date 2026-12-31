import type { Metadata } from "next";
import DrillsClient from "./drills-client";

export const metadata: Metadata = { title: "The incident drills" };

export default function DrillsIndex() {
  return <DrillsClient />;
}
