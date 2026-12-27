export interface Principal { tenant: string; scopes: ReadonlySet<string> }
export interface Request { tool: string; resourceTenant: string; write: boolean; tainted: boolean }
export type Decision = "allow" | "approve" | "deny";
/** The principal comes from the session, never from model output. */
export function authorize(p: Principal, r: Request): Decision {
  if (r.resourceTenant !== p.tenant || !p.scopes.has(r.tool)) return "deny";
  return r.write && r.tainted ? "approve" : "allow";
}
/** Block links that could carry data to an unlisted host. */
export function safeUrl(url: string, hosts: ReadonlySet<string>): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && !u.username && !u.password && hosts.has(u.hostname);
  } catch { return false; }
}
