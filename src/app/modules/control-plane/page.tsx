import type { Metadata } from "next";
import HallPage, { hallMetadata } from "@/components/hall-page";

export const metadata: Metadata = hallMetadata("control-plane");

export default function Page() {
  return <HallPage id="control-plane" />;
}
