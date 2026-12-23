#!/usr/bin/env python3
"""
PawSponsor model training.

Data honesty rules:
- If the official Kaggle competition starter CSV is present (data/train.csv,
  data/petfinder-adoption-prediction/train/train.csv, or under /kaggle/input),
  train on it and label outputs is_synthetic=false.
- Otherwise generate CLEARLY-LABELLED SYNTHETIC data matching the PetFinder
  schema. Synthetic metrics are a pipeline proof only and must never be
  presented as real-world performance.
- Never scrape PetFinder.my. Competition data is never redistributed.

Target: long-stay = AdoptionSpeed >= 3 (waited 31+ days).
Browser app uses exported logistic-regression coefficients (transparent,
$0 in-browser inference); gradient boosting is the benchmark model.
"""
import glob, json, os, sys
import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier, RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score, average_precision_score, brier_score_loss
from sklearn.model_selection import StratifiedKFold
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

FEATURES = ["type_dog","age_months","breed_mixed","gender_male","sterilized",
            "vaccinated","dewormed","health","fur_length","photo_count",
            "video_count","color_count","fee_rm","desc_len"]
SEED = 42
HERE = os.path.dirname(os.path.abspath(__file__))

def find_real_csv():
    cands = [os.path.join(HERE,"data","train.csv"),
             os.path.join(HERE,"data","petfinder-adoption-prediction","train","train.csv")]
    cands += sorted(glob.glob("/kaggle/input/**/train.csv", recursive=True))
    for c in cands:
        if os.path.exists(c):
            try:
                head = pd.read_csv(c, nrows=3)
                if "AdoptionSpeed" in head.columns and "Type" in head.columns:
                    return c
            except Exception:
                pass
    return None

def load_real(path):
    df = pd.read_csv(path)
    yn = lambda s: s.map({1:1.0, 2:0.0, 3:0.5}).fillna(0.5)
    X = pd.DataFrame({
        "type_dog": (df["Type"]==1).astype(float),
        "age_months": df["Age"].clip(0,240),
        "breed_mixed": (df.get("Breed2",0).fillna(0)!=0).astype(float),
        "gender_male": (df["Gender"]==1).astype(float),
        "sterilized": (df["Sterilized"]==1).astype(float),
        "vaccinated": yn(df["Vaccinated"]), "dewormed": yn(df["Dewormed"]),
        "health": (df["Health"].fillna(1)-1).clip(0,2),
        "fur_length": (df["FurLength"].fillna(1)-1).clip(0,2),
        "photo_count": df["PhotoAmt"].clip(0,8),
        "video_count": df.get("VideoAmt",0).clip(0,3),
        "color_count": sum((df.get(c,0).fillna(0)!=0).astype(int) for c in ["Color1","Color2","Color3"]),
        "fee_rm": df["Fee"].clip(0,2000),
        "desc_len": df["Description"].fillna("").astype(str).str.len().clip(0,2000),
    })[FEATURES]
    y = (df["AdoptionSpeed"]>=3).astype(int)
    return X, y, False, f"official Kaggle starter data: {os.path.basename(path)} ({len(df)} rows)"

def make_synthetic(n=14993):
    """Synthetic data matching PetFinder schema + documented effect directions.
    Labelled synthetic everywhere. NOT real data; synthetic metrics are pipeline proof only."""
    rng = np.random.default_rng(SEED)
    type_dog = rng.binomial(1,0.45,n)
    age = np.clip(rng.gamma(1.6,9,n),0,180)
    breed_mixed = rng.binomial(1,0.8,n)
    gender_male = rng.binomial(1,0.5,n)
    sterilized = rng.binomial(1,0.35,n)
    vaccinated = rng.choice([0,0.5,1],n,p=[0.35,0.15,0.5])
    dewormed = rng.choice([0,0.5,1],n,p=[0.4,0.15,0.45])
    health = rng.choice([0,1,2],n,p=[0.72,0.2,0.08])
    fur = rng.choice([0,1,2],n,p=[0.6,0.28,0.12])
    photos = np.clip(rng.poisson(3,n),0,8)
    videos = np.clip(rng.poisson(0.25,n),0,3)
    colors = rng.choice([1,2,3],n,p=[0.4,0.4,0.2])
    fee = np.where(rng.random(n)<0.55,0,np.clip(rng.gamma(1.5,90,n),0,2000))
    desc_len = np.clip(rng.gamma(1.8,110,n),0,2000)
    logit = (-0.1 + 0.012*age + 0.55*breed_mixed + 0.1*gender_male - 0.5*sterilized
             - 0.45*vaccinated - 0.25*dewormed + 0.55*health + 0.08*fur
             - 0.28*photos - 0.3*videos - 0.08*colors + 0.0006*fee
             - 0.0012*desc_len + 0.15*type_dog + rng.normal(0,0.9,n))
    p = 1/(1+np.exp(-logit))
    y = pd.Series(rng.binomial(1,p))
    X = pd.DataFrame({"type_dog":type_dog,"age_months":age,"breed_mixed":breed_mixed,
        "gender_male":gender_male,"sterilized":sterilized,"vaccinated":vaccinated,
        "dewormed":dewormed,"health":health,"fur_length":fur,"photo_count":photos,
        "video_count":videos,"color_count":colors,"fee_rm":fee,"desc_len":desc_len})[FEATURES]
    return X, y, True, f"SYNTHETIC data (seed {SEED}, n={n}) matching PetFinder schema — pipeline proof only"

