"""Publish a generated NIGHTJAR instance into this site at /nightjar/.

    python tools/publish_nightjar.py <build_dir> [--brief path/to/README_CHALLENGER.md]

<build_dir> is the output of `nightjar.cli new --out <build_dir>` (it contains
challenge/, secret.json, answer_key.json). Only the public challenge files are
copied. The flag submission form (Formspree, configured in /ctfs.js) and a link
back to the main site are injected into the page.

Safety: the script refuses to write anything if the real flag from
answer_key.json would appear in any published file. Decoy flags in the page
(the HTML comment and JSON-LD block) are intentional and left untouched.
"""
import argparse
import json
import os
import re
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "nightjar")

STYLE = """
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
  /* coyne ctf additions */
  nav a.cc-home { color: var(--ink-dim); }
  .cc-submit { display: grid; gap: 14px; max-width: 560px; margin: 22px 0 0; }
  .cc-submit label { display: grid; gap: 6px; font-family: var(--mono); font-size: 12px;
    letter-spacing: .04em; color: var(--ink-dim); }
  .cc-submit input { font: 15px var(--mono); color: var(--ink); background: #0a120d;
    border: 1px solid var(--line); border-radius: 5px; padding: 11px 12px; width: 100%; }
  .cc-submit input:focus { outline: none; border-color: var(--accent); }
  .cc-submit input:disabled { opacity: .5; }
  .cc-submit button { justify-self: start; font: 600 13px var(--mono); letter-spacing: .04em;
    color: #06100a; background: var(--accent); border: 0; border-radius: 4px; padding: 11px 18px;
    cursor: pointer; }
  .cc-submit button:disabled { background: var(--line); color: var(--ink-dim); cursor: not-allowed; }
  .cc-hp { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0; }
  .cc-status { font-family: var(--mono); font-size: 13px; margin: 0; min-height: 1.4em; }
  .cc-status.ok { color: var(--accent); }
  .cc-status.err { color: var(--warn); }
</style>
"""

FORM = """
  <form class="cc-submit" id="ccSubmit" novalidate>
    <label>team or handle
      <input name="team" required maxlength="60" autocomplete="nickname" />
    </label>
    <label>contact email (so we can confirm your solve)
      <input name="email" type="email" required maxlength="120" autocomplete="email" />
    </label>
    <label>flag
      <input name="flag" required maxlength="80" spellcheck="false" autocomplete="off"
             autocapitalize="off" placeholder="NIGHTJAR{word_word_word_hex}" />
    </label>
    <input class="cc-hp" type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true" />
    <input type="hidden" name="instance" value="{instance}" />
    <input type="hidden" name="_subject" value="nightjar flag submission" />
    <button type="submit">submit flag</button>
    <p class="cc-status" id="ccStatus" role="status" aria-live="polite"></p>
  </form>
"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("build")
    ap.add_argument("--brief", default=None, help="README_CHALLENGER.md to publish alongside")
    a = ap.parse_args()

    key = json.load(open(os.path.join(a.build, "answer_key.json"), encoding="utf-8"))
    real_flag, instance = key["flag"], key["instance_id"]
    src = os.path.join(a.build, "challenge")

    html = open(os.path.join(src, "nightjar_ctf.html"), encoding="utf-8").read()
    md = open(os.path.join(src, "nightjar_ctf.md"), encoding="utf-8").read()

    def inject(pattern, repl, text, what):
        new, n = re.subn(pattern, repl, text, count=1, flags=re.S)
        if n != 1:
            sys.exit(f"could not find anchor for {what}; page layout changed?")
        return new

    html = inject(r"(</head>)", STYLE + r"\1", html, "style")
    html = inject(r'(<a class="brand" href="#top">NIGHTJAR</a>)',
                  r'\1\n  <a class="cc-home" href="/">&larr; coyne ctf</a>', html, "nav link")
    html = inject(r'(<section id="submit">.*?)(</section>)',
                  lambda m: m.group(1) + FORM.replace("{instance}", instance) + m.group(2), html, "submit form")
    html = inject(r"(</body>)", '<script src="/ctfs.js"></script>\n<script src="submit.js"></script>\n\\1',
                  html, "scripts")

    files = {"index.html": html, "nightjar_ctf.md": md}
    if a.brief:
        files["README_CHALLENGER.md"] = open(a.brief, encoding="utf-8").read()

    for name, body in files.items():
        if real_flag in body:
            sys.exit(f"REFUSING: real flag found in {name}. nothing written.")

    os.makedirs(OUT, exist_ok=True)
    for name, body in files.items():
        with open(os.path.join(OUT, name), "w", encoding="utf-8", newline="\n") as f:
            f.write(body)
    print(f"published instance {instance} -> {os.path.relpath(OUT, ROOT)}/ ({', '.join(files)})")


if __name__ == "__main__":
    main()
