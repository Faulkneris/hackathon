# Outgrow · AI-use declaration

ISM MNG296 hackathon · Challenge E3 "From 5 to 25: outgrowing the founders"
App: https://hackathon-roan-xi.vercel.app · Code: https://github.com/Faulkneris/hackathon

## Tools

| Tool | What for | What we checked | What we changed |
|---|---|---|---|
| **Claude Code** (Anthropic, Claude Opus model, in the Claude desktop app) | Wrote the app code from our prompts (Next.js, TypeScript, Tailwind); ran type checks and builds; made the Git commits and pushes; opened the app in its built-in browser to check screens at laptop and phone width; built the landing page | Every change: `tsc` type check and a full production build with no errors. Clicked through all 7 sections on a laptop and at phone width (375 px). Checked the numbers: the landing page and the tool use the same growth model (`lib/sim.ts`), so the pitch numbers match the app (e.g. Mia 62 h → 35 h after hand-offs). Checked text size A+, High Contrast, keyboard focus, and that switching to Simplify in the middle of a hand-off keeps the edit. | We rejected or redirected several of its versions (see below). Course theory, the problem and the example company were our decisions. |
| **Claude** (chat) | Planning, drafting prompts, mapping course models to screens | Theory terms against the MNG296 course material | Corrected wrong theory before building (see below) |
| **design-engine** (our own folder of design rules, used by Claude Code) | Visual rules for the landing page: dark canvas, one red colour meaning "overloaded", type sizes | The result on laptop and phone | Kept our text; changed only the visuals |
| **Reference websites** doomscalise.com, saasinterface.com | Visual inspiration for the scroll story on the landing page | No code, images or text copied | Our own animation (a team that grows from 5 to 25, then gets rewired) |

Other tools (not AI): GitHub (code, plus a GitHub Pages test preview), Vercel (public hosting).

## What the AI got wrong, and what we did

- **The app was too complicated.** Early versions had too many cards and too much text; we could not explain the purpose in one sentence. We told it to focus on one problem (the founder bottleneck) and cut text. The first screen now says what Outgrow does in one sentence.
- **Theory mistake (first idea, FairCall).** It guessed the course's "four lenses" were ethical lenses. We checked the course material and corrected them before building. Lesson: check AI claims about course theory against the course.
- **Text size controls did nothing at first.** It built the style names at runtime, which our styling tool cannot see. Caught in testing; fixed by writing every size out in full.
- **A hint pointed to a hidden button.** In Simplify mode it said "Switch to With Outgrow" while that switch was hidden. Fixed so the hint only shows when the switch is visible.
- **Phone layout overlaps** on the landing page (numbers covering the title, the animation under the buttons). Found by checking at phone width; moved.
- **A failed deploy e-mail from Vercel.** Vercel tried to build our GitHub Pages preview branch, which is not an app. Fixed by turning deploys off for that branch only.
- **Bugs found by our own testing** and fixed by Jonas: Key Result checker, org chart, edit panel, step guides saying "done" too early, change plan losing fixes, iPhone zoom and sideways scrolling on phones.
- **Our redirections:** "too much info", "I don't understand the purpose", "do not redo the page, only the visuals", "the background is too empty, put content into boxes". We tried risky changes on a separate test branch (`try-home`) first, so the live version stayed safe.

## Data and safety

- All people and companies in the app (Loopa, Mia, Leo, …) are invented example data.
- No real personal data, no API keys, no passwords in the code or the repository.
- No login, no database: the app saves only in the user's own browser.

*Team: add any other AI tool you used yourself (and for what) before submitting.*
