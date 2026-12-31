# PawSponsor — Fund the pets who wait longest, first

**Live demo:** https://pawsponsor.devhunzila.site · **Code:** https://github.com/HunzilaRajput746/kagglehackathon · **Notebook:** [PUBLIC NOTEBOOK URL — publish before submitting] · **Demo video:** [YOUTUBE URL, ≤3 min]

## The problem: donor attention goes to the newest post, not the longest wait

Every shelter knows the pattern. Kittens and purebred puppies are adopted in days. Older, mixed-breed, unsterilised, poorly photographed pets wait months — eating, needing vet care, and occupying the kennel another rescue needs. In the official starter data, almost half of all listed pets (49.73% of 14,993 profiles) waited 31 days or more. That wait is where the money goes.

Fundraising usually ignores it. A generic "please donate" post spends donor attention on whichever pet was posted last, not the pet whose wait will cost the most. Shelters and individual rescuers have no time for supply drives, no budget for ads, and no data scientist on staff. The result: the pets who need funding most are the least likely to be asked for.

## The solution: score the wait, itemise the ask, share on WhatsApp

PawSponsor is a WhatsApp-first AI fundraising system for shelters and individual rescuers. It does three things:

1. **Scores the wait.** A machine-learning model estimates each pet's long-stay risk, P(wait 31+ days). The product blends that risk with days already waiting and medical need into one urgency score, and ranks campaigns so the longest-waiting, highest-need pets surface first.
2. **Itemises the ask.** The pet's named needs become small, concrete donation tiers — RM20 food for a week, RM50 food for a month, RM120 vaccination and deworming, RM250 neutering/vet care — and the system recommends the right tier for that pet. Donors fund a named item, not a vague pool.
3. **Writes the campaign.** One click generates the campaign story and a ready-to-send WhatsApp message, so a rescuer shares where their community already is. No ad spend, no new app for donors to install, no paid APIs anywhere in the stack.

A rescuer creates a campaign in under a minute: name, species, age, health status, photos, days waiting, and the need. PawSponsor returns the urgency score, an explanation of what is driving the risk, concrete listing-improvement tips ("add photos; sterilisation status is raising this pet's risk"), the recommended tier, a donor-segment suggestion, and the share pack. Donors see public progress toward the itemised goal and receive a thank-you certificate.

## Data and model: real work, honestly reported

The core model is trained on the official PetFinder Adoption Prediction starter data (14,993 profiles) attached in our Kaggle notebook. The target is long-stay, defined as AdoptionSpeed ≥ 3 (waiting 31+ days), with a base rate of 49.73%. Features are 14 fields from the starter schema: species, age, breed mix, gender, sterilisation, vaccination, deworming, health, fur length, photo count, video count, coat colours, adoption fee, and description length.

We compared three models with 5-fold stratified cross-validation:

| Model | ROC-AUC | PR-AUC | Brier |
|---|---|---|---|
| Histogram gradient boosting | 0.6628 | 0.6397 | 0.2301 |
| Random forest | 0.6467 | 0.6278 | 0.2406 |
| Logistic regression (deployed) | 0.6211 | 0.6076 | 0.2389 |

The notebook contains the full analysis: EDA, baselines, cross-validation, calibration, and error slices. The strongest signals are intuitive and actionable: sterilisation status, fur length, vaccination, gender, and species carry the largest logistic coefficients, and long-stay pets have fewer photos (median 3 vs 4) and shorter descriptions (median 244 vs 283 characters) than fast-adopted pets. Those last two findings power the listing-improvement tips — the cheapest fundraising is a listing that gets adopted before it needs funding.

We deploy the logistic regression model, not the gradient-boosting winner, deliberately. Its coefficients export to a tiny `model.json`; inference runs in the donor's browser at $0 per prediction; and every score is explainable to a rescuer in plain language. We trade ~0.04 ROC-AUC for zero serving cost, full transparency, and a model any shelter can run on a phone. The notebook documents this trade-off rather than hiding it.

## Who pays, how money reaches rescuers, and what is simulated

Donors pay for a named item. **In this demo, checkout is simulated and labelled as such everywhere it appears; no real money moves, and all demo pets and donors are fictional.** In production, payment would run through a licensed Malaysian payment gateway (FPX/e-wallet) directly into the shelter's verified account. PawSponsor never takes custody of funds. Each tier produces an itemised receipt, campaign totals are public, and shelters confirm each need before a campaign goes live. Duplicate-campaign checks and donation rate limiting guard against fraud and bots.

Donor matching recommends which segment to ask first: micro-donors for RM20–50 tiers, vet-care sponsors for RM120–250, and "long-stay champions" for overlooked senior pets. **In the demo this segment logic is synthetic and labelled synthetic in the interface.** Production would learn from real, consented donor history; we claim no donor-behaviour results from demo data.

## Cost: under $2 per 1,000 users

PawSponsor is built for the Budget Deployment reality: a tool that costs more than it raises helps no one. Estimated running cost is **under $2 per 1,000 users**, under these stated assumptions:

- Static hosting on a small existing server: ~$0–5/month at demo and early-production scale, amortised across all visitors.
- In-browser inference: $0 per prediction, at any volume. There is no GPU and no inference server.
- Template-based story generation: $0, with no paid LLM API.
- WhatsApp sharing uses the rescuer's own account: $0 platform cost.

Marginal cost per additional user is effectively zero; the fixed hosting cost is the whole bill. For scale: if just 2% of 1,000 visitors give an average of RM50, that is RM1,000 raised against under $2 of running cost. The dominant production cost would be payment-gateway processing fees, which we would disclose to donors at checkout rather than hide — and which exist for any fundraising tool, ours included.

## Impact and viability

PawSponsor needs no behaviour change. Rescuers already share pets on WhatsApp; donors already give small amounts to named needs. We add the two things they lack: a model that aims attention at the pets whose wait costs most, and an itemised ask small enough to say yes to. Because serving cost is near zero and the code is open source (MIT), any shelter or rescuer worldwide can deploy it on a static host in minutes — which is exactly the distribution this hackathon asks for. The same urgency ranking also helps shelters internally: it is a triage list for photography help, sterilisation drives, and foster placement, even before a single ringgit is raised.

## Honesty and limitations

We never scrape or query the live PetFinder.my website or app, and competition data is not redistributed in our repo — the notebook attaches it on Kaggle. Synthetic data (donor segments, demo campaigns) is labelled synthetic wherever it appears, and no synthetic metric is presented as real performance; every number above comes from the official starter data.

Limitations, plainly: the starter data is historical, so risk estimates should be recalibrated on current shelter outcomes before operational use. Photo quality is currently proxied by photo count and description length; a Pawpularity-based photo model is our v2. Tier prices are Malaysian starting points each shelter should localise. And the deployed logistic model knowingly trades accuracy for cost and explainability, as documented above.

Next steps: recalibrate with a partner shelter's live outcomes, A/B test recommended itemised asks against generic appeals, and ship the photo-quality model.

PawSponsor's bet is simple: donor attention is the scarce resource. Aim it with a model, itemise the ask, share it on WhatsApp — and the pets who wait longest stop waiting unfunded.
