import type { Metadata } from "next";
import HallPage, { hallMetadata } from "@/components/hall-page";

export const metadata: Metadata = hallMetadata("security");

export default function Page() {
  return <HallPage id="security" />;
}
