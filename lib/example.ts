import type { Team } from "./types";

// Invented example: Loopa, a second-hand clothing swap app (3 founders, 9 hires).
export function exampleTeam(): Team {
  const people: Team["people"] = [
    { id: "mia", name: "Mia", title: "Co-founder & CEO", start: "2024-09-01", founder: true, reportsTo: [], hours: 62 },
    { id: "jonas", name: "Jonas", title: "Co-founder & CTO", start: "2024-09-01", founder: true, reportsTo: [], hours: 48 },
    { id: "ava", name: "Ava", title: "Co-founder & COO", start: "2024-09-01", founder: true, reportsTo: [], hours: 46 },
    { id: "leo", name: "Leo", title: "Growth Marketer", start: "2026-03-02", founder: false, reportsTo: ["mia", "ava"] },
    { id: "noor", name: "Noor", title: "Product Designer", start: "2025-11-03", founder: false, reportsTo: ["jonas"] },
    { id: "sam", name: "Sam", title: "Junior Developer", start: "2026-10-05", founder: false, reportsTo: ["jonas"] },
    { id: "kai", name: "Kai", title: "Full-stack Developer", start: "2025-06-16", founder: false, reportsTo: ["jonas"] },
    { id: "zoe", name: "Zoe", title: "Community Manager", start: "2026-01-12", founder: false, reportsTo: ["mia"] },
    { id: "eli", name: "Eli", title: "Customer Support Lead", start: "2025-09-01", founder: false, reportsTo: ["ava"] },
    { id: "rhea", name: "Rhea", title: "Ops & Finance Associate", start: "2026-09-14", founder: false, reportsTo: ["ava"] },
    { id: "tomas", name: "Tomas", title: "Partnerships & Sales", start: "2026-05-04", founder: false, reportsTo: ["mia"] },
    { id: "lina", name: "Lina", title: "Content Creator", start: "2026-02-02", founder: false, reportsTo: ["mia"] },
  ];

  const tasks: Team["tasks"] = [
    { id: "t1", founderId: "mia", task: "Fundraising & investor updates", hours: 14, hireCould: false, handTo: "", decider: "mia" },
    { id: "t2", founderId: "mia", task: "Final hiring interviews", hours: 8, hireCould: false, handTo: "", decider: "mia" },
    { id: "t3", founderId: "mia", task: "Posting on TikTok & Instagram", hours: 6, hireCould: true, handTo: "lina", decider: "lina" },
    { id: "t4", founderId: "mia", task: "Answering customer DMs", hours: 5, hireCould: true, handTo: "eli", decider: "mia" },
    { id: "t5", founderId: "mia", task: "Approving every invoice", hours: 3, hireCould: true, handTo: "rhea", decider: "mia" },
    { id: "t6", founderId: "mia", task: "Writing the weekly newsletter", hours: 4, hireCould: true, handTo: "lina", decider: "lina" },
    { id: "t7", founderId: "mia", task: "Running payroll", hours: 3, hireCould: true, handTo: "rhea", decider: "rhea" },
    { id: "t8", founderId: "mia", task: "Brand partnership calls", hours: 6, hireCould: true, handTo: "tomas", decider: "tomas" },
    { id: "t9", founderId: "jonas", task: "Code reviews", hours: 8, hireCould: false, handTo: "", decider: "jonas" },
    { id: "t10", founderId: "jonas", task: "App architecture", hours: 10, hireCould: false, handTo: "", decider: "jonas" },
    { id: "t11", founderId: "ava", task: "Logistics partner contracts", hours: 6, hireCould: false, handTo: "", decider: "ava" },
  ];

  const roles: Team["roles"] = {
    leo: {
      owns: "Paid ads, referral programme, campus ambassadors",
      decides: "Ad budget split up to €2,000/month",
      objective: "Make Loopa the first app students think of for swapping clothes",
      krs: ["Reach 15,000 monthly active users by 31 Mar 2027", "Make the brand more known among students"],
      rhythm: "Weekly 1:1",
    },
    noor: {
      owns: "App design and the design system",
      decides: "Visual and UX details of shipped features",
      objective: "Make swapping feel effortless",
      krs: ["Cut listing time from 4 to 2 minutes by 31 Mar 2027", "Raise app store rating from 4.1 to 4.5 by 30 Jun 2027"],
      rhythm: "Every two weeks",
    },
    sam: {
      owns: "Bug fixes and small features in the swap flow",
      decides: "How to fix a bug once it is assigned",
      objective: "Become a confident contributor to the app",
      krs: ["Ship 10 merged pull requests by 31 Jan 2027", "Fix 15 bugs from the backlog by 28 Feb 2027"],
      rhythm: "Daily check-in",
    },
    kai: {
      owns: "Backend, payments and app performance",
      decides: "Technical choices inside the backend",
      objective: "Keep the app fast and reliable while we grow",
      krs: ["Keep uptime at 99.5% every month until 30 Jun 2027", "Bring checkout load time under 2 s by 31 Mar 2027"],
      rhythm: "Every two weeks",
    },
    zoe: {
      owns: "Discord community and swap events",
      decides: "Event themes and community rules",
      objective: "Build a community that brings friends along",
      krs: ["Grow Discord to 3,000 members by 31 Mar 2027", "Host 6 local swap events by 30 Jun 2027"],
      rhythm: "Weekly 1:1",
    },
    eli: {
      owns: "Customer support inbox and DMs",
      decides: "Refunds up to €50",
      objective: "Every user feels heard within the same day",
      krs: ["Reply to 90% of tickets within 4 h by 28 Feb 2027", "Reach a support satisfaction score of 4.6 by 31 Mar 2027"],
      rhythm: "Weekly 1:1",
    },
    rhea: {
      owns: "Invoices, payroll and monthly bookkeeping",
      decides: "Invoices up to €1,000",
      objective: "Founders never touch routine admin again",
      krs: ["Close the books by the 5th working day, every month from 31 Jan 2027", "Pay 100% of invoices on time by 31 Mar 2027"],
      rhythm: "Daily check-in",
    },
    tomas: {
      owns: "Brand partnerships and B2B sales",
      decides: "Partnership deals up to €5,000",
      objective: "Turn brands into Loopa fans",
      krs: ["Sign 8 brand partners by 31 Mar 2027", "Generate €25,000 partner revenue by 30 Jun 2027"],
      rhythm: "Weekly 1:1",
    },
    lina: {
      owns: "TikTok, Instagram and the newsletter",
      decides: "What we post and when",
      objective: "Our content is what people share with friends",
      krs: ["Grow TikTok to 50,000 followers by 31 Mar 2027", "Keep newsletter open rate above 45% until 30 Jun 2027"],
      rhythm: "Weekly 1:1",
    },
  };

  const lead: Team["lead"] = {
    leo: { competence: "some", commitment: "variable", current: "S2" },
    noor: { competence: "high", commitment: "high", current: "S4" },
    sam: { competence: "low", commitment: "high", current: "S4" },
    kai: { competence: "high", commitment: "variable", current: "S3" },
    zoe: { competence: "some", commitment: "high", current: "S3" },
    eli: { competence: "high", commitment: "high", current: "S4" },
    rhea: { competence: "low", commitment: "high", current: "S1" },
    tomas: { competence: "some", commitment: "low", current: "S2" },
    lina: { competence: "high", commitment: "variable", current: "S3" },
  };

  const pulse: Team["pulse"] = {
    leo: [4, 3, 1, 3, 4],
    noor: [4, 4, 3, 4, 4],
    sam: [3, 3, 2, 4, 3],
    kai: [4, 4, 2, 3, 4],
    zoe: [4, 4, 2, 3, 3],
    eli: [3, 4, 2, 3, 4],
    rhea: [4, 3, 3, 2, 3],
    tomas: [3, 3, 2, 3, 3],
    lina: [4, 4, 2, 4, 4],
  };

  const adkar: Team["adkar"] = {
    leo: [true, true, false, false, false],
    noor: [true, true, true, true, false],
    sam: [true, true, false, false, false],
    kai: [true, true, true, true, true],
    zoe: [true, true, true, false, false],
    eli: [true, true, true, true, false],
    rhea: [true, true, false, false, false],
    tomas: [true, false, false, false, false],
    lina: [true, true, true, true, true],
  };

  return { company: "Loopa", people, tasks, roles, lead, pulse, adkar };
}

export function blankTeam(): Team {
  return {
    company: "",
    people: [{ id: "f1", name: "", title: "Co-founder", start: "", founder: true, reportsTo: [], hours: 50 }],
    tasks: [],
    roles: {},
    lead: {},
    pulse: {},
    adkar: {},
  };
}
