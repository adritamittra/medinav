# MediNav CA-16

Demystifying healthcare access for Silicon Valley youth — a streamlined,
youth-centric navigator for teens on Medi-Cal in CA-16 (Rep. Sam Liccardo's
district) who need mental health support.

Built for the Congressional App Challenge.

## What it does

1. **Onboarding** — a first-run screen picks language (English/Spanish/
   Mandarin), a CA-16 city, and a Medi-Cal plan (SCFHP, Valley Health Plan,
   or Kaiser) — editable anytime from the sidebar.
2. **Find Care ("Smart-Match")** — tap how you'd rather get support (at
   school, a youth-only space, or telehealth) and see real, verified local
   providers — CHAC, Pacific Clinics, allcove, Kaiser Child Psychiatry,
   Gardner Health Services, Bill Wilson Center, and Santa Clara County
   Behavioral Health Urgent Care — each tagged if they match your selected
   plan. Coverage is strongest in Mountain View, Palo Alto, and San Jose;
   for other CA-16 cities (Half Moon Bay, Pacifica, etc.), a location-aware
   "search more" link fills the gap honestly instead of pretending full
   coverage exists.
3. **Transit-linked directions** — every provider has a real "Transit
   directions" button using Google's actual navigation URLs (VTA/Caltrain
   routes included automatically by Google Maps), plus a driving option.
   No API key needed — these are public Maps URLs, not an embed.
4. **Renewal Tracker** — a checklist mirroring the real BenefitsCal
   renewal process, with progress tracking and a demo reminder button
   (uses the browser's real Notification API).
5. **Jargon-Buster Dictionary** — searchable, plain-language definitions
   of confusing terms like EPSDT, Managed Care Plan, and Share of Cost.
6. **Help Now** — real crisis hotlines (988, and the California Youth
   Crisis Line at 1-800-843-5200, verified current as of this build) plus
   a keyword-based chatbot that immediately surfaces those hotlines if it
   detects crisis language, instead of trying to handle it itself.

Everything works in English, Spanish, Mandarin, and Vietnamese throughout
— not just the content, but the navigation and buttons too. Vietnamese
was added specifically because CA-16's coastal communities (Half Moon Bay,
Pacifica) have a real Vietnamese-speaking population, per the district
research this app is grounded in.

7. **Voice input** — the chatbot has a real 🎤 microphone button using
   the browser's built-in Speech Recognition API (not a mockup). It
   listens in whichever of the four languages is currently selected.
   Supported in Chrome, Edge, and Safari; not in Firefox, and it needs
   HTTPS or `localhost` to work (so use Live Server or `python3 -m
   http.server`, not double-clicking `index.html` directly, if the mic
   button doesn't respond).

## Setting up real Google Maps search

Find Care now has a genuinely functional "📍 Use my location" button — it
uses the browser's real Geolocation API plus Google's real Places API, not
mock data. To activate it:

1. Go to https://console.cloud.google.com/, create a project
2. Enable **"Places API"** and **"Maps JavaScript API"**
3. Credentials → Create API key → restrict it to your domain (or
   `localhost` while testing)
4. Open `app.js`, find `const GOOGLE_MAPS_API_KEY = 'YOUR_GOOGLE_MAPS_API_KEY';`
   near the top, and paste your real key in

Until a real key is set, clicking the button explains exactly what's
missing instead of failing silently. Google's free monthly credit
comfortably covers demo-level usage.

Results from this live search are clearly marked as **not** hand-verified
for Medi-Cal acceptance (unlike the 7 clinics above them) — the app tells
the user to call ahead and confirm, since Google Places has no way to know
a clinic's insurance policies.

## Installing it as an app (PWA)

MediNav is a real Progressive Web App now — installable to a phone or
laptop home screen, with its own icon and a standalone window (no browser
address bar), and it keeps working without an internet connection once
it's been opened at least once.

**On a phone:** open the site in Chrome (Android) or Safari (iPhone) →
tap the browser's menu → "Add to Home Screen" / "Install app".

**On a laptop:** open in Chrome or Edge → look for an install icon (⊕ or
a small monitor icon) in the address bar → click Install.

This needs three extra files, already included: `manifest.json` (app
name, icon, colors), `sw.js` (the service worker that caches files for
offline use), and `icon-192.png` / `icon-512.png` (the app icon,
generated to match the existing brand mark). No extra setup needed —
they just need to stay in the same folder as `index.html`.

One real limitation worth knowing: the offline cache covers the app
itself, but **live features still need internet** — the Google Places
search and real-time directions can't work offline, since they're live
data from Google, not something that can be cached in advance.

## Running it locally

No build step, no dependencies.

```bash
cd medinav
python3 -m http.server 8000
# then visit http://localhost:8000
```

Or just double-click `index.html`.

## Deploying it (free)

Same as before — drag the folder into https://app.netlify.com/drop for an
instant live URL, or push to GitHub and turn on GitHub Pages.

## What's real vs. what's a placeholder, and why

Being upfront about this matters for a submission write-up:

- **Provider contact info** (addresses, phone numbers) is real, verified
  by web search at build time — not invented.
- **Crisis hotline numbers** are real and verified.
- **Transit directions** are real Google Maps links — genuinely functional,
  no API key needed.
- **Translation** is pre-written sample data, not a live translation API.
  Going live would mean wiring `bi()`/`biText()` calls to a real
  translation or LLM API.
- **The chatbot** is keyword matching, not a real AI — see the `TODO`
  comment directly above `detectChatIntent()` in `app.js` for exactly
  what to change for a production version. Crisis-word detection is
  checked first, before any other logic, and is intentionally broad
  (better to over-trigger toward hotline resources than miss a real one).
- **The reminder notification** is a real, working browser notification
  (not a mockup) — but only fires on demand from the button, since real
  scheduled push notifications need a backend server, which a static
  front-end can't do alone.

## Next steps (good material for a "future work" section)

- Real FHIR API integration with Santa Clara Family Health Plan's public
  developer portal for a live, auto-updating provider directory.
- A real backend for scheduled renewal reminders (not just on-demand demo).
- Expanding language support to Vietnamese, per the original CA-16
  demographic research this app is based on.
