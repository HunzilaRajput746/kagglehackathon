# PawSponsor 🐾

**AI fundraising for the shelter pets most likely to wait longest.**
Independent entry for the PetFinder.my **AI Fur Good** Kaggle hackathon ($50,000; final submission 28 Feb 2027). Not affiliated with or endorsed by PetFinder.my or Kaggle.

PawSponsor scores each rescue pet's long-stay risk P(wait 31+ days) with a transparent ML model, turns its named needs into small itemised donation tiers (RM20/50/120/250), matches the ask to a donor segment, and generates a WhatsApp-ready campaign pack — running at near-zero cost with zero paid APIs.

## Demo honesty
- All pets/donors in the demo are **fictional**; checkout is **simulated** (sandbox) — no real money moves.
- `model.json` in this repo is trained on the **official PetFinder Adoption Prediction starter data** (14,993 rows, `is_synthetic: false`), produced by the Kaggle notebook run. Best benchmark HistGradientBoosting ROC-AUC 0.6628; logistic regression (0.6211) coefficients are deployed for zero-cost in-browser inference. Donor-matching data remains clearly-labelled synthetic demo logic.
- We never scrape or query the live PetFinder.my site/app. Competition data is never redistributed in this repo.

## Run locally
```bash
cd pawsponsor
python3 -m http.server 8080
# open http://localhost:8080
```
No build step, no CDN, no external requests (only same-origin `model.json`).

## Train the model
```bash
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/python train_model.py
```
- Real data: place the official starter CSV at `data/train.csv` (gitignored) or run on Kaggle with competition data attached (`/kaggle/input/...` auto-detected).
- Otherwise: labelled synthetic fallback. Outputs: `model.json` (browser coefficients) + `metrics.json` (5-fold CV ROC-AUC/PR-AUC/Brier for logistic vs gradient boosting vs random forest, calibration, error slices).

## Deploy on your server + domain
Static files only — any web server works.

**Nginx**
```nginx
server {
    listen 80;
    server_name pawsponsor.yourdomain.com;
    root /var/www/pawsponsor;
    index index.html;
    location / { try_files $uri $uri/ =404; }
    location = /model.json { add_header Cache-Control "no-cache"; }
}
```
Then: copy this folder to `/var/www/pawsponsor`, `nginx -t && systemctl reload nginx`, point a DNS **A record** for the subdomain to the server IP, and add HTTPS with `certbot --nginx -d pawsponsor.yourdomain.com`.

**PM2 (if you prefer Node)**
```bash
npm i -g serve pm2
pm2 serve /var/www/pawsponsor 8080 --name pawsponsor --spa
pm2 save
```
Put Nginx in front as reverse proxy for the domain + HTTPS. Keep the demo online through judging (results 30 Apr 2027).

## Files
| File | Purpose |
|---|---|
| `index.html` / `styles.css` / `app.js` | Static app (vanilla JS, in-browser ML) |
| `model.json` / `metrics.json` | Exported coefficients + validation metrics |
| `train_model.py` | Training pipeline (real CSV or labelled synthetic) |
| `kaggle_notebook.ipynb` | Public Kaggle notebook: EDA, baselines, calibration, error analysis, export |
| `WRITEUP-DRAFT.md` | Kaggle Writeup draft (≤1,500 words) |
| `DEMO-VIDEO-SCRIPT.md` | ≤3-minute demo video script |

## Cost
Estimated **< $2 per 1,000 users**: static hosting + in-browser inference + template story generation; $0 paid APIs. Assumptions are stated in the app and Writeup. Production payment fees would be disclosed separately.

## License
MIT — see `LICENSE`.
