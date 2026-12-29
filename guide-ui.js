'use strict';
let guideMobileOpen=null;
const guideMobileQuery=window.matchMedia('(max-width: 760px)');
function guideIsMobile(){return guideMobileQuery.matches}
function guideMobileDay(i,forceOpen=false){
 if(!guideIsMobile())return;
 guideMobileOpen=forceOpen||guideMobileOpen!==i?i:null;
 $$('.guide-day').forEach((el,j)=>{
   const open=guideMobileOpen===j;
   el.classList.toggle('mobile-open',open);
   el.querySelector('.guide-mobile-day-trigger')?.setAttribute('aria-expanded',String(open));
 });
 $$('.guide-date-nav button').forEach((el,j)=>{
   el.classList.toggle('mobile-active',guideMobileOpen===j);
   el.setAttribute('aria-pressed',String(guideMobileOpen===j));
 });
 if(guideMobileOpen===1)requestAnimationFrame(()=>{if(tab==='itinerary'){if(!currentMap)initGuidePreview();else currentMap.invalidateSize({pan:false})}});
}
guideMobileQuery.addEventListener('change',()=>{if(typeof tab!=='undefined'&&tab==='itinerary'){requestAnimationFrame(()=>{if(!currentMap)initGuidePreview();else if(!guideIsMobile()||guideMobileOpen===1)currentMap.invalidateSize({pan:false})})}});

