import type { ReactNode } from "react";
import Link from "next/link";

/** The AI Literacy Lab course, distilled into nine units (white → green belts). */

export interface FoundationTerm { term: string; plain: string }

export const FOUNDATION_TERMS: FoundationTerm[] = [
  { term: "AI literacy", plain: "The knowledge, skills and attitudes to understand how AI systems work, use and evaluate them critically, create with them responsibly, and consider their effects on people and society." },
  { term: "SEAME strands", plain: "Four lenses on any AI system: Social & ethical aspects · Applications · Models · Engines." },
  { term: "Engine", plain: "The reusable machinery that performs the core computation — nearest-neighbour search, pattern matching. Knows nothing about fruit or chat topics." },
  { term: "Model", plain: "The trained or configured artefact a specific dataset or rule-set produces. Carries the data’s fingerprints." },
  { term: "Application", plain: "The software people actually touch. Decides what gets asked, what is shown, and what users are told about confidence and limits." },
  { term: "k-NN", plain: "k nearest neighbours — classify a new point by the vote of the k closest labelled examples. Odd k prevents tied votes." },
  { term: "Sampling bias", plain: "When examples are collected in a way that over-represents some cases, the model inherits the skew." },
  { term: "Feedback loop", plain: "A system whose outputs become its future training data, so early mistakes compound." },
  { term: "Confusion matrix", plain: "A table of predicted vs actual classes. Per-class correctness lives here; a single accuracy number hides it." },
  { term: "Accuracy trap", plain: "With an imbalanced dataset, always predicting the majority class scores high accuracy while catching nothing." },
  { term: "Precision", plain: "Of the items the system flagged, how many were right? Punishes false alarms." },
  { term: "Recall", plain: "Of the items that mattered, how many did the system catch? Punishes misses." },
  { term: "Train/test split", plain: "Evaluate on examples the model never saw. Testing on training data measures memory, not learning." },
  { term: "Pitfall Trap Lab", plain: "A deliberately broken scenario learners must diagnose before they are allowed to trust the working version." },
  { term: "Fallback rule", plain: "A chatbot’s honest reply when no rule matches — the transparency requirement, not an afterthought." },
];

export function svgStack(): ReactNode {
  return (
    <svg viewBox="0 0 560 300" role="img" aria-label="Engine, model, application stack" style={{ maxWidth: 560, margin: "10px auto" }}>
      <defs>
        <marker id="ar1" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="var(--iris)" /></marker>
        <marker id="ar2" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="var(--jade)" /></marker>
      </defs>
      <g fontFamily="var(--sans)">
        <rect x="30" y="16" width="500" height="70" rx="12" fill="var(--iris-soft)" stroke="var(--iris)" strokeWidth="1.5" />
        <text x="52" y="46" fontSize="17" fontWeight="700" fill="var(--iris)">APPLICATION</text>
        <text x="52" y="68" fontSize="12.5" fill="var(--ink2)">the interface people touch — canvas, buttons, chat window, confidence display</text>
        <text x="470" y="46" fontSize="26" textAnchor="middle">🧑‍🏫</text>
        <line x1="280" y1="92" x2="280" y2="110" stroke="var(--iris)" strokeWidth="2" markerEnd="url(#ar1)" />
        <rect x="30" y="116" width="500" height="70" rx="12" fill="var(--jade-soft)" stroke="var(--jade)" strokeWidth="1.5" />
        <text x="52" y="146" fontSize="17" fontWeight="700" fill="var(--jade)">MODEL</text>
        <text x="52" y="168" fontSize="12.5" fill="var(--ink2)">the data-shaped artefact — labelled points + k, or the table of rules</text>
        <text x="470" y="146" fontSize="26" textAnchor="middle">🗂️</text>
        <line x1="280" y1="192" x2="280" y2="210" stroke="var(--jade)" strokeWidth="2" markerEnd="url(#ar2)" />
        <rect x="30" y="216" width="500" height="70" rx="12" fill="var(--blue-soft)" stroke="var(--blue)" strokeWidth="1.5" />
        <text x="52" y="246" fontSize="17" fontWeight="700" fill="var(--blue)">ENGINE</text>
        <text x="52" y="268" fontSize="12.5" fill="var(--ink2)">reusable machinery — nearest neighbours, pattern matching, distance math</text>
        <text x="470" y="246" fontSize="26" textAnchor="middle">⚙️</text>
      </g>
    </svg>
  );
}

