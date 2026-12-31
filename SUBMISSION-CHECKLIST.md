# PawSponsor — Submission Checklist (PetFinder.my AI Fur Good)

Team: **PawSponsor** — Hunzila Rajput (leader), hamdanahmad0006 (member), muskantariq (invite pending).
Deadlines: entry/team merger **21 Feb 2027** · final submission **28 Feb 2027 23:59 UTC** (1 Mar 04:59 PKT) · results ~30 Apr 2027.
Internal target: submit by **20 Feb 2027**. Demo must stay online through judging (~30 Apr 2027).
Scoring: Data Science/Modeling 30 · Impact/Viability 30 · Functionality/UX 20 · Cost/Margin 10 · Writeup/Demo 10. Top 100 screened by demo video.

## Done
- [x] Competition joined, rules accepted — Hunzila
- [x] Team created; Hamdan accepted — Hunzila/Hamdan
- [x] App built (campaign creator, urgency scoring, RM tiers, WhatsApp pack, simulated checkout, fraud guards) — Muse
- [x] Live demo deployed with REAL model: https://pawsponsor.devhunzila.site — Hunzila (server) / Muse (verify)
- [x] Notebook run on official data (14,993 rows; HistGB AUC 0.6628, RF 0.6467, Logistic 0.6211) — Muse, 31 Dec 2026
- [x] Real model.json/metrics.json pushed to GitHub — Muse, 31 Dec 2026
- [x] Writeup final draft with real metrics (WRITEUP-DRAFT.md) — Muse, 31 Dec 2026
- [x] Demo video script + recording checklist (DEMO-VIDEO-SCRIPT.md) — Muse, 31 Dec 2026

## To do — January 2027
- [ ] **Muskan accepts Kaggle team invite** (pending since 25 Dec; must accept before 21 Feb) — Muskan, chased by Hunzila
- [ ] App polish pass vs rubric: mobile layout, empty/error states, judge fresh-input test — Muse
- [ ] README honesty update: remove "synthetic pipeline proof" wording, state real-data model + metrics — Muse (needs GitHub push approval)
- [ ] Screenshots for Writeup: hero, urgency ranking (Kopi), score+tiers, WhatsApp pack, simulated checkout, cost section — Muse
- [ ] Cover image (Kopi/"150 days" frame) — Muse
- [ ] Record demo video per script, captions burned in, ≤3:00 verified — Muse records/edits, Hunzila approves final cut
- [ ] Upload demo video to YouTube, links in description — Hunzila's channel/account decision, Muse prepares

## To do — February 2027 (before 20 Feb internal deadline)
- [ ] Publish Kaggle notebook PUBLIC (currently private: kaggle.com/code/hunzilarajput/pawsponsor-petfinder-ai-fur-good); re-run end-to-end once public to confirm outputs — Muse in Hunzila's Chrome
- [ ] Fill Writeup placeholders: public notebook URL + demo video URL; final word count ≤1,500 — Muse
- [ ] Create Kaggle Writeup, attach notebook + cover + screenshots + video, paste final text — Muse in Hunzila's Chrome, Hunzila reviews
- [ ] Final checks: live site up (200 + real model), GitHub repo public + MIT license, no competition data in repo, synthetic/simulated labels visible — Muse
- [ ] **Submit Writeup** (drafts are not judged) — Hunzila final approval, Muse clicks
- [ ] Confirm submission received on competition page; screenshot proof — Muse

## Through judging (Mar–Apr 2027)
- [ ] Keep pawsponsor.devhunzila.site online; weekly uptime/model check — Muse (Hunzila keeps server running)
- [ ] No breaking changes to live demo after submission; fixes only if site breaks — Muse/Hunzila
- [ ] Results ~30 Apr 2027; if winner, open-source obligations already met (MIT, public repo) — Hunzila

## Rules guardrails (every step)
- Never scrape/query live PetFinder.my site/app/API; no competition data redistributed on GitHub
- Synthetic donor data + simulated checkout labelled everywhere; no synthetic metrics as real
- Cost per 1,000 users estimate with assumptions stays in Writeup + app
- One Writeup per team, ≤1,500 words; demo video ≤3:00, hook in first 20s
