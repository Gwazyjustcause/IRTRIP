'use strict';
let routeKey='sun-walk',routeBusy=false,routeSearchBusy=false,routeSearchQuery='',routeSearchResults=[],routeSearchError='',routeError='',routePinMode=false,routeDrag=null,lastRouteRequest=0,lastGeoRequest=0;
const routeCacheKey='irtrip.route.cache.v1';
let routeCache={};try{routeCache=JSON.parse(localStorage.getItem(routeCacheKey)||'{}')||{}}catch{}
const presetFor=k=>GUIDE_PRESETS.find(p=>p.key===k);
function routeDefault(key){
 const p=presetFor(key)||presetFor('sun-walk');
 let stops=p.stops.map(([placeId,dwell])=>({placeId,dwell})).filter(s=>getPlace(s.placeId));
 if(p.key==='sun-walk'){
   const acts=state.days[1].activities,start=acts.findIndex(a=>a.id==='park0'),end=acts.findIndex(a=>a.id==='return0');
   if(start>=0&&end>start)stops=acts.slice(start,end+1).filter(a=>getPlace(a.placeId)).map((a,i)=>({placeId:a.placeId,dwell:p.stops.find((s,j)=>s[0]===a.placeId&&(j===0||j!==p.stops.length-1))?.[1]??20})).map((s,i,array)=>({...s,dwell:i===array.length-1?0:s.dwell}));
 }
 return {mode:p.mode,start:p.start,stops};
}
function readRoute(key=routeKey){const p=state.routePlans?.[key];return p?{mode:p.mode,start:p.start,stops:p.stops.filter(s=>getPlace(s.placeId)).map(s=>({...s}))}:routeDefault(key)}
function routeSave(plan,key=routeKey){state.routePlans??={};state.routePlans[key]=plan;persist(true)}
function routeLocations(plan){return plan.stops.map(s=>getPlace(s.placeId))}
function routeCoordinates(plan){return routeLocations(plan).map(p=>p&&Number.isFinite(p.lat)&&Number.isFinite(p.lng)?[Number(p.lng.toFixed(6)),Number(p.lat.toFixed(6))]:null)}
function routeSignature(plan){return JSON.stringify([plan.mode,routeCoordinates(plan)])}
function precomputedSignature(key='sun-walk'){const p=presetFor(key);return JSON.stringify([p.mode,p.stops.map(([id])=>{const place=TRIP.places.find(x=>x[0]===id);return [Number(place[5].toFixed(6)),Number(place[4].toFixed(6))]})])}
function resultForRoute(plan){const sig=routeSignature(plan);const r=routeCache[sig];if(r&&Array.isArray(r.coordinates)&&Array.isArray(r.legs))return r;if(sig===precomputedSignature())return GUIDE_PRECOMPUTED;for(const [key,result] of Object.entries(GUIDE_PRECOMPUTED_DRIVES))if(sig===precomputedSignature(key))return result;return null}
function routeCacheSave(sig,result){routeCache[sig]=result;const keys=Object.keys(routeCache);while(keys.length>12)delete routeCache[keys.shift()];try{localStorage.setItem(routeCacheKey,JSON.stringify(routeCache))}catch{}}
function routeKm(m){return (m/1000).toFixed(1)+' km'}
function routeDuration(s){let mins=Math.round(s/60),h=Math.floor(mins/60),m=mins%60;return h?h+' h '+m+' min':m+' min'}
function routeClock(m){if(!Number.isFinite(m))return '—';const mins=Math.round(m),h=Math.floor(mins/60)%24;return String(h).padStart(2,'0')+':'+String(mins%60).padStart(2,'0')+(mins>=1440?' (+1 day)':'')}
function routeTimings(plan,result){let min=Number(plan.start.slice(0,2))*60+Number(plan.start.slice(3,5));const vals=[];for(let i=0;i<plan.stops.length;i++){if(i>0){if(!result||!result.legs[i-1]){vals.push(null);continue}min+=result.legs[i-1].duration/60;}vals.push(min);min+=plan.stops[i].dwell}return vals}
function routeTitle(key){return presetFor(key)?.title||'Route'}
function routeOpen(key='sun-walk'){if(!presetFor(key))key='sun-walk';routeKey=key;routeError='';routeSearchQuery='';routeSearchResults=[];routeSearchError='';routePinMode=false;switchTab('route')}
function routeRefresh(){if(tab==='route'){const scroll=window.scrollY;render();window.scrollTo(0,scroll)}}
function routeEdit(cb){let p=readRoute();cb(p);routeError='';routeSave(p);routeRefresh()}
function routeAdd(placeId){
 if(!getPlace(placeId))return;const p=readRoute();if(p.stops.length>=25){toast('Maximum 25 stops per route.');return}
 const loop=p.stops.length>1&&p.stops[0].placeId===p.stops.at(-1).placeId;
 p.stops.splice(loop?p.stops.length-1:p.stops.length,0,{placeId,dwell:20});
 routeSave(p);routeError='';routeSearchResults=[];routeRefresh();
}
function routeMove(from,to){const p=readRoute();if(from<0||to<0||from>=p.stops.length||to>=p.stops.length||from===to)return;const [v]=p.stops.splice(from,1);p.stops.splice(to,0,v);routeSave(p);routeError='';routeRefresh()}
function routeSetDwell(i,v){const p=readRoute();if(!p.stops[i]||v==='')return;p.stops[i].dwell=Math.min(600,Math.max(0,Math.round(Number(v)||0)));routeSave(p);routeRefresh()}
function routeResultSummary(p,r){const dwell=p.stops.reduce((s,x)=>s+x.dwell,0);if(!r)return '<div class="route-stat"><small>Route distance</small><strong>Not calculated</strong></div><div class="route-stat"><small>Time at stops</small><strong>'+routeDuration(dwell*60)+'</strong></div><div class="route-stat"><small>Arrive</small><strong>—</strong></div>';const end=routeTimings(p,r).at(-1)+p.stops.at(-1).dwell;return '<div class="route-stat"><small>Distance</small><strong>'+routeKm(r.distance)+'</strong></div><div class="route-stat"><small>'+(p.mode==='walk'?'Walking':'Driving')+'</small><strong>'+routeDuration(r.duration)+'</strong></div><div class="route-stat"><small>Finish including stops</small><strong>'+routeClock(end)+'</strong></div>'}
function renderRoutePlanner(){
 const p=readRoute(),result=resultForRoute(p),times=routeTimings(p,result),preset=presetFor(routeKey),locs=routeLocations(p),loop=p.stops.length>1&&p.stops[0].placeId===p.stops.at(-1).placeId;
 const dayOptions=state.days.map((d,i)=>GUIDE_PRESETS.some(x=>!x.archived&&x.day===i)?'<option value="'+i+'" '+(i===preset.day?'selected':'')+'>'+esc(guideDate(i)+' · '+d.title)+'</option>':'').join('');
 const sectionOptions=GUIDE_PRESETS.filter(x=>!x.archived&&x.day===preset.day).map(x=>'<option value="'+esc(x.key)+'" '+(x.key===routeKey?'selected':'')+'>'+esc(x.title)+'</option>').join('');
 const rows=p.stops.map((s,i)=>{const place=locs[i],prev=result?.legs[i-1];return '<div class="route-stop-wrap" data-route-index="'+i+'">'+(i>0?'<div class="route-leg">'+(prev?'↳ '+routeKm(prev.distance)+' · '+routeDuration(prev.duration):'↳ '+(p.mode==='walk'?'Walking':'Driving')+' leg — calculate route')+'</div>':'')+'<article class="route-stop" draggable="true" data-route-index="'+i+'"><button class="route-pin-number" data-action="route-focus" data-index="'+i+'" aria-label="Show stop '+(i+1)+'">'+(i+1)+'</button><div class="route-stop-content"><div class="route-stop-heading"><strong>'+esc(place?.name||'Missing place')+'</strong><span class="route-arrival">'+(times[i]==null?'—':routeClock(times[i]))+'</span></div><small>'+esc(place?.address||'No address')+'</small><div class="route-dwell"><label for="dwell-'+i+'">Time here</label><input id="dwell-'+i+'" aria-label="Minutes at '+esc(place?.name||'stop')+'" type="number" min="0" max="600" step="5" value="'+s.dwell+'" data-route-dwell="'+i+'"><span>min</span></div></div><div class="route-reorder"><button class="mini-button" data-action="route-up" data-index="'+i+'" '+(i===0?'disabled':'')+' aria-label="Move stop up">↑</button><button class="mini-button" data-action="route-down" data-index="'+i+'" '+(i===p.stops.length-1?'disabled':'')+' aria-label="Move stop down">↓</button><button class="mini-button route-remove" data-action="route-remove" data-index="'+i+'" aria-label="Remove stop">×</button></div></article></div>'}).join('');
 const search=routeSearchResults.map((item,i)=>'<button class="route-search-result" data-action="route-search-add" data-index="'+i+'"><strong>'+esc(item.name)+'</strong><small>'+esc(item.address)+'</small><span>＋ Add</span></button>').join('');
 const noCoords=locs.filter(x=>!x||x.lat==null||x.lng==null).length;
 return '<div class="route-page-header"><div><h1>Route planner</h1><p>Build your own route, see the actual path and estimate your arrival times.</p></div><button class="secondary" data-tab="itinerary">← Travel guide</button></div><div class="route-selector panel"><div><label for="route-day">Day</label><select id="route-day">'+dayOptions+'</select></div><div><label for="route-section">Journey</label><select id="route-section">'+sectionOptions+'</select></div><div><label for="route-start">Start time</label><input type="time" id="route-start" value="'+esc(p.start)+'"></div><div class="route-mode"><label>Travel mode</label><div><button data-action="route-mode" data-mode="walk" class="'+(p.mode==='walk'?'active':'')+'" aria-pressed="'+(p.mode==='walk')+'">Walk</button><button data-action="route-mode" data-mode="drive" class="'+(p.mode==='drive'?'active':'')+'" aria-pressed="'+(p.mode==='drive')+'">Drive</button></div></div></div>'+
 '<div class="route-stats">'+routeResultSummary(p,result)+'</div><div class="route-workspace"><section class="panel route-edit-panel"><div class="route-list-head"><div><h2>Stops</h2><p>Drag to reorder, or use the arrows.</p></div><span class="route-count">'+p.stops.length+' stops'+(loop?' · loop':'')+'</span></div><div class="route-stop-list" id="route-stop-list">'+(rows||'<div class="empty">Add two or more places to start a route.</div>')+'</div><div class="route-add-area"><h3>Add a stop</h3><div class="route-add-row"><select id="route-add-place" aria-label="Add saved place"><option value="">Choose saved place</option>'+state.places.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>').join('')+'</select><button class="primary" data-action="route-add">Add</button></div><div class="route-add-row"><input id="route-search" type="search" value="'+esc(routeSearchQuery)+'" placeholder="Search a place or address in Ireland" aria-label="Search a place or address"><button class="secondary" data-action="route-search" '+(routeSearchBusy?'disabled':'')+'>'+(routeSearchBusy?'Searching…':'Search')+'</button></div>'+(routeSearchError?'<p class="route-warn">'+esc(routeSearchError)+'</p>':'')+(search?'<div class="route-search-results">'+search+'</div>':'')+'<div class="button-row"><button class="secondary" data-action="route-pin-mode">'+(routePinMode?'Cancel map pin':'＋ Drop a pin on map')+'</button><button class="secondary" data-action="route-loop" '+(p.stops.length<2||loop?'disabled':'')+'>Return to first stop</button><button class="guide-edit" data-action="route-reset">Reset route</button></div></div></section>'+
 '<section class="route-map-panel panel"><div class="route-map-header"><div><strong>'+esc(routeTitle(routeKey))+'</strong><small>'+(result?'Calculated route · OpenStreetMap / OSRM':p.stops.length>1?'Preview only — click calculate':'Add at least two stops')+'</small></div><button class="primary" data-action="route-calculate" '+(routeBusy||p.stops.length<2||noCoords?'disabled':'')+'>'+(routeBusy?'Calculating…':result?'Recalculate':'Calculate route')+'</button></div><div id="route-map" class="route-map" aria-label="Interactive route map"></div><div class="route-map-footer"><button class="secondary" data-action="route-fit">Fit route</button><button class="secondary" data-tab="map">All saved places map</button>'+(routePinMode?'<span class="route-warn">Click anywhere on the map to add a stop.</span>':'')+'</div>'+(noCoords?'<p class="route-warn">'+noCoords+' stop(s) need coordinates. Remove them or add a map pin/search result for the correct location.</p>':'')+(routeError?'<p class="route-warn" role="status">'+esc(routeError)+'</p>':'')+'<div class="route-map-explain">'+(result?'Solid line = routed '+(p.mode==='walk'?'walking':'driving')+' path.':'Dashed line = straight-line preview, not actual directions.')+' Route time excludes traffic and time at stops. '+link('https://www.openstreetmap.org/fixthemap','Fix the map')+' · '+link('https://routing.openstreetmap.de/','Routing by FOSSGIS / OSRM')+' · '+link('https://nominatim.openstreetmap.org/','Search by Nominatim')+'.</div><div class="route-apply"><div><strong>'+(routeKey==='sun-walk'?'Use this route in Sunday’s itinerary':'Your route is saved on this device')+'</strong><small>'+(routeKey==='sun-walk'?'Apply the stop order and estimated arrival times to the walking section. Other days remain unchanged.':'You can open it again from the day’s route planner.')+'</small></div>'+(routeKey==='sun-walk'?'<button class="primary" data-action="route-apply" '+(!result||p.stops.length<2?'disabled':'')+'>Apply to Sunday</button>':'')+'</div></section></div>';
}
let routeMarkers=[],routeBounds=null;
// A small vector street extract gives the Dublin loop geographic context with no tile requests.
let dublinLayers=null;
function decodeDublinMap(){
 if(dublinLayers)return dublinLayers;const out={};
 for(const [key,value] of Object.entries(DUBLIN_MAP[0])){
  const bytes=Uint8Array.from(atob(value),c=>c.charCodeAt(0)),view=new DataView(bytes.buffer),segs=[];
  for(let i=0;i<bytes.length;){const n=view.getInt16(i,true);i+=2;const row=[];for(let j=0;j<n;j++,i+=4)row.push([53.34+view.getInt16(i,true)/100000,-6.29+view.getInt16(i+2,true)/100000]);segs.push(row)}
  out[key]=segs;
 }return dublinLayers=out;
}
function addOfflineBase(map){
 const pane=map.createPane('routeOffline');pane.style.zIndex='190';pane.style.pointerEvents='none';
 const labelPane=map.createPane('routeOfflineLabels');labelPane.style.zIndex='191';labelPane.style.pointerEvents='none';
 const renderer=L.canvas({pane:'routeOffline',padding:.3});
 if(typeof OUTLINE!=='undefined')L.geoJSON(OUTLINE,{renderer,pane:'routeOffline',interactive:false,style:()=>({color:'#a7c0ad',weight:1,fillColor:'#f0f2e7',fillOpacity:1})}).addTo(map);
 if(typeof DUBLIN_MAP==='undefined')return;
 const groups=decodeDublinMap(),opt={renderer,pane:'routeOffline',interactive:false};
 groups.park.forEach(p=>L.polygon(p,{...opt,stroke:false,fillColor:'#cbdcbd',fillOpacity:.9}).addTo(map));
 L.polyline(groups.water,{...opt,color:'#a6cfe2',weight:16,opacity:1,lineCap:'butt'}).addTo(map);
 L.polyline(groups.street,{...opt,color:'#c8cbbd',weight:2,opacity:.9}).addTo(map);
 L.polyline(groups.main,{...opt,color:'#b9bcae',weight:4,opacity:.9}).addTo(map);
 L.polyline(groups.main,{...opt,color:'#f9f8f2',weight:2,opacity:1}).addTo(map);
 const labels=L.layerGroup(DUBLIN_MAP[1].map(([n,p])=>L.marker([53.34+p[0]/100000,-6.29+p[1]/100000],{pane:'routeOfflineLabels',interactive:false,keyboard:false,icon:L.divIcon({className:'offline-street-label',html:esc(n),iconSize:[110,14],iconAnchor:[55,7]})})));
 const visibility=()=>{if(map.getZoom()>=14){if(!map.hasLayer(labels))labels.addTo(map)}else if(map.hasLayer(labels))map.removeLayer(labels)};
 map.on('zoomend',visibility);visibility();
}
function createRouteMap(el,plan,res,editable){
 const map=L.map(el,{scrollWheelZoom:editable,zoomControl:true,zoomAnimation:false,fadeAnimation:false,markerZoomAnimation:false}).setView([53.348,-6.264],13);
 addOfflineBase(map);
 const tile=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'}).addTo(map);
 tile.on('tileerror',()=>{if(editable){const h=document.querySelector('.route-map-explain');if(h&&!h.dataset.warned){h.dataset.warned='1';h.insertAdjacentHTML('afterbegin','<strong>Online street tiles unavailable; bundled Dublin street map and route geometry still shown. </strong>')}}});
 const pts=routeCoordinates(plan),bounds=[],marks=[];
 if(res?.coordinates?.length>1){const line=res.coordinates.map(c=>[c[1],c[0]]);L.polyline(line,{color:'#ffffff',weight:9,opacity:.9,lineJoin:'round'}).addTo(map);L.polyline(line,{color:'#1764bf',weight:5,opacity:.95,lineJoin:'round'}).addTo(map);bounds.push(...line)}
 else if(pts.filter(Boolean).length>1){const line=pts.filter(Boolean).map(c=>[c[1],c[0]]);L.polyline(line,{color:'#718091',weight:3,opacity:.75,dashArray:'6 7'}).addTo(map);bounds.push(...line)}
 plan.stops.forEach((s,i)=>{const p=getPlace(s.placeId),coord=pts[i];if(!coord)return;const duplicate=i===plan.stops.length-1&&plan.stops[0].placeId===s.placeId&&i>0;const sameIndex=duplicate?0:i;const mark=L.marker([coord[1],coord[0]],{icon:L.divIcon({className:'route-map-marker'+((i===0||duplicate)?' route-map-origin':''),html:'<span>'+(duplicate?'↻':i+1)+'</span>',iconSize:[32,32],iconAnchor:[16,16]}),title:p.name,alt:p.name,opacity:duplicate?.9:1});mark.bindPopup('<strong>'+esc(duplicate?'Return to '+p.name:p.name)+'</strong><br>'+esc(p.address));mark.addTo(map);marks[i]=mark;if(duplicate&&marks[0]){marks[0].setIcon(L.divIcon({className:'route-map-marker route-map-origin',html:'<span>1/↻</span>',iconSize:[39,32],iconAnchor:[19,16]}));mark.remove();marks[i]=marks[0]}bounds.push([coord[1],coord[0]])});
 if(bounds.length>1)map.fitBounds(bounds,{padding:[35,35],maxZoom:16,animate:false});else if(bounds.length===1)map.setView(bounds[0],15,{animate:false});
 if(editable){routeMarkers=marks;routeBounds=bounds;map.on('click',e=>{if(!routePinMode)return;const name=prompt('Name this stop');if(!name?.trim())return;const p={id:uid(),name:name.trim().slice(0,180),category:'Other',address:'Dropped map pin, Ireland',lat:e.latlng.lat,lng:e.latlng.lng,notes:'',url:'',estimate:null};state.places.push(p);routePinMode=false;routeAdd(p.id)})}
 return map;
}
function initRoutePlanner(){const el=$('#route-map');if(!el||!globalThis.L)return;const p=readRoute();currentMap=createRouteMap(el,p,resultForRoute(p),true)}
async function routeCalculate(){
 if(routeBusy)return;const plan=readRoute(),sig=routeSignature(plan),coords=routeCoordinates(plan);if(coords.length<2||coords.some(x=>!x))return;
 routeBusy=true;routeError='';routeRefresh();
 const pause=Math.max(0,1100-(Date.now()-lastRouteRequest));if(pause)await new Promise(r=>setTimeout(r,pause));lastRouteRequest=Date.now();
 const profile=plan.mode==='walk'?'foot':'car',url='https://routing.openstreetmap.de/routed-'+profile+'/route/v1/driving/'+coords.map(c=>c.join(',')).join(';')+'?overview=full&geometries=geojson&steps=false';
 try{const response=await fetch(url,{signal:AbortSignal.timeout(16000)});if(!response.ok)throw Error('Routing service returned '+response.status);const json=await response.json(),r=json.routes?.[0];if(json.code!=='Ok'||!r||!Array.isArray(r.geometry?.coordinates)||!Array.isArray(r.legs)||r.legs.length!==coords.length-1)throw Error('No matching route');const result={distance:r.distance,duration:r.duration,coordinates:r.geometry.coordinates,legs:r.legs.map(l=>({distance:l.distance,duration:l.duration}))};routeCacheSave(sig,result)}
 catch(e){routeError='The live routing service could not calculate this route. Any saved route is kept; an uncalculated preview is not a real walking path.'}
 finally{routeBusy=false;routeRefresh()}
}
async function routeSearch(){
 if(routeSearchBusy)return;const q=$('#route-search')?.value?.trim();if(!q){toast('Enter a place or address.');return}routeSearchQuery=q;routeSearchBusy=true;routeSearchError='';routeSearchResults=[];routeRefresh();
 let cached={};try{cached=JSON.parse(localStorage.getItem('irtrip.geocode.v1')||'{}')}catch{}
 const key=q.toLowerCase();try{
 if(cached[key])routeSearchResults=cached[key];else{
 const pause=Math.max(0,1100-(Date.now()-lastGeoRequest));if(pause)await new Promise(r=>setTimeout(r,pause));lastGeoRequest=Date.now();
 const endpoint='https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=ie&limit=5&q='+encodeURIComponent(q);
 const res=await fetch(endpoint,{signal:AbortSignal.timeout(12000)});if(!res.ok)throw Error('Search unavailable');
 const json=await res.json();routeSearchResults=json.map(x=>({name:String(x.name||x.display_name.split(',')[0]).slice(0,180),address:String(x.display_name).slice(0,350),lat:Number(x.lat),lng:Number(x.lon)})).filter(x=>Number.isFinite(x.lat)&&Number.isFinite(x.lng));
 cached[key]=routeSearchResults;for(const k of Object.keys(cached).slice(0,-40))delete cached[k];try{localStorage.setItem('irtrip.geocode.v1',JSON.stringify(cached))}catch{}
 }
 if(!routeSearchResults.length)routeSearchError='No matching places. Try a street name, or drop a pin directly on the map.';
 }catch{routeSearchError='Place search is temporarily unavailable. Choose a saved place or drop a pin on the map.'}
 finally{routeSearchBusy=false;routeRefresh()}
}
function routeApply(){
 const p=readRoute(),r=resultForRoute(p);if(!r||routeKey!=='sun-walk'||p.stops.length<2)return;
 const d=state.days[1],start=d.activities.findIndex(a=>a.id==='park0'),end=d.activities.findIndex(a=>a.id==='return0');if(start<0||end<=start){toast('Sunday’s parking start or return is missing. Restore the walking section before applying.');return}
 if(!confirm('Replace Sunday’s walking section with this route order and calculated arrival times? Kept stops retain their existing notes and prices.'))return;
 const prev=d.activities.slice(start,end+1),used=new Set(),times=routeTimings(p,r),time=i=>routeClock(times[i]).slice(0,5);
 const next=p.stops.map((s,i)=>{const place=getPlace(s.placeId);let match=prev.find(a=>!used.has(a.id)&&a.placeId===s.placeId&&(i===0?a.id==='park0':i===p.stops.length-1?a.id==='return0':a.id!=='park0'&&a.id!=='return0'));
 if(match)used.add(match.id);
 if(i===0)return {...(match||{}),id:'park0',time:time(i),title:match?.title||'Start at '+place.name,placeId:s.placeId,notes:match?.notes||'Route starting point.',cost:match?.cost??place.estimate,mode:'drive',optional:false,done:match?.done||false};
 if(i===p.stops.length-1)return {...(match||{}),id:'return0',time:time(i),title:match?.title||'Finish at '+place.name,placeId:s.placeId,notes:match?.notes||'End of walking route.',cost:match?.cost??(s.placeId===p.stops[0].placeId?0:place.estimate),mode:p.mode,optional:false,done:match?.done||false};
 return match?{...match,time:time(i),mode:p.mode}:{id:uid(),time:time(i),title:place.name,placeId:s.placeId,notes:place.notes,cost:place.estimate,mode:p.mode,optional:false,done:false};
 });
 d.activities.splice(start,end-start+1,...next);
 // The estimated departure cannot be before the new route finish.
 const depart=d.activities.find(a=>a.id==='a0-8'),finish=routeTimings(p,r).at(-1)+p.stops.at(-1).dwell;
 if(depart&&finish<1440){const prevMin=depart.time?Number(depart.time.slice(0,2))*60+Number(depart.time.slice(3,5)):0;if(finish+15>prevMin)depart.time=routeClock(Math.ceil((finish+15)/5)*5).slice(0,5)}
 routeSave(p);state.selectedDay=1;persist(true);toast('Sunday itinerary updated. Review opening hours and exact times.');switchTab('itinerary');setTimeout(()=>$('#guide-day-1')?.scrollIntoView({behavior:'smooth'}),30)
}
function handleRouteAction(action,b){
 if(action==='open-route'){routeOpen(b.dataset.route);return true}
 if(!action.startsWith('route-'))return false;
 const i=Number(b.dataset.index);
 if(action==='route-up')routeMove(i,i-1);else if(action==='route-down')routeMove(i,i+1);else if(action==='route-remove')routeEdit(p=>p.stops.splice(i,1));else if(action==='route-mode')routeEdit(p=>p.mode=b.dataset.mode==='drive'?'drive':'walk');else if(action==='route-add'){const id=$('#route-add-place')?.value;if(id)routeAdd(id);else toast('Choose a saved place.')}
 else if(action==='route-loop')routeEdit(p=>{if(p.stops.length>1&&p.stops.length<25&&p.stops[0].placeId!==p.stops.at(-1).placeId)p.stops.push({placeId:p.stops[0].placeId,dwell:0})});
 else if(action==='route-reset'){if(confirm('Reset this route to the itinerary’s starting route?')){delete state.routePlans[routeKey];persist(true);routeError='';routeRefresh()}}
 else if(action==='route-calculate')routeCalculate();else if(action==='route-search')routeSearch();
 else if(action==='route-search-add'){const item=routeSearchResults[i];if(item){let place=state.places.find(p=>p.name===item.name&&Math.abs((p.lat||0)-item.lat)<.0002&&Math.abs((p.lng||0)-item.lng)<.0002);if(!place){place={id:uid(),name:item.name,category:'Other',address:item.address,lat:item.lat,lng:item.lng,notes:'',url:'',estimate:null};state.places.push(place)}routeAdd(place.id)}}
 else if(action==='route-pin-mode'){routePinMode=!routePinMode;routeRefresh();if(routePinMode)$('#route-map')?.scrollIntoView({block:'nearest',behavior:'smooth'})}
 else if(action==='route-focus'){const m=routeMarkers[i];if(m&&currentMap){currentMap.setView(m.getLatLng(),16,{animate:false});m.openPopup();$('#route-map')?.scrollIntoView({block:'nearest',behavior:'smooth'})}}
 else if(action==='route-fit'){if(currentMap&&routeBounds?.length>1)currentMap.fitBounds(routeBounds,{padding:[35,35],maxZoom:16,animate:false})}
 else if(action==='route-apply')routeApply();
 return true;
}
