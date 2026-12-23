# Kaggle Writeup Draft — PawSponsor (≤1,500 words; replace bracketed items + synthetic metrics after retraining on official data)

## The pets who wait longest should be funded first

Every shelter knows the pattern: kittens and purebred puppies are adopted in days, while older, mixed-breed, unsterilised or unphotographed pets wait months — eating, needing vet care, and occupying the kennel another rescue needs. Fundraising usually ignores this. A generic "please donate" post spends donor attention on whichever pet was posted last, not the pet whose wait will cost the most.

PawSponsor is a WhatsApp-first AI fundraising system for shelters and individual rescuers. It does three things: (1) predicts each pet's long-stay risk, P(wait 31+ days), and ranks campaigns by urgency; (2) converts the pet's named needs into small itemised donation tiers — RM20 food for a week, RM50 food for a month, RM120 vaccination and deworming, RM250 neutering/vet care — and recommends the right tier; (3) generates the campaign story and a ready-to-send WhatsApp message, so a rescuer can share where their community already is, with no ad spend and no new app.

**Live demo:** [URL on our server/domain] · **Code:** [public GitHub URL] · **Notebook:** [public Kaggle notebook URL] · **Demo video:** [YouTube URL, ≤3 min]

## The model does real work

The core model predicts long-stay (AdoptionSpeed ≥ 3) from 14 features in the official starter schema: species, age, breed mix, gender, sterilisation, vaccination, deworming, health, fur length, photo/video counts, coat colours, adoption fee and description length. Urgency in the product blends model risk (55%), days already waiting (30%, capped) and medical need (15%), so a newly listed high-risk pet and a pet already waiting 150 days both surface correctly.

We compared logistic regression (the shipped browser model), histogram gradient boosting and random forest with 5-fold stratified cross-validation, reporting ROC-AUC, PR-AUC and Brier score, plus calibration bins and error slices by species, photo count and age. [INSERT real-data metrics after retraining on the official starter CSV. Current repo metrics are from clearly-labelled synthetic data — logistic ROC-AUC 0.667, PR-AUC 0.473 — and are a pipeline proof only, not claimed performance.]

Logistic regression ships in the product deliberately: its coefficients export to a small `model.json`, inference runs in the donor's browser at $0 per prediction, and every score is explainable to a rescuer ("few photos and no sterilisation are raising this pet's risk — here is the fix"). Photo-count and description-length effects also power concrete listing-improvement tips, because the cheapest fundraising is a listing that gets adopted before it needs funding. A Pawpularity photo-quality model is our v2.

## Who pays, and how money reaches rescuers

Donors pay for a named item, not a vague pool. In this demo, checkout is simulated (sandbox) and labelled as such everywhere; no real money moves. In production, payments would run through a licensed Malaysian payment gateway (e.g. FPX/e-wallet) into the shelter's verified account, with PawSponsor taking no custody of funds, itemised receipts per tier, and public progress totals. Shelters confirm each need before a campaign goes live; duplicate-campaign checks and donation rate limiting guard against fraud and bots.

Donor matching recommends which segment to ask first (micro-donors for RM20–50, vet-care sponsors for RM120–250, "long-stay champions" for overlooked pets). In the demo this segment logic is synthetic and labelled; production would learn from real, consented donor history.

## Cost: built for the Budget Deployment award

Estimated running cost is **under $2 per 1,000 users**. Assumptions, plainly: static hosting on a small server (~$0–5/month at demo scale); in-browser inference, $0 per prediction; template-based story generation, $0 and no paid LLM API; no GPU anywhere in serving. Illustrative expected raise: if 2% of 1,000 visitors give an average RM50, that is RM1,000 raised against <$2 running cost. The dominant production cost would be payment processing fees, which we would disclose to donors rather than hide.

## Data honesty and limitations

We never scrape or query the live PetFinder.my site or app, and competition data is not redistributed in our repo — the notebook attaches it on Kaggle. Synthetic donor logs are labelled synthetic wherever they appear. Limitations: starter data is historical, so risk estimates need recalibration on current shelter outcomes; photo quality is currently a count/description proxy until the Pawpularity model lands; and tier prices are Malaysian starting points a shelter should localise. Next steps: retrain and recalibrate on official data, partner with one shelter for a live A/B test of recommended vs generic asks, and add the photo-quality model.

PawSponsor's bet is simple: donor attention is the scarce resource. Aim it with a model, itemise the ask, share it on WhatsApp, and the pets who wait longest stop waiting unfunded.
