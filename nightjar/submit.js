/* NIGHTJAR flag submission -> Formspree.
 * Endpoint lives in /ctfs.js (featured.submitEndpoint). Flags are never checked
 * in the browser: the real flag is not on this site. Submissions land in the
 * organizer's inbox and are verified by hand. */
(() => {
  "use strict";
  const form = document.getElementById("ccSubmit");
  if (!form) return;
  const status = document.getElementById("ccStatus");
  const button = form.querySelector("button");
  const cfg = (window.COYNE_CTF && window.COYNE_CTF.featured) || {};
  const endpoint = cfg.submitEndpoint;
  const SHAPE = /^NIGHTJAR\{[a-z]+_[a-z]+_[a-z]+_[0-9a-f]{6}\}$/;
  const KEY = "nightjar-submitted";

  const say = (msg, kind) => {
    status.textContent = msg;
    status.className = "cc-status" + (kind ? " " + kind : "");
  };
  const lock = (on) => {
    [...form.elements].forEach((el) => (el.disabled = on));
  };

  if (!endpoint) {
    lock(true);
    say("// submissions open soon.", "err");
    return;
  }

  try {
    if (localStorage.getItem(KEY)) {
      say("// this browser already sent a flag. the brief allows exactly one per team.", "err");
    }
  } catch (_) { /* storage unavailable: fine */ }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const team = String(data.get("team") || "").trim();
    const email = String(data.get("email") || "").trim();
    const flag = String(data.get("flag") || "").trim();
    data.set("flag", flag);

    if (!team) return say("// enter a team or handle.", "err");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return say("// enter a valid email.", "err");
    if (!SHAPE.test(flag)) return say("// that isn't shaped like NIGHTJAR{word_word_word_hex}.", "err");

    button.disabled = true;
    say("// transmitting...");
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok) {
        lock(true);
        try { localStorage.setItem(KEY, String(Date.now())); } catch (_) {}
        say("// received. flags are verified by hand; you'll hear back at the email you gave.", "ok");
      } else {
        const msg = body.errors ? body.errors.map((x) => x.message).join(", ") : `error ${res.status}`;
        say(`// not sent: ${msg}`, "err");
        button.disabled = false;
      }
    } catch (_) {
      say("// network error. try again in a moment.", "err");
      button.disabled = false;
    }
  });
})();
