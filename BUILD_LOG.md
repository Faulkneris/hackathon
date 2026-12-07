# FairCall · Build log

**Team:** [first names]
**Challenge:** E2 · Decisions without a process (MNG296)
**App link:** [Vercel link, added at 1:30, final at 2:45]
**GitHub repository:** https://github.com/Faulkneris/hackathon

---

## First prompt (copied exactly)

> Build a Next.js (App Router, TypeScript, Tailwind) web app called FairCall in this repository folder. Keep the existing README.md untouched. Mobile-first, no login, no database: save everything in localStorage. No API keys anywhere.
>
> User: a Gen Z founding team of 2–4 friends who decide everything in a group chat.
> Problem: small decisions get argued again and again, big ones get rushed, and disagreement turns into conflict.
> Mission: help them make big decisions together, fairly and on evidence, before disagreement becomes conflict.
> Course model: Griffin, Fundamentals of Management, ch. 4 (our course MNG296, Topic 07). A step bar at the top labels every step with its course term.
>
> Flow:
> 1. Sort
>  a) Programmed vs nonprogrammed: reversible? recurring? cost? people affected? Small/recurring → "Programmed decision: set a rule, one owner decides", pick the owner, short record, done. Big and new → "Nonprogrammed decision", continue.
>  b) Decision condition: "How much do we know?" Certainty (we know the options and outcomes) / Risk (we can estimate probabilities) / Uncertainty (we don't know all options, risks or consequences). Certainty → decision matrix. Risk → matrix + expected value. Uncertainty → banner "Learn more first: run a small, cheap test before committing".
> 2. Frame (rational model): decision name, founders (2–4 names), 3–5 criteria, at least 3 options. Fewer than 3 → warning "Narrow framing: add alternatives". Filter: each option gets Feasible / Affordable / Satisfactory checkboxes; any unticked option drops out.
> 3. Four lenses (the course's framework):
>  - Information, "What do we know?": known facts + unknowns to check.
>  - Constraints, "What limits us?": deadline, budget, people available.
>  - Patterns, "How do we simplify?": checkboxes for the familiar option, the first number said, the majority view, gut under time pressure. Each ticked one shows a warning card.
>  - Framing, "How is it presented?": show the leading option worded as a loss and as a gain, and ask "Does it still win?"
> 4. Blind round (nominal group technique + weighted decision matrix): pass the phone. Each founder in turn privately sets criteria weights (sum 100%), scores each option 1–5 with one line of evidence, and if Risk, enters the chance of strong outcome (%) and the outcome if strong / if weak (€). Earlier answers hidden.
> 5. Reveal: first the screen "The leader speaks last", then:
>  - weighted ranking bar chart; if Risk, expected value per option: EV = p × strong + (1 − p) × weak
>  - disagreement map: label the biggest disagreement VALUES GAP (weights differ → "Agree priorities first") or FACTS GAP (similar weights, very different scores → "Check this fact: who, by when")
>  - warnings: near-identical scores → "Possible groupthink: the desire for consensus overwhelms the best decision (Janis)"; empty evidence → "Opinion, not evidence"
>  - devil's advocate: randomly assign one founder to argue against the leading option, with 3 questions
> 6. Decision record: chosen option, why, facts to check (owner + date), stop rule ("We stop if … by …"), review date, Copy button for the group chat. A "Second-chance meeting" button asks: "Knowing what we know today, would we start this now?" If no → "Escalation of commitment: money already spent is a sunk cost."
>
> Prefill one realistic example so every screen works in one click: 3 founders deciding "Hire our friend as CTO, a freelancer, or no-code for now?", condition Risk, already scored to show a FACTS GAP. Add "Start a new decision". Footer: "All data in this app is invented example data."
> Keep it clean and simple. Build version 1 now, run the build to check for errors, then commit with the message "Version 1: FairCall decision flow" and push.

*(Log keeper: compare this with the first message in the build session and correct any difference. It must be word for word.)*

---

## Three biggest changes we asked the AI for

1. **Version 1: the full decision flow** (commit `a626b1a`, 09:31). Six steps, each labelled with its course term, plus a prefilled example so the app works in one click.
2. **Repositioning: "Disagreement diagnosis" + Team Rulebook.** Other E2 teams were building chat, voting and task apps. To make FairCall clearly different, we made its main feature diagnosing *why* founders disagree (values, information, constraints, patterns, framing) and turning small recurring decisions into saved rules.
3. **[fill in: e.g. the biggest fix after phone testing, or the polish before 2:45]**

---

## What the AI got wrong, and how we fixed it

- **It looked for a README that did not exist.** Our first prompt said "keep the existing README.md untouched", but the folder was empty. We told it to create a short README instead. *(Our mistake in the prompt, not the AI's, but it cost time.)*
- **The code was not under version control.** The project was built in a folder that was not yet a Git repository. We created a public GitHub repository and asked the AI to connect the folder, commit and push.
- **The "four lenses" in our first plan were wrong.** An AI assistant first guessed they were ethical lenses (utilitarian, rights, justice, care). We checked the course study guide (Topic 07, Part 3) and found the course's own four lenses: Information, Constraints, Patterns, Framing. We corrected the prompt before building. Lesson: check AI claims about course theory against the course material.
- [add more as they happen: time, what went wrong, the prompt that fixed it]

---

## The course model inside our app, and where the user sees it

Source: Griffin, *Fundamentals of Management*, ch. 4; MNG296 Topic 07.

| Where in the app | Course model | What the user sees and does |
|---|---|---|
| Step 1 · Sort | Programmed vs nonprogrammed decisions | Answers 4 questions. Small, recurring decisions become a rule with one owner (saved in the Team Rulebook). Big, new ones go through the full process. |
| Step 1 · Sort | Certainty, risk, uncertainty | Picks how much the team knows. Certainty → decision matrix; risk → expected value; uncertainty → "Learn more first: run a small test". |
| Step 2 · Frame | Rational decision-making model; filter: feasible, affordable, satisfactory | Lists at least 3 options (warning for narrow framing). Options that fail the filter drop out. |
| Step 3 · Lenses | The four-lens framework: Information, Constraints, Patterns, Framing | Lists what is known and unknown, the real limits, ticks mental shortcuts, and sees the leading option worded as a gain and as a loss. |
| Step 4 · Blind round | Nominal group technique; weighted decision matrix; expected value | Each founder scores alone ("pass the phone"), so no one anchors the others. EV = p × strong + (1 − p) × weak. |
| Step 5 · Disagreement diagnosis | Four lenses + groupthink (Janis) + devil's advocate + "the leader speaks last" | Sees *why* the team disagrees (values, information or constraints gap; patterns warning; framing check), a groupthink warning, and a randomly chosen devil's advocate. |
| Step 6 · Record | Escalation of commitment; second-chance meeting | Sets a stop rule and review date. The second-chance meeting asks: "Knowing what we know today, would we start this now?" |

**Why the model should work:** groups make better, more accepted decisions than individuals, but risk dominance, compromise and groupthink (Griffin, Table 4.2). FairCall keeps the benefits (more information, more alternatives) and blocks the risks with private scoring, a devil's advocate and a diagnosis that keeps conflict about the task, not the person.

---

## AI-use declaration

| Tool | What for | What we checked | What we changed |
|---|---|---|---|
| Claude Code (Anthropic) | Wrote all app code from our prompts; ran builds; committed to GitHub | Clicked through every step on a laptop and a phone; checked the calculations (weighted scores, expected value) by hand on the example | [fill in] |
| Claude (chat) | Planning, prompt drafting, mapping course theory to screens | Every theory term against the MNG296 Topic 07 study guide | Corrected the four lenses after checking the course |
| Vercel | Hosting the public link | Opens logged out in a private window on a phone | — |

All data in the app is invented example data. No real personal data, no API keys, no passwords in the code or repository.
