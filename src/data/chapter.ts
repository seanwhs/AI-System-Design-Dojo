/** Schema for the long-form “textbook chapter” appended to each module. */
export interface Concept { term: string; also?: string; plain: string; detail: string }
export interface BookSection { h: string; paras: string[]; points?: [string, string][]; aside?: { kind: "key" | "warn" | "example" | "tip"; title: string; body: string } }
export interface WorkedExample { title: string; setup: string; steps: string[]; outcome: string }
export interface Pattern { name: string; problem: string; move: string; watch: string }
export interface QAPair { q: string; level: "warm-up" | "core" | "hard"; a: string; trap?: string }
export interface Chapter {
  kicker: string; title: string; summary: string; minutes: number; difficulty: "core" | "advanced";
  intro: string[]; concepts: Concept[]; sections: BookSection[];
  example?: WorkedExample; patterns?: Pattern[]; antipatterns?: Pattern[];
  interview?: QAPair[]; takeaways: string[];
}
