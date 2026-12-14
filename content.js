/* =========================================================
   EDIT THIS FILE ONLY. Everything on the site comes from here.
   All text below is EXAMPLE content: replace it with your story.
   ========================================================= */

const SITE = {
  name: "Krrish",                         // shown huge in the header
  lastName: "",                           // optional second line, e.g. "Patel"
  role: "First-generation immigrant · Learning to build things",
  location: "New City, New Country",
  resumeUrl: "",                          // link to a PDF; leave "" to hide the button

  from: { code: "HOM", city: "Hometown", country: "Home Country" },
  to:   { code: "NEW", city: "New City",  country: "New Country" },
  arrivalDate: "2023-08-15",              // YYYY-MM-DD, drives "days since landing"
  distanceKm: 11800,                      // rough distance home → here

  // STOP 1 — About
  about: [
    "I moved here with two suitcases and no plan beyond 'figure it out.' I'm the first in my family to live abroad.",
    "I don't have a fancy résumé yet. What I have is three years of showing up: night shifts, evening classes, and a lot of small wins nobody sees. This site is where I keep track of them.",
  ],
  suitcase: ["English & Hindi", "Customer service", "HTML & CSS", "Learning JavaScript", "Showing up on time"],
  offTheClock: ["Cooking mom's recipes", "Cricket", "Long walks", "Calling home", "Photography"],

  // STOP 2 — Journey (oldest first). Small things count.
  milestones: [
    { date: "Aug 2023", title: "Landed", place: "Arrivals, Terminal 1",
      text: "Two suitcases, one backpack, and a phone number written on paper in case my battery died." },
    { date: "Sep 2023", title: "First month", place: "A shared basement room",
      text: "Opened a bank account, got a SIM card, learned the bus routes. Called home every night." },
    { date: "Nov 2023", title: "First job", place: "Night shifts",
      text: "Not my dream job, but my first paycheck in a new country. I learned how work culture here actually runs." },
    { date: "Mar 2024", title: "Back to studying", place: "Evenings & weekends",
      text: "Started teaching myself to code after shifts. Most nights: one tutorial and a lot of confusion." },
    { date: "Jan 2025", title: "My own place", place: "Small, but mine",
      text: "Signed my first lease. Bought a second-hand desk, the one I'm writing this from." },
  ],

  // STOP 3 — Passport stamps (front = label, back = story)
  stamps: [
    { label: "First Paycheck",  date: "2023", color: "red",   story: "Sent part of it home. Kept the pay stub." },
    { label: "Driver's Licence", date: "2024", color: "blue",  story: "Failed the first test. Passed the second." },
    { label: "Learned to Cook", date: "2023", color: "green", story: "Mom's recipes over video call, one dish a week." },
    { label: "Survived Winter", date: "2024", color: "blue",  story: "−25°C. Bought a real jacket after week one." },
    { label: "First Friend",    date: "2023", color: "red",   story: "A coworker who showed me where to buy groceries from home." },
    { label: "Hello World",     date: "2024", color: "green", story: "My first line of code that actually ran." },
    { label: "Credit Score",    date: "2025", color: "red",   story: "Built from zero. Nobody tells you that's a thing." },
    { label: "This Website",    date: "2026", color: "blue",  story: "Shipped. Not perfect. Live." },
  ],

  // STOP 4 — What I'm learning (0–100)
  learning: [
    { skill: "HTML & CSS", progress: 55, note: "Built this site with it" },
    { skill: "JavaScript", progress: 30, note: "The paper plane up top runs on it" },
    { skill: "Git & GitHub", progress: 35, note: "Committing every small step" },
    { skill: "Professional writing", progress: 70, note: "Emails, résumés, this page" },
  ],

  // STOP 5 — Built so far. status: "live" | "building" | "planned"
  projects: [
    { name: "This website", status: "live", url: "",
      text: "A personal site that tells my immigration story as a flight map. My first real project, written by hand.",
      tags: ["HTML", "CSS", "JavaScript"] },
    { name: "Budget tracker", status: "building", url: "",
      text: "A tiny app to track money sent home and money spent here. Because exchange rates are personal.",
      tags: ["JavaScript", "LocalStorage"] },
    { name: "Newcomer checklist", status: "planned", url: "",
      text: "Everything I wish someone had told me in my first 30 days: SIN, bank, phone, transit. Made for the next person who lands.",
      tags: ["Idea"] },
  ],

  // STOP 6 — Letters home: short reflections. Add a url to link out, or write the body here.
  letters: [
    { title: "The first winter", sub: "what −25°C taught me about patience", date: "Jan 2024", read: "3 min",
      tags: ["Growth", "Weather"],
      body: "Nobody warns you that the cold is also lonely. The sun sets at 4:30, everyone hurries home, and you don't have a home to hurry to yet. I learned to make plans for the dark hours: a library, a gym, a phone call. Spring came. It always does." },
    { title: "Two languages, one brain", sub: "thinking in one, working in another", date: "Jun 2024", read: "2 min",
      tags: ["Language", "Identity"],
      body: "For the first months I translated every sentence in my head before speaking. Now sometimes I dream in English and wake up confused. I think that's what belonging feels like at the start: a little confusing, and a little proud." },
    { title: "Why I started coding at 11pm", sub: "after the shift, before the sleep", date: "Mar 2025", read: "4 min",
      tags: ["Learning", "Work"],
      body: "I'm not the fastest learner. But I noticed that 30 minutes a night adds up to 180 hours a year. That's the whole strategy. Slowly, then steadily." },
  ],

  // STOP 7 — Next destinations. done: true shows a check.
  goals: [
    { text: "Ship my first personal website", done: true },
    { text: "Build 3 small projects and put them here", done: false },
    { text: "Land my first job in tech", done: false },
    { text: "Help the next person who just landed", done: false },
  ],

  // STOP 8 — Contact
  contact: {
    email: "you@example.com",
    linkedin: "https://www.linkedin.com/in/your-handle",
    github: "https://github.com/krrishh14",
  },
};
