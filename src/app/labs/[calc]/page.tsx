import { CALCS } from "../../../lib/calculators";
import Calculator from "./calculator";
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(CALCS).map((calc) => ({ calc }));
export default async function Page({ params }: { params: Promise<{ calc: string }> }) {
  return <Calculator id={(await params).calc} />;
}
