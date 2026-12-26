import Link from "next/link";
import { CAPSTONES } from "@/data/capstones";
export default function Page() {
  return <><h1>Capstones</h1><p>Design first, compare second.</p><ul>{Object.entries(CAPSTONES).map(([id, c]) => <li key={id}><Link href={`/capstones/${id}/`}>{c.title}</Link>: {c.brief}</li>)}</ul></>;
}
