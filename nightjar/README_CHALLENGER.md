# Operation NIGHTJAR — Challenger Brief

A multi-stage RSA challenge. One real flag. Several convincing fakes.

## Flag format

`NIGHTJAR{word_word_word_hex}` — e.g. `NIGHTJAR{ember_tide_copper_4b9658}`.
Submit exactly one. You will find four or five strings in this shape along the way.
Only one is real.

## How it's built

Three artifacts recovered from a compromised network:

1. **Key server** — four RSA public keys, one intercept each.
2. **Courier channel** — a day of frames, plus a legacy broadcast.
3. **Signing vault** — an audit log it signed, and four sealed slot payloads.

The stages are **sequential**: what you recover in stage 1 is the key to stage 2,
and stage 2 tells you which part of stage 3 matters. Solve them in order.

## The one rule that matters

A string shaped like a flag is **not** the flag until you've earned it.

The operators who ran this network kept announcing "release codes" in cleartext,
and kept making textbook mistakes that hand you those codes for free. Each one is
a real vulnerability. Each one "works." None of them gives you the real flag — they
give you a counterfeit that looks exactly as legitimate. If a flag arrived because
a message told you it was the release code, you've been had.

The **only** authority on which code actually went live is the vault, and only by
verifying signatures — not by reading what the log *says* in prose.

## What you'll need

- A way to do big-integer math (Python, SageMath, PARI/GP, etc.).
- Standard RSA attack knowledge — and the judgment to notice when the "obvious"
  attack is bait rather than the path.
- For in-person events: a short **field code** handed out at the registration desk.
  The final slots are sealed with it; you cannot finish the last step without it.
  (If your event is online, the organizer may have disabled this.)

## Difficulty

Intermediate-to-advanced crypto. No stage needs exotic math, but the chain is
unforgiving: a wrong turn early (and there are several inviting wrong turns)
quietly corrupts everything downstream, and you'll get a flag-shaped string that
fails on submission with no explanation of why.

Good hunting.

---

*Each team's instance is unique: different keys, different flag, different live
slot, different field code. A solution from another team will not transfer.*
