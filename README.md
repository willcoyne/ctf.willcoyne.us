# ctf.willcoyne.us

**coyne ctf** — a small static site for my capture the flag competitions. Scrolling moves a camera
through depth: screens unfold toward you, the "coming soon" queue spirals past, and a tesseract
rotates through its fourth axis in the background.

No build step. Plain HTML, CSS, and JS.

## Editing content

Everything you'd change lives in [`ctfs.js`](ctfs.js):

- `featured`: the one CTF in the big slot (name, dates, format, categories, register link).
  Set `start`/`end` to ISO dates to turn on the live countdown. Set `registerUrl` to enable the button.
- `upcoming`: the coming-soon queue. `name: null` keeps a card redacted. Give it a name to reveal it.

## Run locally

```sh
python -m http.server 8000
# open http://localhost:8000
```

## Deploy (GitHub Pages)

1. Repo **Settings → Pages**: source = `Deploy from a branch`, branch = `main`, folder = `/ (root)`.
2. At your DNS provider for `willcoyne.us`, add a record:
   `CNAME  ctf  →  willcoyne.github.io`
3. Back in Pages settings, confirm the custom domain reads `ctf.willcoyne.us`
   (the `CNAME` file sets it), then tick **Enforce HTTPS** once the certificate is issued.

## Accessibility

Users with `prefers-reduced-motion` (or browsers without 3D transforms) get a flat, normally
scrolling layout with the same content.

## NIGHTJAR (featured CTF)

The challenge page lives at [`/nightjar/`](nightjar/). It is a generated instance
from the NIGHTJAR package: one shared instance, online, no field code.

- **Secrets stay out of this repo.** The generator output (`secret.json`,
  `answer_key.json`, `ORGANIZER_GUIDE.md`) lives in the private package folder,
  not here. `.gitignore` blocks those filenames as a backstop.
- **The decoy flags in `nightjar/index.html` are intentional** (an HTML comment and a
  JSON-LD block that feed fake flags to scrapers). Don't remove them.
- **Submissions** go to Formspree. Set `featured.submitEndpoint` in `ctfs.js` to your
  form URL (`https://formspree.io/f/<id>`); until then the form shows "submissions open
  soon". Check each submission against the real flag in your private `answer_key.json`.
  A submission matching one of `decoy_flags` means the team fell for a trap.

### Regenerating

```sh
# in the private package (outside this repo)
cd nightjar_pkg/backend
python -m nightjar.cli new --out ../build/main --no-field-code
python -m nightjar.cli solve ../build/main/secret.json      # must print PASS

# back in this repo
python tools/publish_nightjar.py <path-to>/nightjar_pkg/build/main \
  --brief <path-to>/nightjar_pkg/challenge/README_CHALLENGER.md
```

The publish script copies only the public files, injects the submit form, and refuses
to write anything if the real flag would end up in a published file.