function Pts({ rows }: { rows: [string, string][] }) {
  return <div className="pts">{rows.map(([k, v]) => <div className="pt" key={k}><b>{k}</b><span>{v}</span></div>)}</div>;
}

export interface FoundationUnit {
  id: string;
  title: string;
  tag: string;
  summary: string;
  body: ReactNode;
}

export const FOUNDATIONS: FoundationUnit[] = [
  {
    id: "literacy", title: "What AI literacy actually is", tag: "White belt",
    summary: "The working definition, the five verbs, and why operating one app is not literacy.",
    body: <>
      <p className="dropcap">Learners meet AI tools everywhere. Literacy means understanding how those systems <em>work</em> — not how to operate one particular app. The working definition of this dojo’s foundations:</p>
      <div className="callout key"><div className="t">Definition</div><strong>AI literacy</strong> — the knowledge, skills and attitudes to <strong>understand</strong> how AI systems work, to <strong>use</strong> and <strong>evaluate</strong> them critically, to <strong>create</strong> with them responsibly, and to <strong>consider</strong> their effects on people and society.</div>
      <p>Every word earns its place. <strong>Knowledge</strong> is the mental models; <strong>skills</strong> are the hands; <strong>attitudes</strong> are the dispositions — scepticism without cynicism. The verbs climb a ladder because literacy that stops at “use” produces operators, while literacy that reaches “consider” produces citizens and builders.</p>
      <Pts rows={[
        ["Understand", "explain the mechanism in your own words and predict what the system will do"],
        ["Use", "drive a tool deliberately, with a purpose named in advance"],
        ["Evaluate", "read a confusion matrix, quote per-class rates, argue a verdict"],
        ["Create", "assemble a dataset, author rules, ship an artefact with documentation"],
        ["Consider", "run the ethics protocol — stakeholders, triggers, decision traces — as part of the work"],
      ]} />
      <div className="callout tip"><div className="t">Why each verb matters</div>Understanding guards against magical thinking; evaluation guards against overtrust; creation guards against fatalism; considering effects guards against indifference. Remove any one verb and the corresponding failure gets a free pass.</div>
    </>,
  },
  {
    id: "seame", title: "The SEAME strands", tag: "White belt",
    summary: "Four lenses that resolve “the AI” into parts you can interrogate.",
    body: <>
      <p className="dropcap">Ask a class “what makes the chatbot work?” and the answers blur together. The SEAME framing resolves the blur into four strands — and every lab in this course deliberately exposes all four.</p>
      <div className="grid g2" style={{ margin: "18px 0" }}>
        {[["🌐", "Social & ethical aspects", "Who benefits, who is harmed, who decided? Privacy, fairness, the people behind every system — the strand that survives every product update."],
          ["📱", "Applications", "The systems people meet: chatbots, recommenders, classifiers. What they promise, what they collect, what they hide."],
          ["🧩", "Models", "The patterns produced from data. What a model is, what it can and cannot do, how its quality reflects its data."],
          ["⚙️", "Engines", "The machinery underneath: from if/then rules to GPUs. An engine you can read is an engine you can trust."]].map(([ic, t, d]) => (
          <div className="card" key={t}><div className="ic" style={{ fontSize: 22 }}>{ic}</div><h3 style={{ fontSize: 17 }}>{t}</h3><p>{d}</p></div>
        ))}
      </div>
      <div className="callout key"><div className="t">Coverage check</div>Before teaching any AI unit, map planned activities against the five verbs and the four strands. A unit that lands on “understand” and “use” only is half a unit.</div>
    </>,
  },
  {
    id: "rules-vs-learning", title: "Two ways to tell a computer what to do", tag: "Yellow belt",
    summary: "Rules you write vs patterns learned from examples — the fork every AI system lives on.",
    body: <>
      <p className="dropcap">There are two ways to give a computer a behaviour, and almost every debate about AI is really a debate about which one is in play.</p>
      <Pts rows={[
        ["Rules", "A human writes the logic: if the input matches a pattern, reply with a response. Transparent, inspectable, brittle — it only knows what its author anticipated. The Chatbot Lab engine: first match wins, wildcard * allows partial patterns, and a fallback rule catches whatever escapes."],
        ["Examples", "You show the machine labelled examples and it generalises: supervised learning. The fruit dataset — weight against colour score, classes apple, pear and plum — makes it tangible. The model is nothing but the stored examples plus a vote."],
      ]} />
      <p>The trade is symmetric. Rules give transparency at the cost of coverage; learning gives coverage at the cost of inspectability. Production systems (the blue belts onward) live with the same fork at scale: a retrieval index is a hand-curated example set, a fine-tuned model is a learned behaviour — the arena’s most fundamental row.</p>
      <div className="callout warn"><div className="t">Common confusion</div>“The AI answered, so it understood.” Neither rules nor votes understand. A rule matched a pattern; a model counted neighbours. Saying which one happened is the first act of diagnosis.</div>
    </>,
  },
  {
    id: "knn", title: "How machines learn: k nearest neighbours", tag: "Yellow belt",
    summary: "The first supervised model you can hold in your head — and the philosophy hidden in k.",
    body: <>
      <p className="dropcap">k-NN is the honest first model: nothing is hidden. To classify a new fruit, measure its distance to every labelled example, take the <strong>k</strong> closest, and let them vote.</p>
      <p>Choosing k is choosing a philosophy. With <strong>k = 1</strong> the decision boundary is jagged — every stray point rules a pocket of territory, and the model memorises noise (overfitting). With a larger odd k the boundary smooths out — majority votes wash out single outliers, at the cost of blurring genuine local structure. There is no universally correct k; there is only <em>measured on data the model never saw</em>.</p>
      <p>The k-NN workflow is worth reciting because every stage is a human decision: collect the data, label it, choose which features to measure, split train/test, pick k, predict, evaluate. A failure can enter at any stage — which is why “the AI was wrong” is never a diagnosis, only a starting address.</p>
      <div className="callout example"><div className="t">Do it now</div>The <Link href="/labs/">Pattern Lab</Link> lets you place points, toggle the boundary and split train/test on seed 42. Predict a point’s classification by hand first, then let the engine vote. An engine you can predict is an engine you trust.</div>
    </>,
  },
  {
    id: "stack", title: "Engines, models and applications", tag: "Yellow belt",
    summary: "The structural idea of the whole course: locate any failure at the right layer.",
    body: <>
      <p className="dropcap">One question, three layers. Something must measure distances and count votes — the <strong>engine</strong>. Something must hold the labelled examples and the chosen k — the <strong>model</strong>. Something must draw the canvas, drag the points and light up the boundary — the <strong>application</strong>.</p>
      {svgStack()}
      <p>Accountability lives at layer boundaries. A mislabelled pear could be a data problem (the model’s points are wrong), an algorithmic problem (the engine’s tie-breaking is unfortunate), or a presentation problem (the application shows a confident answer with no doubt indicated). Learners who cannot name the layers cannot diagnose; they can only blame “the AI” wholesale.</p>
      <p>The stack also explains the market: products that feel completely different often run the same engines over different models. And it structures testing — engines test with synthetic data, models test with splits and matrices, applications test with controls and honesty checks. Each layer fails independently.</p>
    </>,
  },
  {
    id: "bias", title: "Data, bias and fairness", tag: "Green belt",
    summary: "Where data comes from, the three bias mechanisms, and why fairness is plural.",
    body: <>
      <p className="dropcap">Models carry their data’s fingerprints. Three mechanisms do most of the damage:</p>
      <Pts rows={[
        ["Sampling bias", "The collection over-represents some cases — pears only heavy, plums rare — so the model is confident exactly where it is wrong."],
        ["Label bias", "The labels themselves encode someone’s judgement, applied unevenly across groups."],
        ["Feedback loops", "The system’s outputs become its future training data, so early mistakes compound into structure."],
      ]} />
      <p>Fairness is plural — there are several mathematical definitions that cannot all hold at once, so which one you pick is a policy decision, not a technical one. And bias is not hypothetical: screening tools, credit scoring and content moderation all provide real cases where one group’s error rate was quietly several times another’s.</p>
      <div className="callout warn"><div className="t">Break it on purpose</div>The <Link href="/labs/">Bias Simulator</Link> lets you skew the fruit dataset class by class and watch per-class recall collapse while overall accuracy keeps smiling. Accuracy is a liar with good manners.</div>
    </>,
  },
  {
    id: "evaluation", title: "Evaluating AI systems", tag: "Green belt",
    summary: "Train/test discipline, the confusion matrix, precision vs recall, and the accuracy trap.",
    body: <>
      <p className="dropcap">The first rule of evaluation: test on examples the model never saw. A model graded on its own training points is measuring memory, not learning.</p>
      <p>The confusion matrix is where honesty lives. Every cell has a name and a consequence: false alarms cost trust and follow-up work; misses cost the thing you were trying to catch. <strong>Precision</strong> asks “of what we flagged, how much was right?”; <strong>recall</strong> asks “of what mattered, how much did we catch?” — and improving one usually costs the other, which is why the threshold is a product decision.</p>
      <div className="callout key"><div className="t">The accuracy trap</div>When one class is 85% of the data, the model that always shouts the majority class scores 85% accuracy while catching nothing rare. Production teams inherit the same trap as class imbalance — which is why the evals hall (blue belt) demands slices, not averages.</div>
      <p>Confidence is part of the application layer’s honesty duty: a system that reports 0.99 confidence on a wrong answer is worse than one that says “I don’t know”. Read evaluation claims in the wild the same way: what data, which split, whose baseline, which slice is being quietly averaged away?</p>
    </>,
  },
  {
    id: "ethics", title: "Ethics, privacy and people", tag: "Green belt",
    summary: "Privacy by design, the people behind every system, and the two costs nobody prices.",
    body: <>
      <p className="dropcap">People are behind every AI system — the people labelled by it, the people labelled <em>for</em> it, and the people whose data it holds.</p>
      <p><strong>Privacy by design</strong> is a build decision, not a settings page: collect the minimum, keep data local where you can, decide deletion before collection, and never treat “anonymised” as reversible-proof. The offline-first stance of this course — no accounts, no telemetry, no API keys — is itself a privacy decision worth teaching.</p>
      <p>Two costs belong in every serious discussion because they are real, large and absent from vendor pitch decks:</p>
      <Pts rows={[
        ["Environmental cost", "Training and running large models consumes substantial energy and water, and the bill scales with computation. Ask of any system: how much computation does this need, and who pays for it?"],
        ["Human cost", "Behind many systems stands low-paid human work — collecting data, labelling, reviewing flagged content. Labelled by whom, paid how, protected from what?"],
      ]} />
      <div className="callout key"><div className="t">FATPS + two costs</div>Fairness, Accountability, Transparency, Privacy, Safety — plus the environmental and human costs above. A learner who can name all of these is better equipped than most adult buyers of AI systems.</div>
    </>,
  },
  {
    id: "ladder", title: "The hardware ladder", tag: "Green belt",
    summary: "Unplugged votes → browser lab → a classifier on a Raspberry Pi + Sense HAT.",
    body: <>
      <p className="dropcap">The foundations end on hardware, because a classifier you can hold behaves differently in the hand than on a screen. The ladder has three rungs:</p>
      <Pts rows={[
        ["Rung 1 · unplugged", "The class becomes the model: learners physically stand as points, and the “classifier” walks the room counting the k nearest neighbours. No electricity, no abstraction."],
        ["Rung 2 · browser", "The same vote, now visible — the Pattern Lab reproduces the room on a canvas, with a decision boundary to toggle."],
        ["Rung 3 · hardware", "A Raspberry Pi + Sense HAT classifier reads the room’s real sensor values and predicts. Same engine, physical inputs, real stakes."],
      ]} />
      <p>The point of the ladder is continuity: learners meet the <em>same</em> mechanism three times at three levels of abstraction, so “the model” stops being magic and starts being machinery. From here, the dojo’s upper floors — nine halls of production discipline — are built on exactly this vocabulary.</p>
      <div className="btnrow"><Link className="btn primary" href="/labs/">Open the labs</Link><Link className="btn ghost" href="/halls/control-plane/">Enter hall one</Link></div>
    </>,
  },
];
