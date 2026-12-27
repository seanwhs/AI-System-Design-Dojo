import { expect, test } from "vitest";
import { PATHS, parseRead } from "./paths";
import { TITLES } from "./search";
test("paths only name real modules", () => PATHS.flatMap((p) => p.modules).forEach((m) => expect(TITLES[m], m).toBeDefined()));
test("corrupt storage reads as empty", () => { for (const raw of [null, "{", '{"a":1}']) expect(parseRead(raw)).toEqual([]); });