def cv_metrics(make_model, X, y):
    skf = StratifiedKFold(5, shuffle=True, random_state=SEED)
    oof = np.zeros(len(y))
    for tr, te in skf.split(X,y):
        m = make_model(); m.fit(X.iloc[tr],y.iloc[tr])
        oof[te] = m.predict_proba(X.iloc[te])[:,1]
    return oof, {"roc_auc": round(float(roc_auc_score(y,oof)),4),
                 "pr_auc": round(float(average_precision_score(y,oof)),4),
                 "brier": round(float(brier_score_loss(y,oof)),4)}

def calibration(y, p, bins=10):
    out=[]; edges=np.linspace(0,1,bins+1)
    for i in range(bins):
        m=(p>=edges[i])&(p<edges[i+1] if i<bins-1 else p<=edges[i+1])
        if m.sum()>0: out.append({"bin":f"{edges[i]:.1f}-{edges[i+1]:.1f}","n":int(m.sum()),
                                  "mean_pred":round(float(p[m].mean()),4),
                                  "observed_rate":round(float(y[m].mean()),4)})
    return out

def error_slices(X,y,p):
    pred=(p>=0.5).astype(int); out={}
    groups={"cat":X.type_dog==0,"dog":X.type_dog==1,"no_photo":X.photo_count==0,
            "photo_4plus":X.photo_count>=4,"young_under_6mo":X.age_months<6,
            "senior_60mo_plus":X.age_months>=60,"mixed_breed":X.breed_mixed==1}
    for name,m in groups.items():
        m=m.values
        if m.sum()>30 and len(np.unique(y[m]))>1:
            out[name]={"n":int(m.sum()),"long_stay_rate":round(float(y[m].mean()),4),
                       "roc_auc":round(float(roc_auc_score(y[m],p[m])),4),
                       "accuracy_at_0.5":round(float((pred[m]==y[m]).mean()),4)}
    return out

def main():
    path = find_real_csv()
    X,y,is_syn,source = load_real(path) if path else make_synthetic()
    print(f"Data: {source} | long-stay rate={y.mean():.3f}")
    models = {
        "logistic_regression (browser model)": lambda: make_pipeline(StandardScaler(),LogisticRegression(max_iter=1000,C=1.0)),
        "hist_gradient_boosting (benchmark)": lambda: HistGradientBoostingClassifier(random_state=SEED),
        "random_forest (benchmark)": lambda: RandomForestClassifier(300,random_state=SEED,n_jobs=-1),
    }
    metrics={"is_synthetic":is_syn,"source":source,"n":int(len(y)),
             "long_stay_rate":round(float(y.mean()),4),"target":"AdoptionSpeed>=3 (wait 31+ days)",
             "cv":"5-fold stratified","models":{}}
    oofs={}
    for name,make in models.items():
        oof,m = cv_metrics(make,X,y); oofs[name]=oof; metrics["models"][name]=m
        print(name,m)
    main_oof = oofs["logistic_regression (browser model)"]
    metrics["calibration_logistic"] = calibration(y.values,main_oof)
    metrics["error_slices_logistic"] = error_slices(X,y.values,main_oof)
    # Fit final logistic on all data, export browser coefficients
    scaler = StandardScaler().fit(X)
    lr = LogisticRegression(max_iter=1000,C=1.0).fit(scaler.transform(X),y)
    model = {"model":"logistic_regression","target":"P(wait 31+ days)","is_synthetic":is_syn,
             "source":source,"features":FEATURES,
             "means":[round(float(v),6) for v in scaler.mean_],
             "scales":[round(float(v),6) for v in scaler.scale_],
             "coefficients":[round(float(v),6) for v in lr.coef_[0]],
             "intercept":round(float(lr.intercept_[0]),6),
             "metrics":metrics["models"]["logistic_regression (browser model)"]}
    with open(os.path.join(HERE,"model.json"),"w") as f: json.dump(model,f,indent=2)
    with open(os.path.join(HERE,"metrics.json"),"w") as f: json.dump(metrics,f,indent=2)
    print("Wrote model.json + metrics.json", "(SYNTHETIC)" if is_syn else "(real starter data)")

if __name__=="__main__":
    main()
