import type { Metadata } from "next";
import InternalsIndexClient from "./internals-client";

export const metadata: Metadata = { title: "Data internals — see the data move" };

export default function InternalsIndex() {
  return <InternalsIndexClient />;
}
