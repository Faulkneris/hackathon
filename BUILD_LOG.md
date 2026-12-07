# Outgrow · Build log

**Team:** [first names]
**Challenge:** E3 · From 5 to 25: Outgrowing the Founders (MNG296)
**App link:** https://hackathon-roan-xi.vercel.app (landing page) · https://hackathon-roan-xi.vercel.app/app (the tool)
**GitHub repository:** https://github.com/Faulkneris/hackathon

---

## What we built

Outgrow is a management tool for start-ups growing from 5 to 25 people. At that size every new hire adds questions, decisions and approvals that land on the founders, so the founders become the bottleneck. Outgrow walks the founders through six short steps, each based on a model from the course, finds the problems in their team and suggests a fix they can apply with one click. At the end it puts every fix in order as a change plan they can paste into the team chat.

It opens with an invented example start-up, **Loopa**: 3 founders (Mia, Jonas, Ava) and 9 hires, with a CEO working 62 hours a week. No login, no database, no API keys. Data stays in the browser tab and is never sent to a server.

---

## First prompt (copied exactly)

We started on challenge E2 with an app called FairCall (commits `a626b1a`, `3c8b5cc`) and switched to E3 at 09:49 (commit `2e3527b`, "Switch to E3: Outgrow version 1").

> [paste the first Outgrow prompt here, word for word]

*(Log keeper: copy this from the build session. It must be word for word.)*

---

## Three biggest changes we asked the AI for

1. **Growth simulator as the first screen** (`1dc6017`, 10:06). A slider from 5 to 25 people shows the busiest founder's hours a week, and when each problem appears (two bosses, founder over 50 h, decisions queueing up, span of control). A toggle compares "Today" with "With Outgrow". This turned the app from a questionnaire into something that shows the problem before it happens.
2. **Simplify: one problem, less text** (`f98da82`, `44da5aa`, `4822853`). We cut the app down to one problem, the founder bottleneck. Every step got a one-line guide ("N to fix" or "✓ done"), one-click fixes ("Hand off all", "Fix all"), and an Appearance menu (text size, colour presets, high contrast) plus a Simplify view with fewer fields and bigger controls.
3. **Landing page** (`16e5d9e`, `d4e95d6`, `5b75cf6`). A scroll story at `/`: the team grows from 5 to 25, the founders turn red past 50 hours, then Outgrow rewires the team into one boss each with team leads. The tool moved to `/app`.

---

## What the AI got wrong, and how we fixed it

- **Course theory.** An AI assistant first guessed the wrong framework for a course model (the "four lenses" in the FairCall version). We checked the MNG296 study guide and corrected the prompt. Lesson: check every AI claim about course theory against the course material.
- **The Key Result checker passed bad goals and failed good ones.** It counted words like "Decrease", "marketing" or "Junior" and decimals like 4.5 as dates. We rewrote the date check so a Key Result needs a real number and a real date (`4e5d05a`).
- **The org chart hid people.** Hires who reported to a team lead instead of a founder did not appear anywhere. We made the chart show each person's own reports under them, and listed hires with no manager in a separate box (`4e5d05a`).
- **The step guides said "done" too early.** A step showed ✓ while a hire still had no manager or no goal at all. We made each count include every open problem (`5c70007`).
- **The change plan forgot fixes once they were applied.** After "Hand off" or a leadership style switch, the step disappeared from the plan. We kept them in the plan, written as actions for the team ("Hand over … to …; … decides it from now on") (`d346aae`).
- **Phone problems found in our own testing.** iPhones zoomed in when typing, some screens scrolled sideways, buttons were too small to tap, the Appearance menu opened half off the screen, and labels on the landing page overlapped (`1404ba4`, `71bae64`).

---

## The course models inside our app, and where the user sees them

| Where in the app | Course model | What the user sees and does |
|---|---|---|
| The problem (first screen) | Growth of the organisation | Drags team size from 5 to 25 and sees the busiest founder's hours pass the 50 h limit, then compares "With Outgrow". |
| Step 1 · Team | Fayol: unity of command, scalar chain, span of control | Org chart. Anyone with two bosses is red; the user keeps one manager. Founders with more than 5 reports are flagged. |
| Step 2 · Hand off | Fayol: division of work; authority = responsibility | Lists every task the founders still do. The user hands tasks to hires, and the hire decides them from then on. Founder hours drop under 50. |
| Step 3 · Goals | OKRs | One objective per hire. Every Key Result must have a number and a date, or it is marked "not measurable". |
| Step 4 · Leadership | Situational leadership (Hersey & Blanchard) | Rates each hire's competence and commitment, shows the development level (D1–D4) and the style they need (S1–S4), and switches style in one click. |
| Step 5 · Pulse | Hawthorne studies → psychological safety | Pass the phone: each hire answers 5 questions privately. The founders see only the team averages and the lowest score. |
| Step 6 · Change plan | Lewin (unfreeze, change, refreeze), Kotter's 8 steps, ADKAR | Every fix from steps 1–5, in Lewin's order and labelled with Kotter's step. ADKAR shows who is not on board yet and where they are stuck. Copy button for the team chat. |

---

## AI-use declaration

| Tool | What for | What we checked | What we changed |
|---|---|---|---|
| Claude Code (Anthropic) | Wrote the app code from our prompts; ran builds; committed and pushed to GitHub | Clicked through every screen on a laptop and in phone-sized windows; checked the numbers against the app's growth model | Cut the app down to one problem (founder bottleneck); fixed the bugs listed above |
| Claude (chat) | Planning and matching course models to screens | Every theory term against the MNG296 course material | Corrected theory mistakes before building |
| Vercel | Hosting the public link | Opens logged out in a private window | — |

All data in the app is invented example data (Loopa and its team). No real personal data, no API keys, no passwords in the code or repository.