function guideDate(i){return fmtDate(state.days[i].date)}
function tripForecast(){return plannedTotals(state.days.flatMap((d,i)=>d.activities.map(a=>({...a,optional:a.optional||!state.dayChoices[i]}))))}
function guideTime(a,i){return a.time|| (i===0?'Evening':i===7?'Flight time':'Flexible')}
function guideCost(a){if(a.id==='hotel-night'&&a.cost===0)return 'Separate';if(a.cost===null)return 'Not priced';if(a.cost===0)return ['Shopping','Art & culture','History','Nature'].includes(getPlace(a.placeId)?.category)?'Free':'€0';return money(a.cost)}
function primaryPreset(dayIndex){return GUIDE_PRESETS.find(p=>!p.archived&&p.day===dayIndex)?.key}
function guideActivity(a,i,j){
 const p=getPlace(a.placeId),acts=state.days[i].activities;
 const previous=acts[j-1];const travel= a.mode==='walk'?'Walk':a.mode==='drive'?'Drive':'';
 return '<article class="guide-stop '+(a.done?'guide-done':'')+'"><div class="guide-stop-time">'+esc(guideTime(a,i))+'</div><div class="guide-stop-body"><div class="guide-stop-title"><h3>'+esc(a.title)+'</h3><span class="guide-price '+(a.cost===null?'unpriced':'')+'">'+esc(guideCost(a))+'</span></div>'+
 (travel?'<small class="guide-transport">'+(travel==='Walk'?'↗ Walk':'↗ Drive')+(previous&&previous.placeId&&p&&previous.placeId!==p.id?' from previous stop':'')+'</small>':'')+(a.optional?'<small class="guide-optional">Optional extra</small>':'')+
 (a.notes?'<p>'+esc(a.notes)+'</p>':'')+'<div class="guide-stop-links">'+(p?link(activityUrl(a,p,acts,j),travel&&a.id!=='park0'?travel+' directions ↗':'Location ↗')+link(p.url,p.id==='kimchi'?'Menu ↗':'Official info ↗'):'')+
 '<button class="guide-edit" data-action="edit-act" data-day="'+i+'" data-id="'+esc(a.id)+'" aria-label="Edit '+esc(a.title)+'">Edit</button></div></div></article>';
}
// Event ideas sit outside scheduled stops, route calculations and cost estimates.
const JANUARY_EVENTS={
 1:[
  ['Clew Bay Pipe Band','Temple Bar, Dublin, Ireland','11:30 or 13:30 · Free','TradFest street parade. Catch a few tunes at 13:30 after the comic shops if you can push lunch a little later.','https://tradfest.com/artist-lineup/clew-bay-band/'],
  ['Turner’s watercolours','National Gallery of Ireland, Merrion Square West, Dublin, Ireland','11:00–17:30 · Free','Look for the Print Gallery during your visit. All 31 watercolours are on display for January, alongside etchings.','https://www.nationalgallery.ie/art-and-artists/exhibitions/upcoming-exhibitions/vaughan-bequest-turners-watercolours'],
  ['Echoes – Stories of Rebellion, Songs of Freedom','Swords Castle, Swords, Ireland','17:00–18:00 · From €39.98 for two','Irish history, storytelling and music in a castle. This would mean going back to Swords and leaving for Clonmel later.','https://tradfest.com/artist-lineup/echoes-fingal/']
 ],
 3:[
  ['Julián – Cartoon Saloon','Butler Gallery, Evans’ Home, Kilkenny, Ireland','10:00–17:00 · Free','See how hand drawing shapes an animated film. Try this during your 14:00 art and design slot. Last admission at 16:30.','https://www.butlergallery.ie/whats-on/juli%C3%A1n-the-exhibition']
 ],
 4:[
  ['Eileen Mulrooney’s solo show','South Tipperary Arts Centre, 1 Nelson Street, Clonmel, Ireland','10:00–13:00 and 14:00–17:00 · Free','Local landscapes and portraits inspired by photographs. A short break in town if you feel like going out on your family day.','https://www.southtippartscentre.ie/events/eileen-mulrooney']
 ],
 5:[
  ['Sway & Cobh Rocks','Sirius Arts Centre, Cobh, Ireland','11:00–17:00 · Free','Two films exploring the local landscape and harbour. Try a quick visit after the Deck of Cards, before returning to the car.','https://www.siriusartscentre.ie/exhibitions/jennifer-lewandowska-sway-and-cobh-rocks'],
  ['The Lee Sessions','Sin É, Coburg Street, Cork, Ireland','18:30 · Free','Traditional Irish music. Staying for this would mean a later drive home and possibly extra parking.','https://www.peoplesrepublicofcork.com/eventguide/the-lee-sessions-trad-trail-11227006'],
  ['Stand-up comedy showcase','The Roundy, Castle Street, Cork, Ireland','20:30 · €20 for two','An evening of stand-up with established and new comedians. Allow for a late return and check the car park closing time.','https://www.peoplesrepublicofcork.com/eventguide/stand-up-comedy-club-thursday-showcase-11227909']
 ],
 6:[
  ['Crossed Wires Festival','Luca Records & Decks, Michael Street, Waterford, Ireland','20:00–22:30 · €23–27 for two','Americhord and Ikeaboy play live electronica and techno in a record shop. This adds a trip to Waterford before departure day.','https://crossedwires.ie/events/americhord-ikeaboy/']
 ]
};
function dayEvents(i){
 const shows=JANUARY_EVENTS[i];
 if(!shows)return '';
 return '<details class="day-events"><summary>What’s on · '+shows.length+(shows.length===1?' event':' events')+'</summary><p>Optional ideas outside your route and budget.</p>'+shows.map(([title,venue,time,description,url])=>
  '<article><h4>'+esc(title)+'</h4><strong>'+esc(time)+'</strong><p>'+esc(venue.replace(/, Ireland$/,''))+'</p><p>'+esc(description)+'</p><div>'+link(url,'Event info ↗')+link('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(venue),'Map ↗')+'</div></article>'
 ).join('')+'</details>';
}

function guideDay(d,i){
 const info=GUIDE_DAY_INFO[i],photo=GUIDE_PHOTOS[i],out=plannedTotals(d.activities),optional=[3,5,6].includes(i),chosen=state.dayChoices[i],total=out.base+out.optional,routeKey=primaryPreset(i);
 const badges=optional?'<span class="guide-tag">'+(chosen?'Included in budget':'Optional outing')+'</span>':'<span class="guide-tag confirmed">'+([2,4].includes(i)?'Family day':'Main plan')+'</span>';
 const totalLabel=optional&&!chosen?'Est. if you go':'Est. for two';
 const mobileOpen=guideMobileOpen===i,home=[2,4].includes(i),mobileStatus=home?'Family day':optional&&!chosen?'Optional outing':i===7?'Departure':i===0?'Arrival':'Planned';
 const mobileSummary='<button type="button" class="guide-mobile-day-trigger" data-action="guide-toggle" data-index="'+i+'" aria-expanded="'+mobileOpen+'" aria-controls="guide-day-details-'+i+'"><img loading="lazy" src="assets/'+esc(photo)+'.webp" alt=""><span class="guide-mobile-day-copy"><small>'+esc(guideDate(i))+'</small><strong>'+esc(d.title)+'</strong><span class="guide-mobile-status '+(optional&&!chosen?'is-optional':'')+'">'+esc(mobileStatus)+'</span></span><span class="guide-mobile-day-value"><strong>'+money(out.base)+'</strong>'+(out.optional?'<small>+ '+money(out.optional)+'</small>':'')+(out.unknown?'<small>'+out.unknown+' unpriced</small>':'')+'</span><span class="guide-mobile-chevron" aria-hidden="true"></span></button>';

 return '<section class="guide-day '+(mobileOpen?'mobile-open':'')+'" id="guide-day-'+i+'" aria-labelledby="guide-title-'+i+'">'+mobileSummary+'<div class="guide-day-details" id="guide-day-details-'+i+'"><div class="guide-day-head"><div class="guide-day-photo"><img loading="lazy" src="assets/'+esc(photo)+'.webp" alt="'+esc(d.location+' scenery')+'"></div><div class="guide-day-intro"><div class="guide-meta-line"><span>'+esc(guideDate(i))+'</span>'+badges+'</div><h2 id="guide-title-'+i+'">'+esc(d.title)+'</h2><p>'+esc(d.summary)+'</p><div class="guide-day-facts"><span>◷ '+esc(info.duration)+'</span><span>↗ '+esc(info.route)+'</span></div><div class="guide-day-actions">'+(routeKey?'<button class="primary guide-route-button" data-action="open-route" data-route="'+esc(routeKey)+'">Plan route on map ↗</button>':'')+(optional?'<button class="secondary" data-action="guide-include" data-index="'+i+'" aria-pressed="'+chosen+'">'+(chosen?'✓ Included — remove':'＋ Include outing')+'</button>':'')+'<button class="guide-edit" data-action="edit-day" data-day="'+i+'">Edit day</button></div></div><div class="guide-day-cost"><small>'+totalLabel+'</small><strong>'+money(out.base)+'</strong>'+(out.optional?'<span>+ '+money(out.optional)+' optional extras</span>':'')+(out.unknown?'<span>'+out.unknown+' price not set</span>':'')+(optional&&!chosen?'<span>'+money(total)+' with all extras</span>':'')+'</div></div><div class="guide-day-inner">'+
 '<div class="guide-day-sidebar">'+(i===1?'<div class="guide-preview-shell"><div id="sunday-preview" aria-label="Dublin walking route map"></div><div class="guide-preview-meta"><strong id="preview-route-summary">7.6 km walking loop</strong><small>Park at Jervis and return to it.</small><button class="secondary" data-action="open-route" data-route="sun-walk">Edit route & stops ↗</button><button class="secondary" data-action="open-route" data-route="sun-hotel">Hotel → Jervis driving map ↗</button></div></div>':'')+
 '<div class="guide-local-tip"><strong>'+esc(info.label)+'</strong><p>'+esc(info.tip)+'</p>'+(d.notes?'<details><summary>Planning notes</summary><p>'+esc(d.notes)+'</p></details>':'')+'</div></div>'+
 '<div class="guide-timeline">'+dayEvents(i)+'<div class="guide-timeline-title"><h3>Itinerary</h3><button class="guide-edit" data-action="add-act" data-day="'+i+'">＋ Add stop / activity</button></div>'+d.activities.map((a,j)=>guideActivity(a,i,j)).join('')+(d.activities.length?'':'<p class="empty">Keep this day free, or add an activity.</p>')+'</div></div></div></section>';
}
function renderTravelGuide(){
 const f=tripForecast(),budget=state.budgetTotal,left=budget-f.base,spentPct=budget>0?Math.max(0,Math.min(100,f.base/budget*100)):0;
 const cats=categorizedForecast(),categoryStrip='<div class="guide-budget-cats">'+['Fuel','Parking','Tolls','Food','Activities','Shopping','Other'].filter(c=>cats[c].base||cats[c].optional).map(c=>'<div><small>'+c+'</small><strong>'+money(cats[c].base)+'</strong></div>').join('')+'</div>';
 const mobileBudget='<section class="guide-mobile-budget" aria-label="Trip budget"><div class="guide-mobile-budget-top"><div><small>Remaining estimate</small><strong class="'+(left<0?'over-budget':'')+'">'+money(left)+'</strong></div><div class="guide-mobile-budget-planned"><small>Planned / budget</small><b>'+money(f.base)+' / '+money(budget)+'</b></div></div><div class="guide-mobile-budget-bar" role="progressbar" aria-label="Planned proportion of trip budget" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(spentPct)+'"><span style="width:'+spentPct+'%"></span></div><div class="guide-mobile-budget-meta"><span>'+money(f.optional)+' optional extras</span><button data-tab="budget">Budget details ↗</button></div><small class="guide-mobile-budget-exclusions">Flights, rental & hotel room excluded'+(f.unknown?' · '+f.unknown+' unpriced':'')+'</small>'+categoryStrip+'</section>';
 return '<div class="guide-hero"><div class="guide-hero-content"><span class="guide-hero-kicker">23–30 January 2027 · 2 travellers</span><h1>Your Ireland <br>road trip.</h1><p>Dublin on Sunday, family time in Clonmel and flexible day trips through the south of Ireland.</p><div class="guide-hero-actions"><button class="guide-hero-cta" data-action="open-route" data-route="sun-walk">Open Sunday route ↗</button><button class="guide-hero-link" data-action="guide-jump" data-index="1">Go to Sunday’s itinerary ↓</button></div></div><div class="guide-hero-image"></div></div>'+mobileBudget+
 '<div class="guide-summary"><div><small>Trip budget</small><strong>'+money(budget)+'</strong><span>Flights, rental & hotel room excluded</span></div><div><small>Selected itinerary</small><strong>'+money(f.base)+'</strong><span>'+f.unknown+' unpriced item'+(f.unknown===1?'':'s')+' · hotel room excluded</span></div><div><small>Remaining estimate</small><strong>'+money(left)+'</strong><span>Before optional extras</span></div><div><small>All optional outings & extras</small><strong>'+money(f.optional)+'</strong><span>Choose your days below</span></div></div><div class="guide-desktop-budget-cats">'+categoryStrip+'</div>'+
 '<nav class="guide-date-nav" aria-label="Jump to day">'+state.days.map((d,i)=>'<button class="'+(guideMobileOpen===i?'mobile-active':'')+'" data-action="guide-jump" data-index="'+i+'" aria-label="'+esc(guideDate(i)+' · '+d.title)+'" aria-pressed="'+(guideMobileOpen===i)+'"><span>'+shortDay(d.date)+'</span><strong>'+dayNum(d.date)+'</strong><small>'+esc(d.location.split(' / ')[0])+'</small></button>').join('')+'</nav><div class="guide-section-title"><div><h2>Day by day</h2><p>All eight days, with walking routes and estimated costs for both of you.</p></div><button class="secondary" data-tab="budget">Budget tracker ↗</button></div><div class="guide-days">'+state.days.map(guideDay).join('')+'</div>';
}
function initGuidePreview(){
 const el=$('#sunday-preview');if(!el||!globalThis.L||(guideIsMobile()&&guideMobileOpen!==1))return;
 const plan=readRoute('sun-walk'),res=resultForRoute(plan);
 const map=createRouteMap(el,plan,res,false);
 currentMap=map;
 const label=$('#preview-route-summary');if(label&&res)label.textContent=routeKm(res.distance)+' · '+routeDuration(res.duration)+' on foot';
 else if(label)label.textContent='Route edited — calculate in planner';
}
