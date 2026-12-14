/* =========================================================
   EDIT THIS FILE ONLY — everything on the site comes from here.
   All text below is EXAMPLE content. Replace it with your story.
   ========================================================= */

const SITE = {
  name: "Krrish",                       // your first name (or full name)
  tagline: "First-generation immigrant. Slowly, steadily, building a life from two suitcases.",

  from: { code: "HOM", city: "Hometown", country: "Home Country" },
  to:   { code: "NEW", city: "New City",  country: "New Country" },
  arrivalDate: "2023-08-15",            // YYYY-MM-DD — drives the "days since landing" counter

  contact: {
    email: "you@example.com",
    linkedin: "https://www.linkedin.com/in/your-handle",
    github: "https://github.com/krrishh14",
  },

  // Flight log — your timeline, oldest first. Small things count.
  milestones: [
    { date: "Aug 2023", title: "Landed", place: "Arrivals, Terminal 1",
      text: "Two suitcases, one backpack, and a phone number written on paper in case my battery died." },
    { date: "Sep 2023", title: "First month", place: "A shared basement room",
      text: "Opened a bank account, got a SIM card, learned the bus routes. Called home every night." },
    { date: "Nov 2023", title: "First job", place: "Night shifts",
      text: "Not my dream job — but my first paycheck in a new country. I learned how work culture here actually runs." },
    { date: "Mar 2024", title: "Started studying again", place: "Evenings & weekends",
      text: "Began teaching myself to code after shifts. Most nights it was one tutorial and a lot of confusion." },
    { date: "Jan 2025", title: "Moved into my own place", place: "Small, but mine",
      text: "Signed my first lease. Bought a second-hand desk — the one I'm writing this from." },
    { date: "Now", title: "Building in public", place: "This website",
      text: "My first real project is the site you are looking at. Every update is progress you can see." },
  ],

  // Passport stamps — small wins. Front = short label, back = the story.
  stamps: [
    { label: "First Paycheck", date: "2023", color: "red",   story: "Sent part of it home. Kept the pay stub." },
    { label: "Driver's Licence", date: "2024", color: "blue",  story: "Failed the first test. Passed the second." },
    { label: "Learned to Cook", date: "2023", color: "green", story: "Mom's recipes over video call, one dish a week." },
    { label: "Survived Winter", date: "2024", color: "blue",  story: "−25°C. Bought a real jacket after week one." },
    { label: "First Friend Here", date: "2023", color: "red",   story: "A coworker who showed me where to buy groceries from home." },
    { label: "Hello World", date: "2024", color: "green", story: "My first line of code that actually ran." },
    { label: "Credit Score", date: "2025", color: "red",   story: "Built from zero. Nobody tells you that's a thing." },
    { label: "This Website", date: "2026", color: "blue",  story: "Shipped. Not perfect. Live." },
  ],

  // Carry-on — what you brought with you that no customs officer could see.
  carryOn: [
    { icon: "🧳", title: "Work ethic", text: "Watched my parents work hard without complaint. I do the same." },
    { icon: "🗣️", title: "Two languages", text: "I think in one, work in another, and dream in both." },
    { icon: "🌱", title: "Patience", text: "Nothing here came fast. Everything here came eventually." },
    { icon: "🤝", title: "Gratitude", text: "For every stranger who gave directions, advice, or a chance." },
  ],

  // Currently boarding — what you're learning right now (0–100).
  learning: [
    { skill: "HTML & CSS", progress: 55, note: "Built this site with it" },
    { skill: "JavaScript", progress: 30, note: "The plane on this page moves because of it" },
    { skill: "Git & GitHub", progress: 35, note: "Committing every small step" },
    { skill: "Professional English writing", progress: 70, note: "Emails, résumés, this page" },
  ],

  // Next destinations — goals. done: true shows a checked box.
  goals: [
    { text: "Ship my first personal website", done: true },
    { text: "Build 3 small projects and put them here", done: false },
    { text: "Land my first job in tech", done: false },
    { text: "Help the next person who just landed", done: false },
  ],
};
