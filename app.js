"use strict";
/* PawSponsor — in-browser ML scoring. No external requests except model.json (same origin). */
let MODEL = null;
const FALLBACK = { // used only if model.json cannot load (e.g. file://) — labelled in UI
  intercept: -0.4, is_synthetic: true, source: "fallback coefficients (model.json not loaded)",
  features: ["type_dog","age_months","breed_mixed","gender_male","sterilized","vaccinated","dewormed","health","fur_length","photo_count","video_count","color_count","fee_rm","desc_len"],
  means: [0.45,14,0.8,0.5,0.35,0.55,0.5,0.35,0.5,3,0.2,1.8,60,180],
  scales: [0.5,16,0.4,0.5,0.48,0.45,0.45,0.6,0.7,2.5,0.6,0.8,160,220],
  coefficients: [0.08,0.55,0.35,0.05,-0.3,-0.25,-0.15,0.45,0.05,-0.5,-0.2,-0.05,0.18,-0.35]
};
const TIERS = [
  {amount:20,label:"Food for one week",need:"food"},
  {amount:50,label:"Food for one month",need:"food"},
  {amount:120,label:"Vaccination + deworming",need:"vaccination"},
  {amount:250,label:"Neutering / vet care",need:"neutering"}
];
const NEED_GOAL = {food:200,vaccination:240,neutering:500,boarding:600,vet:800};
let current = null, raised = 0, goal = 200;
const $ = (s)=>document.querySelector(s);

