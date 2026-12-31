import type { Metadata } from "next";
import HallIndexClient from "./hall-index-client";

export const metadata: Metadata = { title: "The nine halls" };

export default function HallsIndex() {
  return <HallIndexClient />;
}
