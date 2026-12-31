# Demo Video Script — PawSponsor (≤3:00, hook in first 20 seconds)

Judges shortlist the Top 100 from this video. Hook first, no logo intro, no "hi my name is".
Record the LIVE site: https://pawsponsor.devhunzila.site (real model is deployed there).
Voiceover in English. Burn in captions (text below) — many judges watch muted.

---

## Second-by-second script

### 0:00–0:20 — HOOK (20s)
- **Screen:** Open directly on the demo campaigns section, ranked by urgency. Kopi (senior cat, waiting 150 days) is at/near the top. Slow scroll so the ranking and "Waiting 150 days" are readable. Cursor rests on Kopi's card.
- **VO:** "This cat has waited 150 days. Not because nobody cares — because nobody was asked the right way. PawSponsor uses machine learning to fund the pets who wait longest, first."
- **Caption:** `150 days waiting. ML-ranked fundraising for the longest-waiting pets.`

### 0:20–0:45 — PROBLEM IN ONE LINE + CREATE (25s)
- **Screen:** Scroll up to hero (show the fictional/simulated demo note briefly — honesty), then to "Create campaign". Form is pre-filled with Milo. Change ONE field live to prove fresh input works: set Days already waiting to 74 (already default) and Photos to 2. Click the score/submit button.
- **VO:** "Almost half the pets in PetFinder's own data wait over a month. A rescuer enters a pet in under a minute — and our model, trained on 14,993 real profiles in the public Kaggle notebook, estimates the chance this pet waits 31 days or more."
- **Caption:** `Trained on 14,993 official profiles · P(wait 31+ days)`

### 0:45–1:15 — SCORE, EXPLANATION, TIERS (30s)
- **Screen:** Result panel: urgency score, long-stay risk %, photo score, explanation line ("Urgency blends long-stay risk… Model: official PetFinder Adoption Prediction train.csv"). Then the RM20/50/120/250 tiers with **Recommended** highlighted. Hover the recommended tier.
- **VO:** "Milo is high risk: few photos, not sterilised, not vaccinated. PawSponsor says exactly what to fix — and recommends a concrete ask. Not 'please donate', but RM120 for vaccination and deworming. Small, itemised, believable."
- **Caption:** `Urgency = model risk + days waiting + medical need · Recommended: RM120`

### 1:15–1:40 — DONOR MATCH + WHATSAPP PACK (25s)
- **Screen:** Donor match panel (keep the "synthetic demo logic" tag visible). Then campaign story text; click **Copy WhatsApp message**; show the copied message text. Do NOT actually send a WhatsApp message on camera.
- **VO:** "It suggests who to ask first — this segment logic is a labelled synthetic demo — then writes the story and a WhatsApp message in one click. Rescuers share where their community already is. No ads, no new app, zero paid APIs: the model runs in the browser."
- **Caption:** `One-click story + WhatsApp pack · $0 inference, in-browser model`

### 1:40–2:10 — DONATE, SIMULATED (30s)
- **Screen:** "Fund this campaign (simulated checkout)" panel. Select the RM50 tier, enter a donor name, click **Donate (simulated)**. Progress bar moves; certificate appears. Keep "simulated" labels in frame.
- **VO:** "Donors fund a named item and watch public progress. This checkout is simulated for the demo — no real money moves. In production, payment goes through a licensed gateway straight to the shelter's verified account. We never hold the money."
- **Caption:** `Simulated checkout — production: licensed gateway → shelter account`

### 2:10–2:40 — COST + HONESTY + NOTEBOOK (30s)
- **Screen:** Cost transparency / trust sections on the live site. Then cut to the Kaggle notebook (public version): metrics table (HistGB 0.6628 / RF 0.6467 / Logistic 0.6211 ROC-AUC), calibration/error-slice cells. 3–4 seconds per shot, no lingering.
- **VO:** "Running cost: under two dollars per thousand users — static hosting, in-browser inference, no GPU. We never scrape PetFinder. Synthetic demo data is labelled synthetic. And the notebook shows everything: baselines, cross-validation, calibration, error slices — including why we ship the simpler, explainable model."
- **Caption:** `<$2 / 1,000 users · No scraping · Full notebook: AUC 0.66 best model`

### 2:40–3:00 — CLOSE (20s)
- **Screen:** Back to hero + live URL large on screen. End card (last 3s): `pawsponsor.devhunzila.site` + GitHub repo + notebook link.
- **VO:** "PawSponsor. Aim donor attention with a model, itemise the ask, share it on WhatsApp — and the pets who wait longest stop waiting unfunded. Try the live demo below; judges can test it with fresh inputs right now."
- **Caption:** `pawsponsor.devhunzila.site — try it with your own pet`

**Total VO:** ~430 words ≈ 2:50 at a calm pace. If over time, cut the 2:10 notebook shot first, never the hook.

---

## Recording checklist

- [ ] Record at 1920×1080, browser zoom 100–110%, notifications/DND on, clean browser profile (no personal tabs/bookmarks visible)
- [ ] Use the LIVE site (real model), hard-refresh before recording so `model.json` is the official-data version
- [ ] Pre-check the exact click path once: campaigns → create (Milo) → score → tiers → copy WhatsApp → simulated donate → cost section
- [ ] Fresh-input proof: change at least one form field on camera (judges must see it works on new inputs, not a canned demo)
- [ ] Keep every honesty label in frame when it appears: fictional/simulated note, synthetic donor-match tag, simulated checkout
- [ ] Voiceover: quiet room, phone mic close is fine; speak slower than feels natural; record VO separately and lay over screen capture if live narration stumbles
- [ ] Burn in the captions above (CapCut/ffmpeg subtitles) — muted autoplay is the default judging mode
- [ ] Export ≤3:00 exactly (check duration with ffprobe), 1080p, upload to YouTube as **public or unlisted** per competition rules at submission time; title: "PawSponsor — ML fundraising for the pets who wait longest | PetFinder AI Fur Good"
- [ ] Put live demo + GitHub + notebook links in the YouTube description
- [ ] Thumbnail/cover frame: Kopi card + "150 days" + PawSponsor name (reuse as Writeup cover image)
- [ ] Watch the final export once, muted, start to finish — if the story doesn't land muted, fix captions before uploading
