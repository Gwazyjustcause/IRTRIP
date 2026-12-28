'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const KEY='irtrip.2027.v1';
const csvCats=TRIP.categories;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const safeUrl=url=>{try{const u=new URL(String(url));return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}};
const money=n=>new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR'}).format(Number(n)||0);
const asDate=d=>new Date(d+'T12:00:00Z');
const fmtDate=d=>asDate(d).toLocaleDateString('en-IE',{day:'numeric',month:'short',weekday:'short',timeZone:'UTC'});
const dayNum=d=>Number(d.slice(-2));
const shortDay=d=>asDate(d).toLocaleDateString('en-IE',{weekday:'short',timeZone:'UTC'});
const iconCat=c=>({'Art & culture':'✳︎','History':'▥','Shopping':'◇','Food':'♨︎','Nature':'✺','Travel':'↗','Family':'♡','Other':'·'}[c]||'·');
const BUDGET_CATS=['Fuel','Parking','Tolls','Food','Activities','Shopping','Other'];
const EXPENSE_CATS=[...BUDGET_CATS,'Transport (unassigned)','Accommodation (excluded)'];
const DEFAULT_COST_CAT={'hotel-drive':'Fuel','hotel-parking':'Parking','hotel-breakfast':'Food','hotel-jervis-drive':'Fuel','park0':'Parking','a0-5':'Food','a0-8':'Fuel','drive2':'Fuel','park2':'Parking','castle-interior':'Activities','a2-1':'Food','drive6':'Fuel','park6':'Parking','park6c':'Parking','a6-2':'Food','drive4':'Fuel','park4':'Parking','a4-1':'Food','a7-1':'Fuel'};
const DEFAULT_TOLLS={'hotel-jervis-drive':3.5,'a0-8':6.4,'a7-1':6.4};
function inferCategory(a,places){
 if(DEFAULT_COST_CAT[a.id])return DEFAULT_COST_CAT[a.id];
 if(/park(?:ing)?\b/i.test(a.title))return 'Parking';
 if(/\btoll\b/i.test(a.title))return 'Tolls';
 const p=places.find(x=>x.id===a.placeId);
 if(p?.category==='Food'||/\b(lunch|breakfast|dinner|coffee|meal|snack)\b/i.test(a.title))return 'Food';
 if(a.mode==='drive'||/\b(fuel|petrol|gas)\b/i.test(a.title))return 'Fuel';
 if(p?.category==='Shopping')return 'Shopping';
 if(['History','Art & culture','Nature'].includes(p?.category))return 'Activities';
 return 'Other';
}
function migrateExpenseCategory(e){
 if(e.category==='Accommodation')return 'Accommodation (excluded)';
 if(e.category!=='Transport')return e.category;
 if(/park/i.test(e.name))return 'Parking';
 if(/toll|tunnel|m50\b/i.test(e.name))return 'Tolls';
 if(/fuel|petrol|diesel|gasoline|refuel/i.test(e.name))return 'Fuel';
 return 'Transport (unassigned)';
}
function normalizeBudget(s){
 const old=s.budget;
 if(s.budgetTotal===undefined){
   const oldDefault=[['Transport',100],['Food',180],['Activities',60],['Shopping',100],['Accommodation',0],['Other',40]].every(([c,n])=>old[c]===n);
   s.budgetTotal=oldDefault?300:Object.values(old).reduce((a,b)=>a+b,0);
 }
 // The itinerary is the source of truth for planned category amounts.
 s.budget=Object.fromEntries(TRIP.budget);
 s.places=s.places.filter(p=>p.id!=='titanic');
 for(const d of s.days){
   d.activities=d.activities.filter(a=>a.placeId!=='titanic'&&!(a.id==='a6-1'&&/titanic/i.test(a.title)));
   d.notes=d.notes.replace(/ Titanic Experience \(€26 for two\) is an optional extra\./,' All sightseeing is free.');
   if(d.date==='2027-01-28'){
     const oldTimes={return6:'12:45',park6c:'13:30','a6-2':'14:00','cork-stroll':'15:00',return6c:'15:45',home6:'16:00'};
     for(const a of d.activities){const defaultAct=TRIP.schedules[5].find(x=>x[6]===a.id);if(defaultAct&&oldTimes[a.id]===a.time)a.time=defaultAct[0];}
   }
   for(const a of d.activities){
     if(!BUDGET_CATS.includes(a.budgetCategory))a.budgetCategory=inferCategory(a,s.places);
     a.tollCost=a.budgetCategory==='Fuel'?Math.min(a.cost||0,Math.max(0,a.tollCost??DEFAULT_TOLLS[a.id]??0)):0;
   }
 }
 for(const p of Object.values(s.routePlans||{}))p.stops=p.stops.filter(x=>x.placeId!=='titanic');
 for(const e of s.expenses)e.category=migrateExpenseCategory(e);
 return s;
}
const blankState=(revision=10)=>({
 version:1, planRevision:revision,
 days:TRIP.days.map((day,i)=>{const d=revision===2&&i<2?TRIP.v2Days[i]:revision===3&&i===1?TRIP.v3Day:revision<5?TRIP.v4Days[i]:revision===5&&i===1?[...day.slice(0,6),TRIP.v5SundayNotes]:revision<7&&i<2?TRIP.v6FirstDays[i]:revision===7&&i<2?TRIP.v7FirstDays[i]:revision===8&&i<2?TRIP.v8FirstDays[i]:revision<10&&i>=2&&i<=6?TRIP.v9MidDays[i-2]:day,schedule=revision===2&&i<2?TRIP.v2Schedules[i]:revision===3&&i===1?TRIP.v3Schedule:revision<5?TRIP.v4Schedules[i]:revision===5&&i===1?TRIP.v5SundaySchedule:revision<7&&i<2?TRIP.v6FirstSchedules[i]:revision===7&&i<2?TRIP.v7FirstSchedules[i]:revision===8&&i<2?TRIP.v8FirstSchedules[i]:revision<10&&i>=2&&i<=6?TRIP.v9MidSchedules[i-2]:TRIP.schedules[i];return {date:d[0],title:d[1],location:d[2],status:d[3],summary:d[4],image:d[5],notes:d[6],activities:schedule.map((a,j)=>({id:a[6]||'a'+i+'-'+j,time:a[0],title:a[1],placeId:a[2],notes:a[3],done:false,cost:a[4],mode:a[5],optional:Boolean(a[7])}))}}),
 places:TRIP.places.filter(p=>(revision!==2||p[0]!=='park-merrion')&&(revision>=5||!TRIP.guideNewPlaces.includes(p[0]))&&(revision<6||p[0]!=='library')&&(revision>=7||p[0]!=='premier-inn')&&(revision>=8||!['swords-council-parking','esquires-airside'].includes(p[0]))&&(revision<9||p[0]!=='swords-council-parking')).map(row=>{const p=revision===7&&row[0]==='premier-inn'?TRIP.v7Hotel:revision===8&&row[0]==='premier-inn'?TRIP.v8Hotel:revision<10&&row[0]==='mahon'?TRIP.v9Mahon:row;const pre=revision===2?TRIP.v2PlaceValues.find(x=>x[0]===p[0]):revision===3?TRIP.v3PlaceValues.find(x=>x[0]===p[0]):null,old=revision<5?TRIP.v4PlaceValues.find(x=>x[0]===p[0]):null,details=pre||old;return {id:p[0],name:p[1],category:p[2],address:p[3],lat:old?old[4]:p[4],lng:old?old[5]:p[5],notes:details?details[1]:p[6],url:details?details[2]:p[7],estimate:details?details[3]:p[8]}}),
 checks:TRIP.checklist.map((c,i)=>({id:'c'+i,group:c[0],text:c[1],done:false})),
 budget:Object.fromEntries(TRIP.budget),
 expenses:[], selectedDay:0,dayChoices:revision<10?[true,true,false,false,false,false,false,true]:[...GUIDE_DEFAULT_CHOICES],routePlans:{}
});
let localOkay=true, startupNotice='';
function validate(raw){
 if(!raw||raw.version!==1||!Array.isArray(raw.days)||raw.days.length!==8||!Array.isArray(raw.places)||!Array.isArray(raw.checks)||!Array.isArray(raw.expenses)||!raw.budget||typeof raw.budget!=='object')throw Error('This is not a compatible IRTRIP backup.');
 const str=(v,max=1000)=>{if(typeof v!=='string'||v.length>max)throw Error('Invalid text in backup.');return v;};
 const num=(v,max=1000000)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>max)throw Error('Invalid amount in backup.');return v;};
 const coord=(v,m)=>v===null?null:typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=m?v:(()=>{throw Error('Invalid coordinates.')})();
 const opt=(v,values)=>{if(!values.includes(v))throw Error('Invalid selection in backup.');return v};
 const ids=new Set();
 const unique=v=>{str(v,120);if(!v||ids.has(v))throw Error('Duplicate or missing ID in backup.');ids.add(v);return v};
 const list=(a,max)=>{if(!Array.isArray(a)||a.length>max)throw Error('Backup has too many items.');return a};
 const places=list(raw.places,500).map(p=>({id:unique(p.id),name:str(p.name,180),category:opt(p.category,csvCats),address:str(p.address,350),lat:coord(p.lat,90),lng:coord(p.lng,180),notes:str(p.notes,3000),url:str(p.url,2000),estimate:p.estimate===null?null:num(p.estimate)}));
 const placeIds=new Set(places.map(p=>p.id));
 const days=raw.days.map((d,i)=>{
   if(d.date!==TRIP.days[i][0])throw Error('Backup dates do not match this trip.');
   return {date:d.date,title:str(d.title,150),location:str(d.location,180),status:opt(d.status,['Planned','Flexible','Idea']),summary:str(d.summary,500),image:opt(d.image,['','dublin','kilkenny','coast']),notes:str(d.notes,3000),activities:list(d.activities,500).map(a=>{
     if(a.time&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(a.time))throw Error('Invalid activity time.');
     if(a.placeId&&!placeIds.has(a.placeId))throw Error('An activity refers to a missing place.');
     return {id:unique(a.id),time:str(a.time,5),title:str(a.title,180),placeId:str(a.placeId,120),notes:str(a.notes,3000),done:Boolean(a.done),cost:a.cost==null?null:num(a.cost),mode:a.mode===undefined?'none':opt(a.mode,['none','walk','drive']),optional:Boolean(a.optional),budgetCategory:a.budgetCategory===undefined?undefined:opt(a.budgetCategory,BUDGET_CATS),tollCost:a.tollCost===undefined?undefined:num(a.tollCost)};
   })};
 });
 const checks=list(raw.checks,500).map(c=>({id:unique(c.id),group:str(c.group,100),text:str(c.text,300),done:Boolean(c.done)}));
 const budget=Object.fromEntries(TRIP.expenses.map(c=>[c,num(raw.budget[c])]));
 const expenses=list(raw.expenses,1000).map(e=>({id:unique(e.id),name:str(e.name,180),category:opt(e.category,[...new Set([...TRIP.expenses,...EXPENSE_CATS])]),amount:num(e.amount),date:str(e.date,10),payer:opt(e.payer,TRIP.people),notes:str(e.notes,1000)}));
 const dayChoices=Array.isArray(raw.dayChoices)&&raw.dayChoices.length===8?raw.dayChoices.map((x,i)=>i<2||i===7?true:Boolean(x)):[...GUIDE_DEFAULT_CHOICES];
 const routePlans={};for(const preset of GUIDE_PRESETS){const p=raw.routePlans?.[preset.key];if(!p||!Array.isArray(p.stops)||p.stops.length>25||!['walk','drive'].includes(p.mode)||typeof p.start!=='string'||!/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(p.start))continue;routePlans[preset.key]={mode:p.mode,start:p.start,stops:p.stops.filter(s=>s&&placeIds.has(s.placeId)&&Number.isFinite(s.dwell)&&s.dwell>=0&&s.dwell<=600).map(s=>({placeId:s.placeId,dwell:Math.round(s.dwell)}))}}
 return normalizeBudget(upgradePlan({version:1,budgetTotal:raw.budgetTotal===undefined?undefined:num(raw.budgetTotal),planRevision:raw.planRevision===10?10:raw.planRevision===9?9:raw.planRevision===8?8:raw.planRevision===7?7:raw.planRevision===6?6:raw.planRevision===5?5:raw.planRevision===4?4:raw.planRevision===3?3:raw.planRevision===2?2:1,days,places,checks,budget,expenses,dayChoices,routePlans,selectedDay:Math.max(0,Math.min(7,Number.isInteger(raw.selectedDay)?raw.selectedDay:0))}));
}
function upgradePlan(s){
 if(s.planRevision===10)return s;
 if(s.planRevision===9)return upgradeWeek(s);
 if(s.planRevision===8)return upgradeWeek(upgradePaidParking(s));
 if(s.planRevision===7)return upgradeWeek(upgradePaidParking(upgradeParking(s)));
 if(s.planRevision===6)return upgradeWeek(upgradePaidParking(upgradeParking(upgradeHotel(s))));
 if(s.planRevision===5)return upgradeWeek(upgradePaidParking(upgradeParking(upgradeHotel(upgradeDublin(s)))));
 if(s.planRevision===4)return upgradeWeek(upgradePaidParking(upgradeParking(upgradeHotel(upgradeDublin(upgradeGuide(s))))));
 if(s.planRevision===3)return upgradeWeek(upgradePaidParking(upgradeParking(upgradeHotel(upgradeDublin(upgradeGuide(upgradeJervis(s)))))));
 if(s.planRevision===1){
 const fresh=blankState(2);
 for(const p of fresh.places){
   const existing=s.places.find(x=>x.id===p.id);
   if(!existing){if(![...s.days.flatMap(d=>d.activities),...s.checks,...s.expenses].some(x=>x.id===p.id))s.places.push(p);continue}
   const old=TRIP.previousPlaceValues.find(x=>x[0]===p.id);
   if(old){if(existing.notes===old[1])existing.notes=p.notes;if(existing.url===old[2])existing.url=p.url;if(existing.estimate===old[3])existing.estimate=p.estimate}
 }
 s.days.forEach((d,i)=>{
   const previous=TRIP.previousSchedules[i],next=fresh.days[i];
   const same=d.activities.length===previous.length&&d.activities.every((a,j)=>a.id==='a'+i+'-'+j&&a.time===previous[j][0]&&a.title===previous[j][1]&&a.placeId===previous[j][2]&&a.notes===previous[j][3]);
   if(same&&next.activities.every(a=>!a.placeId||s.places.some(p=>p.id===a.placeId))){
     const done=new Map(d.activities.map(a=>[a.id,a.done]));
     d.activities=next.activities.map(a=>({...a,done:done.get(a.id)||false}));
   }else{
     // Keep a customised schedule, filling new fields without replacing custom activities.
     for(const a of d.activities){const def=next.activities.find(x=>x.id===a.id&&x.placeId===a.placeId);if(def){a.cost=def.cost;a.mode=def.mode;a.optional=def.optional}else if(a.cost===null){a.cost=s.places.find(p=>p.id===a.placeId)?.estimate??null}}
   }
   if(d.notes===TRIP.previousDayNotes[i])d.notes=next.notes;
 });
 s.planRevision=2;
 }
 return upgradeWeek(upgradePaidParking(upgradeParking(upgradeHotel(upgradeDublin(upgradeGuide(upgradeJervis(upgradeSunday(s))))))));
}
function upgradeSunday(s){
 const old=blankState(2),fresh=blankState(3),oActs=old.days.slice(0,2).flatMap(d=>d.activities);
 const sameFields=(a,b)=>a&&b&&['time','title','placeId','notes','cost','mode','optional'].every(k=>a[k]===b[k]);
 const oldById=new Map(oActs.map(a=>[a.id,a]));
 const existingById=new Map(s.days.slice(0,2).flatMap(d=>d.activities).map(a=>[a.id,a]));
 const elsewhere=new Set(s.days.slice(2).flatMap(d=>d.activities).map(a=>a.id));
 const usedIds=new Set([...s.days.flatMap(d=>d.activities),...s.checks,...s.expenses,...s.places].map(a=>a.id));
 for(const p of fresh.places){
   const existing=s.places.find(x=>x.id===p.id);
   if(!existing){if(!usedIds.has(p.id)){s.places.push(p);usedIds.add(p.id)}continue}
   const previous=TRIP.v2PlaceValues.find(x=>x[0]===p.id);
   if(previous){if(existing.notes===previous[1])existing.notes=p.notes;if(existing.url===previous[2])existing.url=p.url;if(existing.estimate===previous[3])existing.estimate=p.estimate}
 }
 const newIds=new Set(fresh.days.slice(0,2).flatMap(d=>d.activities).map(a=>a.id));
 const currentPlaces=new Set(s.places.map(p=>p.id));
 const fields=['time','title','placeId','notes','cost','mode','optional'];
 const next=fresh.days.slice(0,2).map((d,i)=>{
   const current=s.days[i],previous=old.days[i];
   const activities=[];
   for(const def of d.activities){
     if(elsewhere.has(def.id))continue;
     const existing=existingById.get(def.id),prior=oldById.get(def.id);
     if(!existing&&prior)continue; // respect any deliberately deleted default activity
     if(!existing&&usedIds.has(def.id))continue;
     const item={...def};
     if(existing){
       if(prior){for(const k of fields)if(existing[k]!==prior[k])item[k]=existing[k]}
       else Object.assign(item,existing);
       item.done=existing.done;
     }
     if(item.placeId&&!currentPlaces.has(item.placeId))item.placeId=existing?.placeId||'';
     if(item.placeId&&!currentPlaces.has(item.placeId))item.placeId='';
     activities.push(item);
   }
   for(const item of current.activities){
     if(newIds.has(item.id))continue;
     if(item.id==='a1-0'&&sameFields(item,oldById.get(item.id))&&!item.done)continue; // obsolete unedited family placeholder
     activities.push(item);
   }
   const out={...current,activities};
   for(const k of ['title','location','status','summary','image','notes'])if(current[k]===previous[k])out[k]=d[k];
   return out;
 });
 s.days[0]=next[0];s.days[1]=next[1];s.planRevision=3;
 return s;
}
function upgradeJervis(s){
 const prior=blankState(3),fresh=blankState(4),day=s.days[1],before=prior.days[1],after=fresh.days[1];
 const parking=fresh.places.find(p=>p.id==='park-dublin');
 const ids=new Set([...s.places,...s.days.flatMap(d=>d.activities),...s.checks,...s.expenses].map(x=>x.id));
 if(!s.places.some(p=>p.id===parking.id)&&!ids.has(parking.id)){s.places.push(parking);ids.add(parking.id)}
 for(const p of fresh.places){
   const existing=s.places.find(x=>x.id===p.id),old=TRIP.v3PlaceValues.find(x=>x[0]===p.id);
   if(existing&&old){if(existing.notes===old[1])existing.notes=p.notes;if(existing.url===old[2])existing.url=p.url;if(existing.estimate===old[3])existing.estimate=p.estimate;
     if(p.id==='park-dublin'&&existing.lat===53.3486&&existing.lng===-6.2663){existing.lat=p.lat;existing.lng=p.lng}
   }
 }
 const fields=['time','title','placeId','notes','cost','mode','optional'];
 const parkingAvailable=s.places.some(p=>p.id==='park-dublin');
 if(parkingAvailable){
   for(const def of after.activities){
     const old=before.activities.find(a=>a.id===def.id),existing=day.activities.find(a=>a.id===def.id);
     if(!old)continue;
     if(!existing){
       if(['park0','return0'].includes(def.id)&&!ids.has(def.id)){
         const index=after.activities.indexOf(def),nextIds=new Set(after.activities.slice(index+1).map(a=>a.id)),at=day.activities.findIndex(a=>nextIds.has(a.id));
         day.activities.splice(at===-1?day.activities.length:at,0,{...def});ids.add(def.id);
       }
       continue;
     }
     if(['park0','return0'].includes(def.id)){
       const customNote=existing.notes!==old.notes?existing.notes:'';
       if(existing.time===old.time)existing.time=def.time;
       existing.title=def.title;existing.placeId=def.placeId;existing.cost=def.cost;existing.mode=def.mode;existing.optional=def.optional;
       existing.notes=(def.notes+(customNote?'\nPrevious personal note: '+customNote:'')).slice(0,3000);
     }else{
       for(const k of fields)if(existing[k]===old[k]&&old[k]!==def[k])existing[k]=def[k];
     }
   }
   if(day.notes===before.notes)day.notes=after.notes;
   else if(!day.notes.includes('Selected Sunday parking: Jervis Shopping Centre'))day.notes=('Selected Sunday parking: Jervis Shopping Centre (€15/day).\n'+day.notes).slice(0,3000);
 }
 s.planRevision=4;return s;
}
function upgradeGuide(s){
 const old=blankState(4),fresh=blankState(5),used=new Set([...s.places,...s.days.flatMap(d=>d.activities),...s.checks,...s.expenses].map(x=>x.id));
 for(const p of fresh.places){const current=s.places.find(x=>x.id===p.id);if(!current){if(TRIP.guideNewPlaces.includes(p.id)&&!used.has(p.id)){s.places.push(p);used.add(p.id)}continue}
   const previous=old.places.find(x=>x.id===p.id);if(previous){for(const k of ['notes','url','estimate','lat','lng'])if(current[k]===previous[k])current[k]=p[k]}
 }
 for(let i=0;i<8;i++){const day=s.days[i],before=old.days[i],after=fresh.days[i];
   for(const k of ['title','location','status','summary','image','notes'])if(day[k]===before[k])day[k]=after[k];
   for(const def of after.activities){const prior=before.activities.find(a=>a.id===def.id),existing=day.activities.find(a=>a.id===def.id);
     if(existing&&prior){for(const k of ['time','title','placeId','notes','cost','mode','optional'])if(existing[k]===prior[k])existing[k]=def[k]}
     else if(!prior&&!used.has(def.id)&&(!def.placeId||s.places.some(p=>p.id===def.placeId))){const laterIds=new Set(after.activities.slice(after.activities.indexOf(def)+1).map(a=>a.id)),at=day.activities.findIndex(a=>laterIds.has(a.id));day.activities.splice(at===-1?day.activities.length:at,0,{...def});used.add(def.id)}
   }
   for(const a of day.activities)if(a.placeId&&!s.places.some(p=>p.id===a.placeId))a.placeId='';
 }
 s.dayChoices??=[...GUIDE_DEFAULT_CHOICES];s.routePlans??={};s.planRevision=5;return s;
}
function upgradeDublin(s){
 const old=blankState(5),fresh=blankState(6),day=s.days[1],before=old.days[1],after=fresh.days[1];
 // The requested stop removal and 10:00 start apply to existing trips too.
 day.activities=day.activities.filter(a=>a.placeId!=='library'&&!(a.id==='a0-3'&&a.title==='The Library Project'));
 for(const item of day.activities){
   const prior=before.activities.find(a=>a.id===item.id),next=after.activities.find(a=>a.id===item.id);
   if(!prior||!next)continue;
   if(item.id==='park0'||item.time===prior.time)item.time=next.time;
   if(item.notes===prior.notes)item.notes=next.notes;
 }
 if(day.notes===before.notes)day.notes=after.notes;
 s.routePlans??={};
 const route=s.routePlans['sun-walk'];
 if(route){
   route.start='10:00';
   route.stops=route.stops.filter(a=>a.placeId!=='library');
   for(const stop of route.stops)if(stop.placeId==='gallery'&&stop.dwell===65)stop.dwell=95;
 }
 // Only remove the saved place if no other day or route still references it.
 if(!s.days.some(d=>d.activities.some(a=>a.placeId==='library'))&&!Object.values(s.routePlans).some(p=>p.stops.some(a=>a.placeId==='library')))s.places=s.places.filter(p=>p.id!=='library');
 s.planRevision=6;return s;
}
function upgradeHotel(s){
 const old=blankState(6),fresh=blankState(7),hotel=fresh.places.find(p=>p.id==='premier-inn');
 const used=new Set([...s.places,...s.days.flatMap(d=>d.activities),...s.checks,...s.expenses].map(x=>x.id));
 if(!s.places.some(p=>p.id===hotel.id)&&!used.has(hotel.id)){s.places.push(hotel);used.add(hotel.id)}
 const hotelAvailable=s.places.some(p=>p.id===hotel.id);
 for(let i=0;i<2;i++){
   const day=s.days[i],before=old.days[i],after=fresh.days[i];
   for(const k of ['summary','notes'])if(day[k]===before[k])day[k]=after[k];
   for(const next of after.activities){
     const prior=before.activities.find(a=>a.id===next.id),current=day.activities.find(a=>a.id===next.id);
     if(next.placeId===hotel.id&&!hotelAvailable)continue;
     if(current&&prior){
       for(const k of ['time','title','placeId','notes','cost','mode','optional'])if(current[k]===prior[k])current[k]=next[k];
     }else if(!prior&&!used.has(next.id)&&(!next.placeId||s.places.some(p=>p.id===next.placeId))){
       const later=new Set(after.activities.slice(after.activities.indexOf(next)+1).map(a=>a.id));
       const at=day.activities.findIndex(a=>later.has(a.id));
       day.activities.splice(at===-1?day.activities.length:at,0,{...next});used.add(next.id);
     }
   }
 }
 const arrival=s.routePlans?.arrival;
 if(hotelAvailable&&arrival&&arrival.mode==='drive'&&arrival.stops.length===2&&arrival.stops[0].placeId==='airport'&&arrival.stops[1].placeId==='park-dublin')arrival.stops[1].placeId=hotel.id;
 s.planRevision=7;return s;
}
function upgradeParking(s){
 const old=blankState(7),fresh=blankState(8);
 const used=new Set([...s.places,...s.days.flatMap(d=>d.activities),...s.checks,...s.expenses].map(x=>x.id));
 for(const id of ['swords-council-parking','esquires-airside']){
  if(!used.has(id)){s.places.push(fresh.places.find(p=>p.id===id));used.add(id)}
 }
 const hotel=s.places.find(p=>p.id==='premier-inn');
 if(hotel&&hotel.notes===old.places.find(p=>p.id===hotel.id).notes)hotel.notes=fresh.places.find(p=>p.id===hotel.id).notes;
 for(let i=0;i<2;i++){
  const day=s.days[i],before=old.days[i],after=fresh.days[i];
  for(const k of ['summary','notes'])if(day[k]===before[k])day[k]=after[k];
  for(const next of after.activities){
   const prior=before.activities.find(a=>a.id===next.id),current=day.activities.find(a=>a.id===next.id);
   if(next.placeId&&!s.places.some(p=>p.id===next.placeId))continue;
   if(current&&prior){
    for(const k of ['time','title','placeId','notes','cost','mode','optional'])if(current[k]===prior[k])current[k]=next[k];
    if(current.id==='hotel-night'){current.cost=0;current.notes=next.notes;}
    if(current.id==='hotel-parking')current.optional=true;
   }else if(!prior&&!used.has(next.id)){
    const later=new Set(after.activities.slice(after.activities.indexOf(next)+1).map(a=>a.id));
    const at=day.activities.findIndex(a=>later.has(a.id));
    day.activities.splice(at===-1?day.activities.length:at,0,{...next});used.add(next.id);
   }
  }
  if(i===1){
   const a=day.activities,bi=a.findIndex(x=>x.id==='hotel-breakfast'),ci=a.findIndex(x=>x.id==='checkout1');
   if(bi!==-1&&ci!==-1&&bi<ci){const b=a.splice(bi,1)[0];a.splice(a.findIndex(x=>x.id==='checkout1')+1,0,b)}
   const collect=a.findIndex(x=>x.id==='collect-car'),checkout=a.findIndex(x=>x.id==='checkout1');
   if(collect!==-1&&checkout!==-1&&collect>checkout){const c=a.splice(collect,1)[0];a.splice(a.findIndex(x=>x.id==='checkout1'),0,c)}
  }
 }
 const drive=s.routePlans?.['sun-hotel'];if(drive?.start==='09:20')drive.start='09:25';
 s.planRevision=8;return s;
}
function upgradePaidParking(s){
 const old=blankState(8),fresh=blankState(9),hotel=s.places.find(p=>p.id==='premier-inn');
 if(hotel&&hotel.notes===old.places.find(p=>p.id==='premier-inn').notes)hotel.notes=fresh.places.find(p=>p.id==='premier-inn').notes;
 for(let i=0;i<2;i++){
  const day=s.days[i],before=old.days[i],after=fresh.days[i];
  for(const k of ['summary','notes'])if(day[k]===before[k])day[k]=after[k];
  day.activities=day.activities.filter(a=>!['swords-free-parking','collect-car'].includes(a.id));
 }
 const day=s.days[0],parking=day.activities.find(a=>a.id==='hotel-parking'),next=fresh.days[0].activities.find(a=>a.id==='hotel-parking');
 if(parking){for(const k of ['title','cost','notes','optional'])parking[k]=next[k];}
 else if(hotel&&![...s.places,...s.days.flatMap(d=>d.activities),...s.checks,...s.expenses].some(a=>a.id===next.id))day.activities.push({...next});
 if(!s.days.some(d=>d.activities.some(a=>a.placeId==='swords-council-parking'))&&!Object.values(s.routePlans??{}).some(p=>p.stops.some(a=>a.placeId==='swords-council-parking')))s.places=s.places.filter(p=>p.id!=='swords-council-parking');
 s.planRevision=9;return s;
}
function upgradeWeek(s){
 const old=blankState(9),fresh=blankState(10),priorDays=s.days.slice();
 const used=new Set([...s.places,...s.days.flatMap(d=>d.activities),...s.checks,...s.expenses].map(x=>x.id));
 const mahon=s.places.find(p=>p.id==='mahon'),beforeMahon=old.places.find(p=>p.id==='mahon'),afterMahon=fresh.places.find(p=>p.id==='mahon');
 if(mahon)for(const k of ['name','address','lat','lng','notes','url'])if(mahon[k]===beforeMahon[k])mahon[k]=afterMahon[k];
 const mapping={3:2,5:6,6:4};
 for(const [to,from] of Object.entries(mapping)){
  const i=Number(to),prev=priorDays[from],before=old.days[from],after=fresh.days[i];
  const day={...after,activities:[]};
  // Move personal edits and completion flags with the outing rather than the old calendar date.
  for(const a of after.activities){
   const b=before.activities.find(x=>x.id===a.id),c=prev.activities.find(x=>x.id===a.id);
   if(b&&c){const next={...c};for(const k of ['title','time','placeId','notes','cost','mode','optional'])if(next[k]===b[k])next[k]=a[k];day.activities.push(next)}
   else if(!b&&!used.has(a.id)&&(!a.placeId||s.places.some(p=>p.id===a.placeId))){day.activities.push({...a});used.add(a.id)}
  }
  for(const c of prev.activities)if(!before.activities.some(a=>a.id===c.id))day.activities.push(c);
  s.days[i]=day;
 }
 for(const i of [2,4]){
   const day={...fresh.days[i],activities:fresh.days[i].activities.filter(a=>!used.has(a.id)&&(!a.placeId||s.places.some(p=>p.id===a.placeId)))};
   const source=i===2?3:5;
   for(const a of priorDays[source].activities)if(!old.days[source].activities.some(x=>x.id===a.id))day.activities.push({...a,optional:true});
   s.days[i]=day;
 }
 if(s.days[7].summary==='Pack, return the rental car and fly home.')s.days[7].summary=fresh.days[7].summary;
 s.dayChoices=[...GUIDE_DEFAULT_CHOICES];
 s.planRevision=10;return s;
}
let state;
try{const saved=localStorage.getItem(KEY);state=saved?validate(JSON.parse(saved)):normalizeBudget(blankState())}catch(e){state=normalizeBudget(blankState());localOkay=false;startupNotice='Saved data could not be loaded. Export or import a backup before making changes.'}
let budgetTrackerOpen=false;
let tab='itinerary', placeFilter='All',placeQuery='',mapFilter='all',expenseFilter='All', currentMap=null, markers={}, toastTimer, editHandler=null, editingId='';
const validTabs=['itinerary','route','map','saved','budget','checklist','settings'];
const labels={itinerary:'Travel guide',route:'Route planner',map:'Map',saved:'Saved places',budget:'Budget',checklist:'Checklist',settings:'Trip settings'};
const dialog=$('#dialog'), form=$('#editor');
function persist(quiet=false){
 try{localStorage.setItem(KEY,JSON.stringify(state));localOkay=true;const el=$('.local-status');if(el)el.innerHTML='<i></i> Saved on this device';return true}
 catch(e){localOkay=false;const el=$('.local-status');if(el)el.textContent='Saving unavailable';if(!quiet)toast('Could not save locally. Export a backup.');return false}
}
function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3500)}
function change(message){const success=persist();render();if(message&&success)toast(message)}
function getPlace(id){return state.places.find(p=>p.id===id)}
function dayIndex(){return state.selectedDay}
function day(){return state.days[dayIndex()]}
function mapUrl(p){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([p.name,p.address].filter(Boolean).join(', '))}
function directionsUrl(p,mode='walk',from=null){const loc=x=>[x.name,x.address].filter(Boolean).join(', ');if(!p)return '';return 'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(loc(p))+'&travelmode='+(mode==='drive'?'driving':'walking')+(from&&from.id!==p.id?'&origin='+encodeURIComponent(loc(from)):'')}
function previousPlace(activities,i){const prev=activities[i-1];return prev&&(!prev.optional||prev.done||activities[i].optional)?getPlace(prev.placeId)||null:null}
function activityUrl(a,p,activities,i){return a.mode==='none'?mapUrl(p):directionsUrl(p,a.mode,previousPlace(activities,i))}
function mapPlaceUrl(p){if(mapFilter==='all')return mapUrl(p);const acts=state.days[Number(mapFilter)]?.activities||[],i=acts.findIndex(a=>a.placeId===p.id);return i<0?mapUrl(p):activityUrl(acts[i],p,acts,i)}
function walkRoute(ids){const ps=ids.map(getPlace);if(ps.some(p=>!p))return '';const loc=p=>[p.name,p.address].filter(Boolean).join(', ');return 'https://www.google.com/maps/dir/?api=1&travelmode=walking&origin='+encodeURIComponent(loc(ps[0]))+'&destination='+encodeURIComponent(loc(ps.at(-1)))+'&waypoints='+encodeURIComponent(ps.slice(1,-1).map(loc).join('|'))}
function modeLabel(mode){return mode==='walk'?'Walk':mode==='drive'?'Drive':'At location'}
function plannedTotals(activities){return activities.reduce((t,a)=>{if(a.cost===null)t.unknown++;else t[a.optional?'optional':'base']+=a.cost;return t},{base:0,optional:0,unknown:0})}
function costDetails(a){return '<span class="price-chip '+(a.cost===null?'unset':'')+'">'+(a.cost===null?'Price not set':a.cost===0?'€0':money(a.cost))+'</span><span class="mode-chip">'+modeLabel(a.mode)+'</span>'+(a.optional?'<span class="mode-chip optional-chip">Optional</span>':'')}
function link(url,label,cls=''){const u=safeUrl(url);return u?'<a class="'+esc(cls)+'" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>':''}
function daysLeft(){
 const t=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Dublin',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const val=Object.fromEntries(t.map(p=>[p.type,p.value])), now=Date.UTC(+val.year,+val.month-1,+val.day);
 return Math.round((Date.parse(TRIP.start+'T00:00:00Z')-now)/86400000);
}
function header(title,desc,action=''){return '<div class="section-head"><div class="page-title"><h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p></div>'+action+'</div>'}
function progress(done,total){return '<div class="progress" role="progressbar" aria-label="Progress" aria-valuenow="'+done+'" aria-valuemax="'+Math.max(total,1)+'"><i style="width:'+Math.min(100,total?done/total*100:0)+'%"></i></div>'}
function pill(status){return '<span class="pill '+esc(status.toLowerCase())+'">'+esc(status)+'</span>'}
function render(){
 if(currentMap){currentMap.stop();currentMap.remove();currentMap=null;markers={}}
 $$('.navigation button,.mobile-nav button').forEach(b=>{b.classList.toggle('active',b.dataset.tab===tab);if(b.dataset.tab===tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 $('#breadcrumb').textContent='Your trip / '+labels[tab];
 const body=$('#view');
 body.innerHTML=({itinerary:renderTravelGuide,route:renderRoutePlanner,map:renderMap,saved:renderPlaces,budget:renderBudget,checklist:renderChecklist,settings:renderSettings}[tab])();
 if(tab==='map')initMap();else if(tab==='route')initRoutePlanner();else if(tab==='itinerary')initGuidePreview();
}
function renderItinerary(){
 const d=day(), count=daysLeft(), tripEnded=count<-7, travelling=count<=0&&!tripEnded;
 const done=d.activities.filter(x=>x.done).length,total=d.activities.length,est=plannedTotals(d.activities);
 const dateTabs=state.days.map((x,i)=>'<button class="day-tab '+(i===dayIndex()?'active':'')+'" data-action="day" data-index="'+i+'" aria-pressed="'+(i===dayIndex())+'" title="'+esc(x.location)+'"><span class="day-week">'+shortDay(x.date)+'</span><strong>'+dayNum(x.date)+'</strong><span class="day-label">'+esc(x.location.split(' / ')[0])+'</span><i class="'+x.status.toLowerCase()+'"></i></button>').join('');
 const rows=d.activities.map((a,i)=>{
   const p=getPlace(a.placeId);
   return '<div class="activity '+(a.done?'done':'')+'"><div class="time">'+esc(a.time||'Anytime')+'</div><button class="tick '+(a.done?'checked':'')+'" data-action="toggle-act" data-id="'+esc(a.id)+'" aria-label="'+(a.done?'Mark incomplete':'Complete activity')+'" aria-pressed="'+a.done+'">'+(a.done?'✓':'')+'</button><div class="activity-text"><h3>'+esc(a.title)+'</h3>'+(a.notes?'<p>'+esc(a.notes)+'</p>':'')+'<div class="activity-pricing">'+costDetails(a)+'</div><div class="activity-links">'+(p?link(activityUrl(a,p,d.activities,i),a.mode==='walk'?'Walking directions ↗':a.mode==='drive'?'Driving directions ↗':'Location ↗')+link(p.url,p.id==='kimchi'?'Menu ↗':'Website ↗'):'')+'</div></div><div class="activity-controls"><button class="mini-button" data-action="edit-act" data-id="'+esc(a.id)+'" title="Edit activity" aria-label="Edit '+esc(a.title)+'">✎</button><button class="mini-button" data-action="move-act" data-id="'+esc(a.id)+'" data-direction="-1" '+(i===0?'disabled':'')+' title="Move up" aria-label="Move up">↑</button><button class="mini-button" data-action="move-act" data-id="'+esc(a.id)+'" data-direction="1" '+(i===total-1?'disabled':'')+' title="Move down" aria-label="Move down">↓</button></div></div>';
 }).join('');
 const mapPlaces=[...new Set(d.activities.map(a=>a.placeId))].filter(id=>getPlace(id));
 return '<div class="hero"><div><div class="eyebrow">23 — 30 JANUARY 2027 · IRELAND</div><h1>Irish winter<br>escape.</h1><p>Dublin city days, winding roads and a home base in Clonmel.</p></div><div class="countdown"><strong>'+(tripEnded?'✓':travelling?'✳︎':count)+'</strong><span>'+(tripEnded?'Trip complete':travelling?'Trip in progress':'days to go')+'</span></div></div>'+
 '<div class="trip-meta"><div class="meta"><span class="meta-icon">⌂</span><div><small>Home base</small><strong>Clonmel</strong></div></div><div class="meta"><span class="meta-icon">↗</span><div><small>Transport</small><strong>Drive + walk</strong></div></div><div class="meta"><span class="meta-icon">▤</span><div><small>Trip length</small><strong>8 days · 7 nights</strong></div></div></div>'+
 '<div class="section-head"><div><h2>Day by day</h2><p>Select a date to see walking routes and estimated costs for two.</p></div><button class="secondary" data-tab="saved">♡ Saved places</button></div><div class="date-strip" aria-label="Trip dates">'+dateTabs+'</div>'+
 '<div class="content-grid"><section class="panel"><div class="day-banner '+esc(d.image)+'"><div><span class="pill banner-pill">'+esc(fmtDate(d.date))+' · '+esc(d.status)+'</span><h2>'+esc(d.title)+'</h2><p>'+esc(d.summary)+'</p></div><button class="icon-button" data-action="edit-day" title="Edit day" aria-label="Edit day">✎</button></div><div class="timeline-head"><h3>Schedule <span class="muted"> · '+done+'/'+total+' done</span></h3><button class="primary" data-action="add-act">+ Activity</button></div><div class="timeline">'+(rows||'<div class="empty">Nothing scheduled yet. Add an activity when you feel like it.</div>')+'</div></section>'+
 '<aside class="right-rail"><section class="panel panel-pad"><div class="card-heading"><h3>Day overview</h3>'+pill(d.status)+'</div><p>'+esc(d.location)+'</p>'+progress(done,total)+'<div class="quick-stat"><span class="muted">Completed activities</span><strong>'+done+' / '+total+'</strong></div><div class="estimate-summary"><small>ESTIMATE FOR TWO</small><strong>'+money(est.base)+'</strong>'+(est.optional?'<p>+ '+money(est.optional)+' optional</p>':'')+(est.unknown?'<p>'+est.unknown+' prices not set</p>':'')+'<p>Flights and rental excluded. Fuel, tolls and meals are allowances; shopping extra. Any missing prices are excluded until entered.</p></div>'+(dayIndex()===1?'<div class="walking-summary"><strong>Jervis walking loop · 7.6 km</strong><small>About 1 h 41 min walking, plus time at each stop. Return to the same car park.</small><div class="activity-links">'+link(walkRoute(['park-dublin','gallery','forbidden','subcity']),'Morning walk ↗')+link(walkRoute(['subcity','kimchi','barracks','park-dublin']),'Afternoon walk ↗')+'</div></div>':'')+(mapPlaces.length?'<button class="route-link" data-action="day-map" style="width:100%">Show '+mapPlaces.length+' place'+(mapPlaces.length===1?'':'s')+' on map <span>↗</span></button>':'')+'</section>'+
 '<section class="panel panel-pad"><div class="card-heading"><h3>Day notes</h3><small id="notes-status">Autosaves</small></div><textarea class="notes" id="day-notes" maxlength="3000" aria-label="Day notes" placeholder="Add reminders or ideas...">'+esc(d.notes)+'</textarea></section>'+
 (dayIndex()===0?'<div class="notice"><strong>Saturday night arrival</strong>Staying at Premier Inn Dublin Airport in Swords. Room excluded from the €300 budget; €15 overnight hotel parking included.</div>':dayIndex()===1?'<div class="notice"><strong>Sunday opening hours</strong>National Gallery opens at 11:00, Collins Barracks at 13:00. Check seasonal closures. Jervis car park closes at 20:00. Kimchi is selected, not reserved.</div>':'<div class="notice"><strong>January flexibility</strong>Keep the road trips interchangeable. Check weather, opening hours and daylight on the day.</div>')+'</aside></div>';
}
function applyPlaceFilter(){return state.places.filter(p=>(placeFilter==='All'||p.category===placeFilter)&&[p.name,p.address,p.notes].join(' ').toLowerCase().includes(placeQuery.toLowerCase()))}
function options(values,selected){return values.map(v=>'<option value="'+esc(v)+'" '+(v===selected?'selected':'')+'>'+esc(v)+'</option>').join('')}
function renderPlaces(){
 return header('Saved places','All the stops, shops, museums and ideas you might want to visit.','<button class="primary" data-action="add-place">+ Place</button>')+
 '<div class="toolbar"><div class="filter-group"><input class="search" id="place-search" placeholder="Search places…" aria-label="Search places" value="'+esc(placeQuery)+'"><select id="place-filter" aria-label="Filter by category">'+options(['All',...csvCats],placeFilter)+'</select></div><small id="place-count">'+applyPlaceFilter().length+' places</small></div><div class="place-grid" id="places-list">'+placeCards()+'</div>';
}
function placeCards(){return applyPlaceFilter().map(p=>{
 const planned=state.days.some(d=>d.activities.some(a=>a.placeId===p.id));
 const cl=p.category.toLowerCase().split(' ')[0];
 return '<article class="panel place-card"><div class="place-top"><div class="category-icon '+esc(cl)+'">'+iconCat(p.category)+'</div><span class="pill '+(planned?'planned':'idea')+'">'+(planned?'In itinerary':'Saved idea')+'</span></div><h3>'+esc(p.name)+'</h3><p class="place-address">'+esc(p.address||'Location not set')+'</p><p>'+esc(p.notes)+'</p>'+(p.estimate!==null?'<small>'+ (p.estimate===0?'Free / no planned fee':'Est. '+money(p.estimate)+' for two')+'</small>':'')+'<div class="place-bottom"><button class="secondary" data-action="plan-place" data-id="'+esc(p.id)+'">+ Add to day</button>'+link(mapUrl(p),'Location ↗')+link(p.url,'Website ↗')+'<button data-action="edit-place" data-id="'+esc(p.id)+'">Edit</button></div></article>'
 }).join('')||'<div class="empty">No places match your search.</div>';}
function selectedMapPlaces(){
 const ids=mapFilter==='all'?null:new Set(state.days[Number(mapFilter)]?.activities.map(a=>a.placeId)||[]);
 return state.places.filter(p=>!ids||ids.has(p.id));
}
function renderMap(){
 const ps=selectedMapPlaces();
 return header('Explore on the map','See your destinations. Use the itinerary’s walking and driving links for each leg.')+
 '<div class="toolbar"><div class="filter-group"><select id="map-filter" aria-label="Map day filter"><option value="all">All saved places</option>'+state.days.map((d,i)=>'<option value="'+i+'" '+(String(i)===mapFilter?'selected':'')+'>'+esc(fmtDate(d.date)+' · '+d.location)+'</option>').join('')+'</select><button class="secondary" data-action="fit-map">⌖ Fit all places</button></div><small>'+ps.length+' places</small></div><div class="map-layout"><section class="panel map-outer"><div id="map" class="map" aria-label="Interactive map"></div><div class="map-caption">Pins are approximate reference locations. Use individual navigation links for exact addresses. Street-map tiles require internet; the offline outline is made with Natural Earth. © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>.</div></section><section class="panel map-list">'+(ps.map((p,i)=>'<div class="map-entry"><div class="category-icon">'+iconCat(p.category)+'</div><button data-action="focus-map" data-id="'+esc(p.id)+'"><h3>'+esc(p.name)+'</h3><small>'+esc(p.address||'No address')+'</small></button>'+link(mapPlaceUrl(p),'↗','icon-button')+'</div>').join('')||'<div class="empty">No locations for this day yet.</div>')+'</section></div>';
}
function initMap(){
 if(!globalThis.L){$('#map').textContent='Map could not load. Use the directions links in the list.';return}
 currentMap=L.map('map',{scrollWheelZoom:false,zoomControl:true}).setView([52.8,-7.2],7);
 currentMap.createPane('offlineBoundaries'); currentMap.getPane('offlineBoundaries').style.zIndex=150;
 currentMap.createPane('offlineLabels');currentMap.getPane('offlineLabels').style.zIndex=190;
 if(typeof OUTLINE!=='undefined'){
   const renderer=L.canvas({pane:'offlineBoundaries'});
   L.geoJSON(OUTLINE,{renderer,pane:'offlineBoundaries',interactive:false,style:()=>({color:'#91af98',weight:1,fillColor:'#e4eddd',fillOpacity:1})}).addTo(currentMap);
   [['Ireland',53.1,-8.2],['Dublin',53.38,-6.18],['Clonmel',52.39,-7.77],['Cork',51.94,-8.48],['Waterford',52.30,-7.08],['Kilkenny',52.70,-7.23]].forEach(([name,lat,lng])=>L.marker([lat,lng],{pane:'offlineLabels',interactive:false,icon:L.divIcon({className:'offline-label',html:name,iconSize:[80,20],iconAnchor:[40,10]})}).addTo(currentMap));
 }
 const tileLayer=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | Natural Earth'});
 tileLayer.on('tileerror',()=>{const el=document.querySelector('.map-caption');if(el&&!el.dataset.warned){el.dataset.warned='1';el.insertAdjacentHTML('afterbegin','<strong>Street tiles unavailable · showing outline. </strong>')}}).addTo(currentMap);
 selectedMapPlaces().forEach(p=>{
   if(p.lat===null||p.lng===null)return;
   const mark=L.marker([p.lat,p.lng],{icon:L.divIcon({className:'map-marker'+(p.category==='Food'?' place':''),html:esc(iconCat(p.category)),iconSize:[29,29],iconAnchor:[14,14]}),title:p.name,alt:p.name});
   mark.bindPopup('<strong>'+esc(p.name)+'</strong><p>'+esc(p.address)+'</p>'+link(mapPlaceUrl(p),'Directions / location ↗')+' '+link(p.url,'Website ↗')).addTo(currentMap);markers[p.id]=mark;
 });
 fitMap();
}
function fitMap(){if(!currentMap)return;const m=Object.values(markers);if(m.length===1){currentMap.setView(m[0].getLatLng(),14)}else if(m.length){currentMap.fitBounds(L.featureGroup(m).getBounds(),{padding:[35,35],maxZoom:14})}else currentMap.setView([52.8,-7.2],7)}
function categorizedForecast(){
 const rows=Object.fromEntries(BUDGET_CATS.map(c=>[c,{base:0,optional:0,items:[]}]));
 state.days.forEach((d,i)=>d.activities.forEach(a=>{
  if(!a.cost)return;
  const category=a.budgetCategory||inferCategory(a,state.places),optional=a.optional||!state.dayChoices[i],toll=category==='Fuel'?Math.min(a.cost,a.tollCost||0):0;
  const add=(c,amount)=>{if(amount<=0)return;const row=rows[c]||rows.Other;row[optional?'optional':'base']+=amount;row.items.push({day:i,activity:a,amount,optional});};
  add(category,a.cost-toll);if(toll)add('Tolls',toll);
 }));
 return rows;
}
function spentFor(c){return state.expenses.filter(e=>e.category===c).reduce((a,e)=>a+e.amount,0)}
function renderBudget(){
 const total=state.budgetTotal,actual=state.expenses.filter(e=>e.category!=='Accommodation (excluded)').reduce((a,e)=>a+e.amount,0),forecast=tripForecast(),remaining=total-forecast.base,categories=categorizedForecast();
 const transport=categories.Fuel.base+categories.Parking.base+categories.Tolls.base;
 const stat=(label,n,cls='')=>'<div class="'+cls+'"><small>'+esc(label)+'</small><strong>'+money(n)+'</strong></div>';
 const item=x=>'<div class="budget-cost-detail"><button data-action="edit-act" data-day="'+x.day+'" data-id="'+esc(x.activity.id)+'"><small>'+esc(shortDay(state.days[x.day].date))+' '+dayNum(state.days[x.day].date)+'</small><span>'+esc(x.activity.title)+'</span></button><strong>'+money(x.amount)+'</strong></div>';
 const row=(c,label=c)=>{
   const data=categories[c]||{base:0,optional:0,items:[]},items=data.items.filter(x=>!x.optional);
   if(!items.length)return '<div class="budget-simple-row"><span>'+esc(label)+'</span><strong>'+money(data.base)+'</strong></div>';
   return '<details class="budget-simple-detail"><summary><span>'+esc(label)+'</span><strong>'+money(data.base)+'</strong><span class="budget-expand" aria-hidden="true">⌄</span></summary><div class="budget-details-inner">'+items.map(item).join('')+'</div></details>';
 };
 const groupHead=(title,amount)=>'<div class="budget-section-heading"><h2>'+esc(title)+'</h2><strong>'+money(amount)+'</strong></div>';
 const choice=(title,amount,included,action,attrs)=>'<div class="budget-choice"><div><strong>'+esc(title)+'</strong><small>'+money(amount)+(included?' · Included':' · Not included')+'</small></div><button class="'+(included?'secondary':'primary')+'" data-action="'+action+'" '+attrs+' aria-pressed="'+included+'">'+(included?'Remove':'Include')+'</button></div>';
 const dayOptions=[3,5,6].filter(i=>i===6||!state.dayChoices[i]).map(i=>choice(state.days[i].title,plannedTotals(state.days[i].activities).base,state.dayChoices[i],'guide-include','data-index="'+i+'"')).join('');
 const activityOptions=state.days.flatMap((d,i)=>state.dayChoices[i]?d.activities.filter(a=>a.cost>0&&(a.optional||a.id==='castle-interior')).map(a=>choice(a.title,a.cost,!a.optional,'budget-toggle-option','data-day="'+i+'" data-id="'+esc(a.id)+'"')):[]).join('');
 const ex=state.expenses.filter(e=>expenseFilter==='All'||e.category===expenseFilter).slice().reverse();
 const exRows=ex.map(e=>'<div class="expense"><div class="left"><h3>'+esc(e.name)+'</h3><small>'+esc(e.date)+' · '+esc(e.category)+' · '+esc(e.payer)+'</small>'+(e.notes?'<p class="muted">'+esc(e.notes)+'</p>':'')+'</div><div class="right"><strong>'+money(e.amount)+'</strong><button class="icon-button" data-action="edit-expense" data-id="'+esc(e.id)+'" aria-label="Edit expense">✎</button></div></div>').join('');
 return '<div class="budget-page"><div class="budget-page-head"><div><h1>Trip budget</h1><p>For 2 people · 23–30 January</p></div></div>'+
 '<section class="budget-hero"><div class="budget-hero-top"><div><small>Total budget</small><strong>'+money(total)+'</strong></div><button data-action="edit-budget" aria-label="Edit total budget">Edit</button></div><div class="budget-hero-stats">'+stat('Estimated cost',forecast.base)+stat(remaining<0?'Over budget':'Money left over',Math.abs(remaining),remaining<0?'budget-negative':'budget-positive')+'</div></section>'+
 '<div class="budget-plan-grid"><section class="budget-section budget-transport">'+groupHead('Fuel, parking & tolls',transport)+row('Fuel','Fuel (petrol)')+row('Parking')+row('Tolls')+'</section>'+
 '<section class="budget-section budget-food">'+groupHead('Food budget',categories.Food.base)+categories.Food.items.filter(x=>!x.optional).map(item).join('')+(!categories.Food.items.some(x=>!x.optional)?'<div class="budget-simple-row"><span>No meals planned</span><strong>€0.00</strong></div>':'')+'</section>'+
 '<section class="budget-section budget-extras">'+groupHead('Activities & other',categories.Activities.base+categories.Shopping.base+categories.Other.base)+['Activities','Shopping','Other'].map(c=>row(c)).join('')+'</section>'+
 '<section class="budget-section budget-options"><div class="budget-section-heading"><h2>Optional extras</h2><strong>+ '+money(forecast.optional)+'</strong></div>'+dayOptions+activityOptions+(!dayOptions&&!activityOptions?'<p class="budget-note">No optional paid activities.</p>':'')+(forecast.optional?'<p class="budget-note">Total with all optional extras: <strong>'+money(forecast.base+forecast.optional)+'</strong></p>':'')+'</section></div>'+
 '<p class="budget-note budget-exclusions">Flights, car rental and hotel room excluded. Hotel parking included. Fuel, tolls and meals are estimates; shopping or extra meals come out of the money left over.'+(forecast.unknown?' '+forecast.unknown+' prices not set.':'')+'</p>'+
 '<details class="budget-section budget-actual"'+(budgetTrackerOpen?' open':'')+'><summary><div><h2>Spending tracker</h2><small>Actually spent: '+money(actual)+'</small></div><span class="budget-expand" aria-hidden="true">⌄</span></summary><div class="budget-actual-body"><div class="budget-actual-top"><div><small>Actual budget remaining</small><strong>'+money(total-actual)+'</strong></div><button class="primary" data-action="add-expense">+ Expense</button></div><div class="card-heading"><h3>Expenses</h3><select id="expense-filter" aria-label="Filter expenses">'+options(['All',...EXPENSE_CATS],expenseFilter)+'</select></div>'+(exRows||'<p class="budget-note">No expenses logged yet.</p>')+(spentFor('Accommodation (excluded)')?'<p class="budget-note">Hotel expenses excluded: '+money(spentFor('Accommodation (excluded)'))+'</p>':'')+'</div></details></div>';
}
function renderChecklist(){
 const done=state.checks.filter(c=>c.done).length,total=state.checks.length;
 const groups=[...new Set(state.checks.map(c=>c.group))];
 return header('Before you go','Keep travel documents, packing and last-minute reminders in one place.','<button class="primary" data-action="add-check">+ Item</button>')+
 '<section class="panel panel-pad" style="margin-bottom:20px"><div class="card-heading"><h3>'+done+' of '+total+' ready</h3><strong>'+Math.round(total?done/total*100:0)+'%</strong></div>'+progress(done,total)+'</section><div class="checklist-grid">'+groups.map(g=>'<section class="panel panel-pad"><div class="card-heading"><h3>'+esc(g)+'</h3><small>'+state.checks.filter(c=>c.group===g&&c.done).length+'/'+state.checks.filter(c=>c.group===g).length+'</small></div>'+state.checks.filter(c=>c.group===g).map(c=>'<div class="check-item '+(c.done?'done':'')+'"><button class="tick '+(c.done?'checked':'')+'" data-action="toggle-check" data-id="'+esc(c.id)+'" aria-label="'+(c.done?'Uncheck ':'Check ')+esc(c.text)+'" aria-pressed="'+c.done+'">'+(c.done?'✓':'')+'</button><span>'+esc(c.text)+'</span><button class="mini-button" data-action="edit-check" data-id="'+esc(c.id)+'" aria-label="Edit item">✎</button></div>').join('')+'</section>').join('')+(groups.length?'':'<div class="empty">No checklist items yet.</div>')+'</div>';
}
function renderSettings(){
 return header('Trip settings','Your itinerary stays in your browser. Export a copy whenever you want to share your changes.')+
 '<div class="settings-grid"><section class="panel"><h3>Data & backup</h3><p>There is no sign-in, database or automatic synchronisation. Export your trip to a JSON file and import it on another device. Import replaces all current data, so export a backup first.</p><div class="button-row"><button class="primary" data-action="export">↓ Export JSON</button><button class="secondary" data-action="import">↑ Import JSON</button></div></section>'+
 '<section class="panel"><h3>Offline use</h3><p>Once this site has loaded online and its offline cache is ready, the itinerary, budget, places and checklist can open offline. Online maps and external directions or websites need a connection. Add to your home screen using your browser menu if supported.</p><div class="button-row"><button class="secondary" data-action="offline-status">Check offline status</button></div></section>'+
 '<section class="panel"><h3>Trip details</h3><p>23–30 January 2027 · Clonmel base · two travellers · rental car. Dates are fixed to this trip. Tentative times are editable; confirm winter hours and bookings before visiting.</p><p style="margin-top:12px">The initial itinerary is hosted publicly on GitHub Pages. Personal notes and expenses entered in the app stay on this device; do not enter sensitive identifiers in the public source files.</p></section>'+
 '<section class="panel"><h3>Reset local changes</h3><p>Restore the original itinerary and remove your local edits, expenses and checklist progress. This cannot be undone without an exported backup.</p><div class="button-row"><button class="danger" data-action="reset">Reset to defaults</button></div></section>'+
 '<section class="panel"><h3>Photo credits & map data</h3><ul><li>'+link('https://commons.wikimedia.org/wiki/File:Copper_Coast_UNESCO_Global_Geopark_14.jpg','Copper Coast — Pocyun photograph')+' · '+link('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')+'</li><li>'+link("https://commons.wikimedia.org/wiki/File:Ha%27_Penny_Bridge_over_the_river_Lilley.jpg",'Dublin — Curtiscmb')+' · '+link('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')+'</li><li>'+link('https://commons.wikimedia.org/wiki/File:Kilkenny_Castle_from_river.jpg','Kilkenny — Stevage')+' · '+link('https://creativecommons.org/licenses/by-sa/2.5/','CC BY-SA 2.5')+'</li>'+GUIDE_PHOTO_CREDITS.map(c=>'<li>'+link(c[3],c[0]+' — '+c[1])+' · '+link(c[4],c[2])+'</li>').join('')+'</ul><p>Images resized and converted to WebP; displayed with CSS crops. Maps: '+link('https://www.openstreetmap.org/copyright','OpenStreetMap contributors')+'; map interface: '+link('https://leafletjs.com/','Leaflet')+' (BSD 2-Clause); offline outline: '+link('https://www.naturalearthdata.com/','Natural Earth')+' (public domain). Route calculation: '+link('https://routing.openstreetmap.de/','FOSSGIS / OSRM')+'. Address search: '+link('https://nominatim.openstreetmap.org/','Nominatim')+'. Route searches are sent to those providers when requested.</p></section></div>';
}
function switchTab(name,scroll=true){if(!validTabs.includes(name))return;tab=name;if(location.hash!=='#'+name)history.replaceState(null,'','#'+name);render();if(scroll)window.scrollTo({top:0,behavior:'instant'})}
function field(name,label,value='',type='text',extra=''){
 const ident='f-'+name;
 return '<div class="field"><label for="'+ident+'">'+esc(label)+'</label><input id="'+ident+'" name="'+esc(name)+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></div>';
}
function textarea(name,label,value='',max=3000){return '<div class="field"><label for="f-'+name+'">'+esc(label)+'</label><textarea id="f-'+name+'" name="'+name+'" maxlength="'+max+'">'+esc(value)+'</textarea></div>'}
function selectField(name,label,html){return '<div class="field"><label for="f-'+name+'">'+esc(label)+'</label><select id="f-'+name+'" name="'+name+'">'+html+'</select></div>'}
function selectDayOptions(selected){return state.days.map((d,i)=>'<option value="'+i+'" '+(i===Number(selected)?'selected':'')+'>'+esc(fmtDate(d.date)+' · '+d.title)+'</option>').join('')}
function placeOptions(sel){return '<option value="">No saved place</option>'+state.places.map(p=>'<option value="'+esc(p.id)+'" '+(p.id===sel?'selected':'')+'>'+esc(p.name)+'</option>').join('')}
function openEditor(title,html,handler,remove=null){
 editHandler=handler;editingId='';
 $('#dialog-title').textContent=title;$('#fields').innerHTML=html;$('#dialog-extra').innerHTML='';
 if(remove){const btn=document.createElement('button');btn.type='button';btn.className='danger';btn.textContent='Delete';btn.onclick=()=>{if(confirm('Delete this item?')){remove();dialog.close();change('Deleted')}};$('#dialog-extra').append(btn)}
 if(!dialog.open)dialog.showModal();
}
function editDay(){
 const d=day();openEditor('Edit day',field('title','Day title',d.title,'text','required maxlength="150"')+field('location','Location',d.location,'text','required maxlength="180"')+selectField('status','Plan status',options(['Planned','Flexible','Idea'],d.status))+field('summary','Short description',d.summary,'text','maxlength="500"')+selectField('image','Cover image',options(['','dublin','kilkenny','coast'],d.image).replace('value=""','value=""').replace('></option>','>Solid green</option>'))+textarea('notes','Day notes',d.notes),fd=>{Object.assign(d,{title:fd.title.trim(),location:fd.location.trim(),status:fd.status,summary:fd.summary,image:fd.image,notes:fd.notes});});
}
function editActivity(id,seedPlace=''){
 const from=dayIndex(),d=state.days[from],a=d.activities.find(x=>x.id===id),p=getPlace(seedPlace);
 const init=a||{time:'',title:p?p.name:'',placeId:seedPlace,notes:'',done:false,cost:p?.estimate??null,mode:'walk',optional:false};
 openEditor(a?'Edit activity':'Add activity',selectField('day','Day',selectDayOptions(from))+field('title','Activity',init.title,'text','required maxlength="180"')+field('time','Time (leave blank for anytime)',init.time,'time')+selectField('place','Saved place',placeOptions(init.placeId))+field('cost','Estimated total for two (€)',init.cost??'','number','min="0" max="1000000" step="0.01" placeholder="Unknown"')+selectField('budgetCategory','Budget category',options(BUDGET_CATS,init.budgetCategory||inferCategory(init,state.places)))+field('tollCost','Tolls included in cost (€; fuel trips only)',init.tollCost||0,'number','min="0" max="1000000" step="0.01"')+selectField('mode','Travel to this stop',['walk','drive','none'].map(m=>'<option value="'+m+'" '+(m===init.mode?'selected':'')+'>'+modeLabel(m)+'</option>').join(''))+selectField('optional','Include in base estimate', '<option value="no" '+(!init.optional?'selected':'')+'>Yes — regular plan</option><option value="yes" '+(init.optional?'selected':'')+'>No — optional</option>')+textarea('notes','Notes',init.notes),fd=>{
 const item={id:a?.id||uid(),time:fd.time,title:fd.title.trim(),placeId:fd.place,notes:fd.notes,done:init.done,cost:fd.cost===''?null:Number(fd.cost),mode:fd.mode,optional:fd.optional==='yes',budgetCategory:fd.budgetCategory,tollCost:fd.budgetCategory==='Fuel'?Number(fd.tollCost||0):0};
 if(item.tollCost>(item.cost||0))throw Error('Included tolls cannot exceed the total cost.');
 const target=Number(fd.day);if(a&&target===from){d.activities[d.activities.indexOf(a)]=item}else{if(a)d.activities=d.activities.filter(x=>x.id!==a.id);state.days[target].activities.push(item)}
 state.selectedDay=target;
 if(tab==='saved'){tab='itinerary';history.replaceState(null,'','#itinerary')}
 },a?()=>{d.activities=d.activities.filter(x=>x.id!==a.id)}:null);
}
function editPlace(id){
 const p=getPlace(id),v=p||{name:'',category:'Other',address:'',lat:null,lng:null,notes:'',url:'',estimate:null};
 openEditor(p?'Edit place':'Add a saved place',field('name','Name',v.name,'text','required maxlength="180"')+selectField('category','Category',options(csvCats,v.category))+field('address','Address or location',v.address,'text','maxlength="350"')+'<div class="two-fields">'+field('lat','Latitude (optional)',v.lat??'','number','step="any" min="-90" max="90"')+field('lng','Longitude (optional)',v.lng??'','number','step="any" min="-180" max="180"')+'</div><small>Enter coordinates only if you know them. No coordinates? The directions link still works via the address.</small>'+textarea('notes','Notes',v.notes)+field('url','Website or menu (optional)',v.url,'url','maxlength="2000"')+field('estimate','Estimated cost for two (€)',v.estimate??'','number','step="0.01" min="0" max="1000000"'),fd=>{
 if((fd.lat==='')!==(fd.lng===''))throw Error('Enter both coordinates or leave both blank.');
 if(fd.url&&!safeUrl(fd.url))throw Error('Please use an http or https website.');
 const item={id:p?.id||uid(),name:fd.name.trim(),category:fd.category,address:fd.address,lat:fd.lat===''?null:Number(fd.lat),lng:fd.lng===''?null:Number(fd.lng),notes:fd.notes,url:fd.url,estimate:fd.estimate===''?null:Number(fd.estimate)};
 if(p)state.places[state.places.indexOf(p)]=item;else state.places.push(item);
 },p?()=>{state.places=state.places.filter(x=>x.id!==p.id);state.days.forEach(d=>d.activities.forEach(a=>{if(a.placeId===p.id)a.placeId=''}))}:null);
}
function editExpense(id){
 const e=state.expenses.find(x=>x.id===id),v=e||{name:'',category:'Food',amount:'',date:day().date,payer:'Shared',notes:''};
 openEditor(e?'Edit expense':'Log an expense',field('name','Expense',v.name,'text','required maxlength="180"')+selectField('category','Category',options(EXPENSE_CATS,v.category))+field('amount','Amount (€)',v.amount,'number','required step="0.01" min="0" max="1000000"')+field('date','Date',v.date,'date','required')+selectField('payer','Paid by',options(TRIP.people,v.payer))+textarea('notes','Notes',v.notes,1000),fd=>{
 const item={id:e?.id||uid(),name:fd.name.trim(),category:fd.category,amount:Math.round(Number(fd.amount)*100)/100,date:fd.date,payer:fd.payer,notes:fd.notes};
 if(e)state.expenses[state.expenses.indexOf(e)]=item;else state.expenses.push(item);
 },e?()=>{state.expenses=state.expenses.filter(x=>x.id!==e.id)}:null)
}
function editBudget(){openEditor('Total trip budget',field('amount','Total spending limit for two (€)',state.budgetTotal,'number','required min="0" max="1000000" step="0.01"'),fd=>{state.budgetTotal=Math.round(Number(fd.amount)*100)/100})}
function editCheck(id){
 const c=state.checks.find(x=>x.id===id),v=c||{text:'',group:'Before leaving',done:false};
 openEditor(c?'Edit checklist item':'Add checklist item',field('text','Item',v.text,'text','required maxlength="300"')+field('group','Section',v.group,'text','required maxlength="100"'),fd=>{const item={id:c?.id||uid(),text:fd.text.trim(),group:fd.group.trim(),done:v.done};if(c)state.checks[state.checks.indexOf(c)]=item;else state.checks.push(item)},c?()=>{state.checks=state.checks.filter(x=>x.id!==c.id)}:null);
}
function exportData(){
 const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='IRTRIP-backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);toast('Backup downloaded.');
}
$('#import-file').addEventListener('change',async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{if(file.size>4000000)throw Error('Backup is too large.');const imported=validate(JSON.parse(await file.text()));if(confirm('Replace this device’s current itinerary, budget, places and checklist with this backup?')){state=imported;change('Backup imported.')}}
 catch(err){toast('Import failed: '+err.message)}
});
form.addEventListener('submit',e=>{
 e.preventDefault();if(!editHandler)return;
 const fd=Object.fromEntries(new FormData(form));
 for(const k of ['name','title','text','group','location'])if(k in fd&&!fd[k].trim()){toast('Please complete required fields.');return}
 try{editHandler(fd);dialog.close();change('Saved.')}catch(err){const el=$('#dialog-extra');let msg=el.querySelector('.invalid');if(!msg){msg=document.createElement('p');msg.className='invalid';el.append(msg)}msg.textContent=err.message}
});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
document.addEventListener('click',e=>{
 const nav=e.target.closest('[data-tab]');if(nav){switchTab(nav.dataset.tab);return}
 const b=e.target.closest('[data-action]');if(!b)return;
 const action=b.dataset.action,id=b.dataset.id;
 if(handleRouteAction(action,b))return;
 if(action==='guide-toggle'||action==='guide-jump'){
  const i=Number(b.dataset.index),el=$('#guide-day-'+i);
  if(!el)return;
  if(guideIsMobile())guideMobileDay(i,action==='guide-jump');
  if(action==='guide-jump'||guideMobileOpen===i)requestAnimationFrame(()=>el.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'}));
  return;
 }
 if(action==='guide-include'){const i=Number(b.dataset.index);if([3,5,6].includes(i)){state.dayChoices[i]=!state.dayChoices[i];change(state.dayChoices[i]?'Outing included in estimate.':'Outing moved to optional.')}return}
 if(b.dataset.day!==undefined&&['edit-day','edit-act','add-act'].includes(action)){state.selectedDay=Math.max(0,Math.min(7,Number(b.dataset.day)||0))}
 if(action==='day'){state.selectedDay=+b.dataset.index;change();return}
 if(action==='edit-day')return editDay();
 if(action==='add-act')return editActivity();
 if(action==='edit-act')return editActivity(id);
 if(action==='toggle-act'){const a=day().activities.find(x=>x.id===id);if(a){a.done=!a.done;change()}return}
 if(action==='move-act'){const a=day().activities,i=a.findIndex(x=>x.id===id),j=i+Number(b.dataset.direction);if(i>=0&&j>=0&&j<a.length){[a[i],a[j]]=[a[j],a[i]];change()}return}
 if(action==='day-map'){mapFilter=String(dayIndex());switchTab('map');return}
 if(action==='fit-map')return fitMap();
 if(action==='focus-map'){const m=markers[id],p=getPlace(id);if(m){currentMap.setView(m.getLatLng(),15);m.openPopup();$('#map').scrollIntoView({block:'nearest',behavior:'smooth'})}else if(p){window.open(mapUrl(p),'_blank','noopener,noreferrer')}return}
 if(action==='add-place')return editPlace();
 if(action==='edit-place')return editPlace(id);
 if(action==='plan-place')return editActivity(null,id);
 if(action==='add-expense'){budgetTrackerOpen=true;return editExpense();}
 if(action==='edit-expense'){budgetTrackerOpen=true;return editExpense(id);}
 if(action==='edit-budget')return editBudget(b.dataset.cat);
 if(action==='budget-toggle-option'){const a=state.days[Number(b.dataset.day)]?.activities.find(x=>x.id===id);if(a){a.optional=!a.optional;change(a.optional?'Moved to optional.':'Included in budget.')}return}
 if(action==='add-check')return editCheck();
 if(action==='edit-check')return editCheck(id);
 if(action==='toggle-check'){const c=state.checks.find(x=>x.id===id);if(c){c.done=!c.done;change()}return}
 if(action==='close'){dialog.close();return}
 if(action==='export')return exportData();
 if(action==='import')return $('#import-file').click();
 if(action==='reset'){if(confirm('Restore the original trip? This removes every change made on this device.')){state=normalizeBudget(blankState());change('Original trip restored.')}return}
 if(action==='offline-status'){toast(navigator.serviceWorker?.controller?'Offline cache is active.':'Offline caching is not active yet. Open this site via HTTPS and reload once.');return}
});
document.addEventListener('input',e=>{
 if(e.target.id==='day-notes'){day().notes=e.target.value;const saved=persist(true);$('#notes-status').textContent=saved?'Saved':'Not saved'}
 if(e.target.id==='place-search'){placeQuery=e.target.value;$('#places-list').innerHTML=placeCards();$('#place-count').textContent=applyPlaceFilter().length+' places'}
});
document.addEventListener('change',e=>{
 if(e.target.id==='route-day'){const p=GUIDE_PRESETS.find(p=>!p.archived&&p.day===Number(e.target.value));if(p)routeOpen(p.key);return}
 if(e.target.id==='route-section'){routeOpen(e.target.value);return}
 if(e.target.id==='route-start'){if(e.target.value)routeEdit(p=>p.start=e.target.value);return}
 if(e.target.dataset.routeDwell!==undefined){routeSetDwell(Number(e.target.dataset.routeDwell),e.target.value);return}
 if(e.target.id==='place-filter'){placeFilter=e.target.value;$('#places-list').innerHTML=placeCards();$('#place-count').textContent=applyPlaceFilter().length+' places'}
 if(e.target.id==='map-filter'){mapFilter=e.target.value;render()}
 if(e.target.id==='expense-filter'){budgetTrackerOpen=true;expenseFilter=e.target.value;render()}
});
document.addEventListener('keydown',e=>{if(e.target.id==='route-search'&&e.key==='Enter'){e.preventDefault();routeSearch()}});
document.addEventListener('dragstart',e=>{const row=e.target.closest('.route-stop[draggable]');if(!row||e.target.closest('input,button')){if(row)e.preventDefault();return}routeDrag=Number(row.dataset.routeIndex);e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(routeDrag));row.classList.add('route-dragging')});
document.addEventListener('dragover',e=>{if(routeDrag!==null&&e.target.closest('.route-stop-wrap'))e.preventDefault()});
document.addEventListener('drop',e=>{const row=e.target.closest('.route-stop-wrap');if(!row||routeDrag===null)return;e.preventDefault();const from=routeDrag;routeDrag=null;routeMove(from,Number(row.dataset.routeIndex))});
document.addEventListener('dragend',()=>{routeDrag=null;document.querySelectorAll('.route-dragging').forEach(x=>x.classList.remove('route-dragging'))});
window.addEventListener('hashchange',()=>switchTab(location.hash.slice(1)||'itinerary'));
window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue&&!dialog.open){try{state=validate(JSON.parse(e.newValue));render()}catch{}}});
switchTab(validTabs.includes(location.hash.slice(1))?location.hash.slice(1):'itinerary',false);
if(startupNotice)toast(startupNotice);
if('serviceWorker' in navigator&&location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>reg.update().catch(()=>{})).catch(()=>{}));
