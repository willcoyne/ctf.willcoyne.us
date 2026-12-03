/*
 * coyne ctf — content config
 * ------------------------------------------------------------------
 * This is the only file you need to edit to change what the site shows.
 *
 * featured  -> the one specific CTF that gets the big slot.
 * upcoming  -> the "coming soon" queue. Leave `name: null` to keep it
 *              redacted; give it a name when you're ready to reveal it.
 *
 * Dates are ISO 8601 strings, e.g. "2027-03-14T17:00:00-05:00".
 * Leave them null and the site shows "date tba".
 * Links left null render as disabled "soon" buttons.
 */
window.COYNE_CTF = {
  featured: {
    id: "ctf_00",
    name: "operation nightjar",
    tagline: "a multi-stage rsa challenge · one real flag, several convincing fakes",
    status: "challenge live",
    description:
      "An intercepted key server, a channel full of courier traffic, and a signing vault someone touched when they shouldn't have. Three stages, chained: each one hands you the value the next one needs. Every textbook attack along the way works, and almost all of them hand you a counterfeit.",
    start: null, // e.g. "2027-03-14T17:00:00-05:00" — turns on the countdown
    end: null, // e.g. "2027-03-16T17:00:00-05:00"
    clockNote: "// open now · no clock running", // shown when start is null
    format: "crypto · 3 stages",
    flagFormat: "NIGHTJAR{word_word_word_hex}",
    location: "online",
    categories: ["rsa", "factoring", "franklin–reiter", "crt fault", "decoys"],
    // buttons on the featured card, in order. a null url renders as a disabled "soon" button.
    links: [
      { label: "open challenge", url: "/nightjar/" },
      { label: "submit flag", url: "/nightjar/#submit", ghost: true },
    ],
    // Formspree form endpoint for flag submissions, e.g. "https://formspree.io/f/abcdwxyz".
    // null keeps the submit form on /nightjar/ disabled ("submissions open soon").
    submitEndpoint: "https://formspree.io/f/xgakggvj",
  },

  upcoming: [
    { id: "ctf_01", name: null, focus: "web exploitation", eta: "tba" },
    { id: "ctf_02", name: null, focus: "cryptography", eta: "tba" },
    { id: "ctf_03", name: null, focus: "binary exploitation", eta: "tba" },
    { id: "ctf_04", name: null, focus: "reverse engineering", eta: "tba" },
    { id: "ctf_05", name: null, focus: "forensics", eta: "tba" },
    { id: "ctf_06", name: null, focus: "osint", eta: "tba" },
    { id: "ctf_07", name: null, focus: "hardware / rf", eta: "tba" },
    { id: "ctf_08", name: null, focus: "cloud", eta: "tba" },
    { id: "ctf_09", name: null, focus: "ai / ml", eta: "tba" },
    { id: "ctf_10", name: null, focus: "king of the hill", eta: "tba" },
    { id: "ctf_11", name: null, focus: "attack / defense", eta: "tba" },
    { id: "ctf_12", name: null, focus: "???", eta: "tba" },
  ],
};