function featureVector(p){
  return [p.species==="dog"?1:0, Math.min(p.age,240), p.breed==="mixed"?1:0, p.gender==="male"?1:0,
    +p.sterilized, +p.vaccinated, +p.dewormed, +p.health, +p.fur,
    Math.min(p.photos,8), Math.min(p.videos,3), Math.min(p.colors,3),
    Math.min(p.fee,2000), Math.min((p.description||"").length,2000)];
}
function longStayRisk(p, model){
  const m = model || MODEL || FALLBACK, x = featureVector(p);
  let z = m.intercept;
  for(let i=0;i<x.length;i++) z += m.coefficients[i] * ((x[i]-m.means[i])/m.scales[i]);
  return 1/(1+Math.exp(-z));
}
function photoScore(p){
  let s = 0;
  s += Math.min(p.photos,6)/6*55;
  s += Math.min(p.videos,2)/2*15;
  s += Math.min((p.description||"").length,400)/400*30;
  return Math.round(s);
}
function photoTips(p){
  const tips=[];
  if(p.photos===0) tips.push("No photo yet — listings without photos wait far longer. Add at least 3 clear photos.");
  else if(p.photos<3) tips.push("Add more photos (aim for 4–6): face close-up, full body, and one playing with a person.");
  if(p.videos===0) tips.push("A short 10-second video helps donors feel the pet's personality.");
  if((p.description||"").length<120) tips.push("Description is short — add temperament, habits and one memorable detail.");
  if(!tips.length) tips.push("Photo set looks strong. Keep the first photo a bright face close-up.");
  return tips;
}
function urgency(p){
  const risk = longStayRisk(p);
  const wait = Math.min(p.waiting,180)/180;
  const med = (+p.health)/2;
  return Math.round(100*(0.55*risk + 0.3*wait + 0.15*med));
}
function recommendedTier(p){
  const risk = longStayRisk(p);
  if(p.need==="neutering"||p.need==="vet") return 250;
  if(p.need==="vaccination") return 120;
  if(p.need==="boarding") return risk>0.6?250:120;
  return risk>0.65?50:20;
}
function donorMatch(p){
  const risk = longStayRisk(p), rec = recommendedTier(p);
  const seg = p.need==="vet"||p.need==="neutering" ? "vet-care sponsors (past RM120+ givers)"
    : risk>0.65 ? "long-stay champions (donors who fund overlooked pets)"
    : "first-time micro-donors (RM20–50 impulse givers)";
  return `Best first audience: ${seg}. Recommended ask: RM${rec} — small, itemised, and tied to ${p.name}'s named need. (Segment logic is a synthetic demo; production would learn from real, consented donor history.)`;
}
function storyText(p){
  const risk = Math.round(longStayRisk(p)*100);
  return `Meet ${p.name} 🐾\n\n${p.description||""}\n\n${p.name} has been waiting ${p.waiting} days for a home. Our model estimates a ${risk}% chance ${p.name} waits 31+ days without extra help — so we are funding the essentials first: ${TIERS.find(t=>t.amount===recommendedTier(p)).label.toLowerCase()} (RM${recommendedTier(p)}).\n\nEvery contribution is itemised and tracked publicly. Sponsor a week of care, share this post, or adopt — all three change ${p.name}'s odds.`;
}
function waText(p){
  return `🐾 ${p.name} has waited ${p.waiting} days for a home. RM${recommendedTier(p)} covers ${TIERS.find(t=>t.amount===recommendedTier(p)).label.toLowerCase()}. Sponsor or share: [campaign link]`;
}
function renderResult(p){
  current = p; raised = 0; goal = NEED_GOAL[p.need]||200;
  const risk = longStayRisk(p), urg = urgency(p), rec = recommendedTier(p);
  $("#result").hidden = false;
  $("#r-title").textContent = `${p.species==="dog"?"🐶":"🐈"} ${p.name}'s campaign`;
  $("#r-urgency").textContent = urg;
  $("#r-risk").textContent = Math.round(risk*100)+"%";
  $("#r-photo").textContent = photoScore(p);
  $("#r-meter").style.width = urg+"%";
  $("#r-explain").textContent = `Urgency blends long-stay risk (${Math.round(risk*100)}%), ${p.waiting} days already waiting, and health need. Model: ${MODEL?MODEL.source:"fallback"}${MODEL&&MODEL.is_synthetic?" — SYNTHETIC training data, demo only":""}.`;
  $("#r-tips").innerHTML = photoTips(p).map(t=>`<li>${t}</li>`).join("");
  $("#r-tiers").innerHTML = TIERS.map(t=>
    `<button type="button" class="tier ${t.amount===rec?"rec":""}" data-amt="${t.amount}">${t.amount===rec?"<em>Recommended</em>":""}<strong>RM${t.amount}</strong>${t.label}</button>`).join("");
  document.querySelectorAll(".tier").forEach(b=>b.addEventListener("click",()=>{
    document.querySelector('#donate-form [name=amount]').value = b.dataset.amt;
  }));
  $("#r-donor").textContent = donorMatch(p);
  $("#r-story").value = storyText(p);
  $("#wa-link").href = "https://wa.me/?text=" + encodeURIComponent(waText(p));
  updateProgress();
  $("#certificate").hidden = true;
  $("#result").scrollIntoView({behavior:"smooth",block:"start"});
}
function updateProgress(){
  const pct = Math.min(100, Math.round(raised/goal*100));
  $("#r-progress").style.width = pct+"%";
  $("#r-progress-text").textContent = `RM${raised} raised of RM${goal} goal (${pct}%) — simulated total.`;
}
function rateLimited(){
  const now = Date.now(), key="pawsponsor_donations";
  let arr=[]; try{arr=JSON.parse(localStorage.getItem(key)||"[]");}catch(e){}
  arr = arr.filter(t=>now-t<10*60*1000);
  if(arr.length>=5) return true;
  arr.push(now); try{localStorage.setItem(key,JSON.stringify(arr));}catch(e){}
  return false;
}
const SAMPLES = [
  {name:"Milo",species:"cat",age:18,breed:"mixed",gender:"male",sterilized:0,vaccinated:0,dewormed:0,health:1,fur:0,photos:2,videos:0,colors:2,fee:0,waiting:74,need:"vaccination",description:"Gentle lap cat rescued near a market. Shy at first, then very affectionate."},
  {name:"Bella",species:"dog",age:36,breed:"mixed",gender:"female",sterilized:1,vaccinated:1,dewormed:1,health:0,fur:1,photos:6,videos:1,colors:2,fee:100,waiting:12,need:"food",description:"Friendly, leash-trained and great with children. Loves morning walks and fetch."},
  {name:"Kopi",species:"cat",age:60,breed:"mixed",gender:"male",sterilized:0,vaccinated:0.5,dewormed:0,health:2,fur:0,photos:1,videos:0,colors:1,fee:0,waiting:150,need:"vet",description:"Senior cat needing dental treatment. Quiet companion for a calm home."},
  {name:"Luna",species:"cat",age:4,breed:"pure",gender:"female",sterilized:0,vaccinated:1,dewormed:1,health:0,fur:2,photos:8,videos:2,colors:1,fee:300,waiting:3,need:"food",description:"Playful kitten, litter trained, first vaccination done. Very photogenic."},
  {name:"Rocky",species:"dog",age:24,breed:"mixed",gender:"male",sterilized:0,vaccinated:0,dewormed:0.5,health:1,fur:0,photos:3,videos:0,colors:3,fee:0,waiting:96,need:"neutering",description:"Strong, loyal guard dog rescued from a construction site. Needs neutering before rehoming."},
  {name:"Siti",species:"cat",age:10,breed:"mixed",gender:"female",sterilized:1,vaccinated:1,dewormed:1,health:0,fur:1,photos:5,videos:1,colors:2,fee:50,waiting:30,need:"boarding",description:"Sweet young cat, sterilised and vaccinated, waiting for boarding space."}
];
function renderSamples(){
  const ranked = [...SAMPLES].sort((a,b)=>urgency(b)-urgency(a));
  $("#sample-list").innerHTML = ranked.map(p=>`
    <article class="card sample">
      <div class="emoji">${p.species==="dog"?"🐶":"🐈"}</div>
      <h3>${p.name} <span class="tag">fictional</span></h3>
      <p class="muted">Waiting ${p.waiting} days · need: ${p.need}</p>
      <div class="meter"><span style="width:${urgency(p)}%"></span></div>
      <p><strong>${urgency(p)}/100 urgency</strong> · long-stay risk ${Math.round(longStayRisk(p)*100)}%</p>
      <p>${p.description}</p>
      <p><strong>Recommended: RM${recommendedTier(p)}</strong></p>
    </article>`).join("");
}
async function init(){
  try{
    const r = await fetch("model.json");
    if(!r.ok) throw new Error(r.status);
    MODEL = await r.json();
    $("#model-status").textContent = `Model loaded: ${MODEL.source}${MODEL.is_synthetic?" (SYNTHETIC demo training — retrain on official Kaggle starter data for submission)":""}.`;
  }catch(e){
    MODEL = FALLBACK;
    $("#model-status").textContent = "model.json could not load (serve over HTTP, not file://) — using labelled fallback coefficients.";
  }
  renderSamples();
}
if(typeof document!=="undefined") document.addEventListener("DOMContentLoaded",()=>{
  init();
  const seen = new Set();
  $("#campaign-form").addEventListener("submit",(e)=>{
    e.preventDefault();
    const f = new FormData(e.target), p = {};
    for(const [k,v] of f.entries()) p[k]=v;
    ["age","photos","videos","colors","fee","waiting"].forEach(k=>p[k]=+p[k]||0);
    const dupKey = (p.name||"").toLowerCase()+"|"+p.species;
    if(seen.has(dupKey) && !confirm("A campaign for this pet name + species was already created in this session (duplicate guard). Create another anyway?")) return;
    seen.add(dupKey);
    renderResult(p);
  });
  $("#copy-story").addEventListener("click",()=>navigator.clipboard&&navigator.clipboard.writeText($("#r-story").value));
  $("#copy-wa").addEventListener("click",()=>{ if(current&&navigator.clipboard) navigator.clipboard.writeText(waText(current)); });
  $("#donate-form").addEventListener("submit",(e)=>{
    e.preventDefault();
    if(rateLimited()){ alert("Rate limit (simulated anti-bot guard): max 5 simulated donations per 10 minutes. Please wait."); return; }
    const f = new FormData(e.target), amt = Math.max(1,+f.get("amount")||0), donor = f.get("donor")||"Demo Donor";
    raised += amt; updateProgress();
    $("#cert-text").textContent = `Thank you, ${donor}! Your simulated RM${amt} sponsorship helps ${current?current.name:"this pet"} get closer to a forever home. (Demo certificate — no real payment was taken.)`;
    $("#certificate").hidden = false;
  });
});
if(typeof module!=="undefined") module.exports = {featureVector,longStayRisk,photoScore,urgency,recommendedTier,FALLBACK,SAMPLES};
