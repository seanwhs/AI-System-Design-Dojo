import type { Metadata } from "next";
import { notFound } from "next/navigation";
import HallPage, { hallMetadata } from "@/components/hall-page";
import { moduleOrder } from "@/data/meta";

export const dynamicParams = false;
export function generateStaticParams() { return moduleOrder.map((id) => ({ id })); }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return hallMetadata(id);
}
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!moduleOrder.includes(id as (typeof moduleOrder)[number])) notFound();
  return <HallPage id={id} />;
}
