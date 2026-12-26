/* SwiingLab 3. UI layer only: uses existing stores, importers, forms and backup.
   No demonstration values; no reconstruction of missing shot coordinates. */
(function(){
"use strict";
const A=()=>document.getElementById("screen"), esc3=x=>safe(String(x??""));
const num=x=>x===null||x===undefined||x===""?null:slxNum(x);
const mean=a=>{const b=a.filter(Number.isFinite);return b.length?b.reduce((x,y)=>x+y,0)/b.length:null};
const fmt=(x,unit="")=>Number.isFinite(x)?slPracticeNumber.format(x)+unit:"—";
const rel=x=>Number.isFinite(x)?(x>0?"+":x<0?"−":"")+fmt(Math.abs(x)):"—";
const pct=x=>fmt(x," %");
const ratio=(a,b)=>b>0?100*a/b:null;
const date=x=>slDisplayDate(x);
const cap=x=>Math.max(0,Math.min(100,x||0));
const list=x=>Array.isArray(x)?x:[];
const card=(title,body,extra="")=>'<section class="sl3-card '+extra+'">'+(title?'<h3>'+esc3(title)+'</h3>':'')+body+'</section>';
const value=(label,v,body="",white=false)=>card("",'<div class="sl3-label">'+esc3(label)+'</div><div class="sl3-value'+(white?" white":"")+'">'+esc3(v)+'</div>'+body);
const ring=(v,white=false)=>'<div class="sl3-ring" style="--p:'+cap(v)+';--ring-color:'+(white?"#f1ebdd":"#b9a170")+'" aria-label="'+esc3(pct(v))+'"><span>'+esc3(pct(v))+'</span></div>';
const bar=v=>'<div class="sl3-bar" aria-hidden="true"><i style="width:'+cap(v)+'%"></i></div>';
const label=(s)=>'<h2 class="sl3-heading">'+esc3(s)+'</h2>';
const iconPaths={
 "▥":'<path d="M4 20V12h4v8M10 20V8h4v12M16 20V4h4v16"/>',
 "◎":'<path d="M4 6c4-3 10-3 13 0 2 2 1 4-1 6l-4 3-4-1-4-8zM15 5l4-3m-1 8 4-2"/>',
 "⚑":'<path d="M12 19V3l8 3-8 4M8 16c-6 1-7 5 4 5s10-4 4-5"/>',
 "◉":'<path d="M14 3 8 18M8 18H3a2 2 0 0 0 0 4h7v-4h-2"/><circle cx="18" cy="19" r="2"/>',
 "▤":'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h6"/>',
 "◇":'<path d="M3 19 8 5l8 14M8 5l9-2-2 7-7-5"/><path d="M3 19h18"/>',
 "♜":'<path d="M8 3h8v6c0 3-2 5-4 5S8 12 8 9V3ZM8 5H4v2c0 4 2 5 5 5m7-7h4v2c0 4-2 5-5 5M12 14v5M7 21h10"/>',
 "▦":'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v7c0 4 16 4 16 0V5M4 12v7c0 4 16 4 16 0v-7"/>',
 "◯":'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2Z"/>',
 "♧":'<path d="M8 7h8l3 14H5L8 7Zm2 0V3m4 4V2m2 5 3-4"/>',
 "●":'<circle cx="12" cy="12" r="9"/><path d="M8 8h.01M12 6h.01M16 8h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01M8 16h.01M12 18h.01M16 16h.01"/>',
 "↥":'<path d="M5 18H4a4 4 0 0 1-1-8 7 7 0 0 1 14-1 5 5 0 0 1 1 9h-1M12 21V10m-4 4 4-4 4 4"/>',
 "↗":'<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="5" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="m7 11 10-5M7 13l10 5"/>',
 "＋":'<path d="M12 5v14M5 12h14"/>',
 "‹":'<path d="m15 6-6 6 6 6"/>'
};
const pictogram=i=>iconPaths[i]?'<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+iconPaths[i]+'</svg>':esc3(i);
const row=(icon,title,sub,fn,active=false)=>'<button type="button" class="sl3-row'+(active?' active':'')+'" onclick="'+esc3(fn)+'"><span aria-hidden="true">'+pictogram(icon)+'</span><span><b>'+esc3(title)+'</b>'+(sub?'<small>'+esc3(sub)+'</small>':'')+'</span><span class="chev" aria-hidden="true">›</span></button>';
const primary=(text,fn)=>'<button type="button" class="sl3-primary" onclick="'+esc3(fn)+'">'+esc3(text)+'</button>';
const secondary=(text,fn)=>'<button type="button" class="secondary" onclick="'+esc3(fn)+'">'+esc3(text)+'</button>';
const note=t=>'<p class="sl3-caption">'+esc3(t)+'</p>';
const page=(title,sub="")=>'<header class="slPageTop"><button class="slBack" onclick="slHome()">‹ Accueil</button><h1>'+esc3(title)+'</h1>'+(sub?'<p>'+esc3(sub)+'</p>':'')+'</header>';
const filter=(id,options,current,handler)=>'<select class="sl3-chip" id="'+id+'" aria-label="'+esc3(id)+'" onchange="'+handler+'">'+options.map(([k,t])=>'<option value="'+esc3(k)+'" '+(k===current?'selected':'')+'>'+esc3(t)+'</option>').join("")+'</select>';
const allPeriods=[["all","Tout l’historique"],["30","30 derniers jours"],["90","3 derniers mois"]];
function inPeriod(r,p){return p==="all"||(!r.dateUnverified&&Number.isFinite(Date.parse(r.date))&&Date.parse(r.date)>=Date.now()-Number(p)*86400000)}
function indexData(){return list(slCompetitionRecords()).map(r=>({date:r.date,value:num(r.index)})).filter(r=>r.value!==null).sort((a,b)=>a.date.localeCompare(b.date))}
const gold="#b9a170",white="#f1ebdd";
let chartCounter=0;
function chart(series,unit="",reference=null){
 const groups=series.map(s=>({...s,points:s.points.filter(p=>Number.isFinite(p.value)&&Number.isFinite(Date.parse(p.date))).sort((a,b)=>a.date.localeCompare(b.date))})).filter(s=>s.points.length);
 const points=groups.flatMap(s=>s.points),id="sl3chart"+(++chartCounter);
 if(!points.length)return '<p class="sl3-empty">Aucune mesure datée disponible.</p>';
 const dates=[...new Set(points.map(p=>p.date.slice(0,10)))].sort(),values=points.map(p=>p.value);
 if(Number.isFinite(reference))values.push(reference);
 const min=Math.min(...values),max=Math.max(...values),pad=Math.max((max-min)*.16,.5),lo=min-pad,hi=max+pad;
 const xp=d=>dates.length===1?173:41+263*dates.indexOf(d.slice(0,10))/(dates.length-1),yp=v=>112-95*(v-lo)/(hi-lo);
 let svg='<svg class="sl3-chart" viewBox="0 0 320 144" role="img" aria-label="Évolution des mesures">';
 for(const t of [0,.5,1]){const v=lo+t*(hi-lo),y=yp(v);svg+='<line x1="40" y1="'+y+'" x2="308" y2="'+y+'" stroke="#ffffff25"/><text x="35" y="'+(y+3)+'" text-anchor="end" font-size="10" fill="#ddd8c9">'+esc3(fmt(v))+'</text>'}
 if(Number.isFinite(reference))svg+='<line x1="40" y1="'+yp(reference)+'" x2="308" y2="'+yp(reference)+'" stroke="#f1ebdd" stroke-dasharray="4 4" opacity=".8"/>';
 for(const g of groups){const col=g.color||gold,coords=g.points.map(p=>xp(p.date)+","+yp(p.value));if(coords.length>1)svg+='<polyline fill="none" stroke="'+col+'" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" points="'+coords.join(" ")+'"/>';
 g.points.forEach((p,i)=>{const x=xp(p.date),y=yp(p.value),txt=(g.label?g.label+" · ":"")+date(p.date)+" : "+fmt(p.value,unit);
 if(i===g.points.length-1)svg+='<line x1="'+x+'" y1="13" x2="'+x+'" y2="112" stroke="'+col+'" stroke-dasharray="3 4" opacity=".55"/>';
 svg+='<circle tabindex="0" role="button" aria-label="'+esc3(txt)+'" data-chartlabel="'+esc3(txt)+'" data-chartid="'+id+'" cx="'+x+'" cy="'+y+'" r="'+(i===g.points.length-1?4.7:3.3)+'" stroke="#192e20" stroke-width="1" fill="'+col+'"><title>'+esc3(txt)+'</title></circle>';
 })}
 for(const d of [...new Set([dates[0],dates[Math.floor((dates.length-1)/2)],dates.at(-1)])])svg+='<text x="'+xp(d)+'" y="130" text-anchor="middle" fill="#e1decf" font-size="10">'+esc3(date(d).slice(0,5))+'</text>';
 svg+='</svg><div class="sl3-chart-status" id="'+id+'" aria-live="polite">Sélectionne un point</div>';
 if(groups.some(g=>g.label)||Number.isFinite(reference))svg+='<div class="sl3-legend">'+groups.map(g=>'<span style="--c:'+(g.color||gold)+'">'+esc3(g.label||"Mesure")+'</span>').join("")+(Number.isFinite(reference)?'<span style="--c:#f1ebdd">Référence '+esc3(fmt(reference,unit))+' </span>':'')+'</div>';
 return svg;
}
function chartPick(el){const status=document.getElementById(el.dataset.chartid);if(status)status.textContent=el.dataset.chartlabel}
document.addEventListener("click",e=>{const q=e.target.closest?.("[data-chartid]");if(q)chartPick(q)});
document.addEventListener("keydown",e=>{const q=e.target.closest?.("[data-chartid]");if(q&&(e.key==="Enter"||e.key===" ")){e.preventDefault();chartPick(q)}});
let section="Accueil",open=false,lastFocus=null;
const navItems=[["▥","Tableau de bord","slHome()"],["◎","TrackMan Practice","slPracticeImportHome()"],["⚑","TrackMan Parcours","slVirtualHome()"],["◉","PutTracker","puttTrackerHome()"],["◇","Parcours d’entraînement","slRealHome()"],["♜","Compétition","slxCompetition()"],["▦","Centre de données","realHome()"]];
const personal=[["◯","Mon profil","profile()"],["♧","Mon sac","slxBagHome()"],["●","Collection de balles","slxCollection()"],["↥","Sauvegarde & import","slxBackup()"],["↗","Partager","sl3Share()"]];
const player=()=>loadProfile()||{};
function indexCurrent(){return indexData().at(-1)?.value??num(player().index)}
function headerRefresh(){const p=player(),name=p.name||"";const full=name.trim().split(/\s+/)[0]||"Profil";const s=document.getElementById("sl3Name");if(s)s.textContent=full;const av=document.getElementById("sl3Avatar");if(av)av.textContent=name.trim()?name.trim().charAt(0).toUpperCase():"◯";}
function makeShell(){
 if(document.getElementById("sl3Header"))return;
 A().insertAdjacentHTML("beforebegin",'<header id="sl3Header" class="sl3-header"><button type="button" class="sl3-iconbtn" id="sl3MenuToggle" aria-label="Ouvrir le menu" aria-expanded="false" onclick="sl3Menu(true)">☰</button><div class="sl3-brand">Swiing<b>Lab</b></div><button type="button" class="sl3-profile" onclick="profile()" aria-label="Mon profil"><span class="sl3-avatar" id="sl3Avatar"></span><span id="sl3Name"></span></button></header>');
 document.body.insertAdjacentHTML("beforeend",'<div id="sl3Backdrop" class="sl3-drawer-backdrop" hidden><aside id="sl3Drawer" class="sl3-drawer" role="dialog" aria-modal="true" aria-label="Menu de navigation"></aside></div>');
 document.getElementById("sl3Backdrop").addEventListener("click",e=>{if(e.target.id==="sl3Backdrop")sl3Menu(false)});
 headerRefresh();
}
window.sl3Menu=function(show){makeShell();const b=document.getElementById("sl3Backdrop"),d=document.getElementById("sl3Drawer"),toggle=document.getElementById("sl3MenuToggle");open=show;toggle.setAttribute("aria-expanded",String(show));if(show){lastFocus=document.activeElement;const p=player(),ix=indexCurrent();d.innerHTML='<div class="sl3-topline"><div class="sl3-brand">Swiing<b>Lab</b></div><button class="sl3-iconbtn" type="button" aria-label="Fermer" onclick="sl3Menu(false)">×</button></div><div class="sl3-drawer-profile"><span class="sl3-avatar">'+esc3((p.name||"").trim().charAt(0).toUpperCase()||"◯")+'</span><span>'+esc3(p.name||"Mon profil")+'<small style="display:block;font-size:12px">Index '+esc3(fmt(ix))+'</small></span></div>'+navItems.map(([i,t,f])=>row(i,t,"","sl3Menu(false);"+f,section===t)).join("")+'<div class="sl3-drawer-label">MON ESPACE</div>'+personal.map(([i,t,f])=>row(i,t,"","sl3Menu(false);"+f,section===t)).join("");b.hidden=false;requestAnimationFrame(()=>b.classList.add("open"));A().inert=true;document.getElementById("sl3Header").inert=true;document.body.style.overflow="hidden";d.querySelector("button")?.focus()}else{b.classList.remove("open");A().inert=false;document.getElementById("sl3Header").inert=false;document.body.style.overflow="";setTimeout(()=>{if(!open)b.hidden=true},240);lastFocus?.focus?.()}};
document.addEventListener("keydown",e=>{if(!open)return;if(e.key==="Escape")sl3Menu(false);if(e.key==="Tab"){const a=[...document.querySelectorAll("#sl3Drawer button")];if(e.shiftKey&&document.activeElement===a[0]){e.preventDefault();a.at(-1)?.focus()}else if(!e.shiftKey&&document.activeElement===a.at(-1)){e.preventDefault();a[0]?.focus()}}});
function render(name,h){section=name;makeShell();realUI(h);headerRefresh()}
window.sl3Share=function(){profile();shareApp()};
const virtual=()=>list(slVirtualData());
const real=()=>list(slTrainingRounds());
function virtStat(roll,key){return mean(roll.map(r=>num(r.stats?.[key])).filter(v=>v!==null&&v>=0&&v<=100))}
function virtScore(roll){return mean(roll.map(r=>num(r.totalScore)).filter(v=>v>0))}
function distinctBy(r,n){return r.filter(x=>Number(x.holeCount)===n)}
function virtDelta(r){return slVirtualRecapMetrics[0][1](r)}
let homePeriod="all";
slHome=function(){
 const rounds=virtual().filter(r=>inPeriod(r,homePeriod)),r18=distinctBy(rounds,18),ix=indexCurrent(),ixPoints=indexData().filter(r=>inPeriod(r,homePeriod));
 render("Tableau de bord",'<div class="sl3-topline"><h1 class="sl3-title">Tableau de bord</h1>'+filter("Période",allPeriods,homePeriod,"sl3HomePeriod(this.value)")+'</div>'+note("Ton golf, tes progrès. Données de parcours TrackMan 18 trous.")+
 card("Index officiel",'<div class="sl3-major"><div><div class="sl3-value">'+esc3(fmt(ix))+'</div>'+note("Index déclaré")+'</div><div>'+chart([{points:ixPoints,label:"Index"}])+'</div></div>')+
 '<div class="sl3-grid">'+card("",'<div class="sl3-label">Score moyen</div><div class="sl3-value white sl3-score">'+esc3(fmt(virtScore(r18)))+(Number.isFinite(mean(r18.map(virtDelta)))?' <small>('+esc3(rel(mean(r18.map(virtDelta))))+')</small>':'')+'</div>'+note("18 trous · simulateur"))+
 ["girPct","fairwaysHitPct","scramblingPct"].map((k,i)=>{const v=virtStat(r18,k);return card("",'<div class="sl3-label">'+["Greens en régulation","Fairways touchés","Scrambling"][i]+'</div><div class="sl3-flex"><div class="sl3-value white">'+esc3(pct(v))+'</div>'+ring(v)+'</div>'+note("18 trous · simulateur"))}).join("")+'</div>'+
 label("Entraînement")+row("◎","TrackMan","Practice et parcours virtuels","slTrackmanHome()")+row("◉","PutTracker","Centre d’entraînement putting","puttTrackerHome()")+row("◇","Parcours d’entraînement","Cartes et statistiques","slRealHome()")+row("♜","Compétition","Carnet et index officiel","slxCompetition()")+row("▦","Centre de données","Statistiques et analyses","realHome()")+primary("＋ Importer des données","slxImport()"));
};
window.sl3HomePeriod=v=>{homePeriod=v;slHome()};
let practiceClub="",practicePeriod="all",practiceSwing="full",dispClub="all";
const pSessions=()=>list(tmData());
function pShots(sessions,name,swing){
 return sessions.flatMap(s=>list(s.shots)).filter(sh=>slPracticeClub(sh.club)===name&&(slPracticeSplitWedge(name)?!sh.amplitudeUnverified&&slPracticeSwing(sh)===swing:!["threeQuarter","half"].includes(slPracticeSwing(sh))));
}
function pRecap(sessions){
 const known=slxClubsGet(false),names=new Set(known.map(c=>slPracticeClub(c.type)));
 const missing=slxClubEquipment.flatMap(g=>g.clubs).filter(c=>c!=="Putter"&&!names.has(slPracticeClub(c))).map(type=>({type,carry:null}));
 return slPracticeRecap(sessions,[...known,...missing]);
}
function pRows(sessions){return pRecap(sessions).map(r=>({...r,shots:pShots(sessions,r.name,r.swing)}))}
function pMetric(shots,k){return mean(shots.map(sh=>num(sh.metrics?.[k]??sh[k])))}
function pUnknownDates(sessions,name,swing){
 const n=sessions.filter(s=>s.dateUnverified||!Number.isFinite(Date.parse(s.date))).filter(s=>pMetric(pShots([s],name,swing),"carry")!==null).length;
 return n?note(n+" séance(s) sans date confirmée incluses dans la moyenne, pas dans la courbe. Ouvre la séance dans l’historique pour confirmer sa date."):"";
}
function pTrend(sessions,name,swing,k){return sessions.filter(s=>!s.dateUnverified).map(s=>({date:s.date,value:pMetric(pShots([s],name,swing),k)})).filter(p=>p.value!==null)}
function pOptions(rows){return [...new Set(rows.map(r=>r.name))].map(x=>[x,x])}
function pSelected(rows){return rows.find(r=>r.name===practiceClub&&r.swing===practiceSwing)||rows.find(r=>r.name===practiceClub)||rows.find(r=>r.shots.length)||rows.find(r=>r.name==="Fer 7")||rows[0]}
function pPinDistribution(shots){
 const pins=shots.map(s=>num(s.metrics?.distanceToPin??s.distanceToPin)).filter(v=>v!==null&&v>=0);
 if(!pins.length)return note("Aucune distance au drapeau n’est enregistrée.");
 const cuts=[5,10,20,30,Infinity],bins=cuts.map((b,i)=>pins.filter(n=>(i===0||n>cuts[i-1])&&n<=b).length);
 return '<div class="sl3-pin-summary"><div class="sl3-flex"><div>'+note("Distance moyenne au drapeau")+'<div class="sl3-value">'+esc3(fmt(mean(pins)," m"))+'</div></div><b>'+pins.length+' balles</b></div>'+
 bins.map((n,i)=>'<div class="sl3-pin-row"><span>'+["0–5 m",">5–10 m",">10–20 m",">20–30 m",">30 m"][i]+'</span>'+bar(ratio(n,pins.length))+'<b>'+n+'</b></div>').join("")+'</div>'+note("Dispersion autour du drapeau : distances mesurées, sans position gauche/droite inventée.");
}
function pRange(rows,club="all",allShots=null){
 const chosen=club==="all"?rows:rows.filter(r=>r.name===club);
 // Carry and recorded signed lateral dispersion only. Distance-to-pin alone cannot locate a ball.
 const shots=allShots??chosen.flatMap(r=>r.shots);
 const ps=shots.map(s=>({x:num(s.metrics?.side??s.side),y:num(s.metrics?.carry??s.carry),club:slPracticeClub(s.club)})).filter(p=>p.x!==null&&p.y!==null&&p.y>=0);
 const total=chosen.reduce((n,r)=>n+r.counted,0),hits=chosen.reduce((n,r)=>n+r.hits,0),selected=chosen.length===1?chosen[0]:null;
 if(!ps.length)return pPinDistribution(shots)+(total?note("Dans le cercle de référence : "+pct(ratio(hits,total))+" ("+hits+"/"+total+")."):"");
 const ymax=Math.max(50,Math.ceil(Math.max(...ps.map(p=>p.y),selected?.ref||0)/50)*50),xmax=Math.max(25,Math.ceil(Math.max(...ps.map(p=>Math.abs(p.x)),selected?.radius||0)/10)*10),xp=v=>170+v/xmax*141,yp=v=>252-v/ymax*230;
 let svg='<svg viewBox="0 0 340 270" role="img" aria-label="Dispersion carry et écart latéral en mètres"><line x1="170" x2="170" y1="12" y2="253" stroke="#ffffff80" stroke-dasharray="4 5"/>';
 for(let v=0;v<=ymax;v+=50)svg+='<path d="M22 '+yp(v)+' Q170 '+(yp(v)-12)+' 318 '+yp(v)+'" fill="none" stroke="#eee5c966"/><text x="24" y="'+(yp(v)-4)+'" fill="#f1ebdd" font-size="11">'+v+' m</text>';
 const colors=["#b9a170","#f1ebdd","#9fb894","#9dabbf","#b18f86","#b6b29a"];
 if(selected?.ref&&selected.radius)svg+='<ellipse cx="170" cy="'+yp(selected.ref)+'" rx="'+(selected.radius/xmax*141)+'" ry="'+(selected.radius/ymax*230)+'" fill="none" stroke="#dfd0af" stroke-width="1.5"/>';
 for(const p of ps){const col=colors[Math.max(0,chosen.findIndex(r=>r.name===p.club))%colors.length];svg+='<circle cx="'+xp(p.x)+'" cy="'+yp(p.y)+'" r="3.7" fill="'+col+'" stroke="#0a170b" stroke-width="1"><title>'+esc3(p.club+" · "+fmt(p.y," m")+" · latéral "+rel(p.x)+" m")+'</title></circle>'}
 svg+='<text x="170" y="266" text-anchor="middle" fill="#f1ebdd" font-size="10">Gauche ← 0 → Droite</text></svg>';
 return '<div class="sl3-range">'+svg+'</div>'+note("Carte schématique · "+ps.length+" coup(s) avec coordonnées mesurées. "+(total?"Précision : "+pct(ratio(hits,total))+" ("+hits+"/"+total+").":"Pas de distance au drapeau renseignée."))+(ps.length<shots.length?pPinDistribution(shots):"");
}
const oldClub=tmClub;
window.sl3OpenClub=function(name,swing="full"){practiceClub=name;practiceSwing=swing;sl3Club(name,swing)};
window.sl3PracticeChange=function(what,v){if(what==="club"){practiceClub=v;practiceSwing="full"}if(what==="period")practicePeriod=v;if(what==="disp")dispClub=v;if(what==="swing")practiceSwing=v;slPracticeImportHome()};
slPracticeImportHome=function(){
 const sessions=pSessions().filter(s=>inPeriod(s,practicePeriod)),rows=pRows(sessions),sel=pSelected(rows);if(sel){practiceClub=sel.name;practiceSwing=sel.swing}
 const opts=pOptions(rows);if(dispClub!=="all"&&!opts.some(x=>x[0]===dispClub))dispClub="all";
 const trend=sel?pTrend(sessions,sel.name,sel.swing,"carry"):[];
 const table=rows.map(r=>'<tr data-practice-club="'+esc3(r.name)+'" data-practice-swing="'+r.swing+'"><td><button onclick="'+esc3("sl3OpenClub("+JSON.stringify(r.name)+","+JSON.stringify(r.swing)+")")+'">'+esc3(r.name)+(r.label?'<small>'+esc3(r.label)+'</small>':'')+' ›</button></td><td class="num">'+esc3(fmt(pMetric(r.shots,"carry")," m"))+'<small>Réf. '+esc3(fmt(r.ref," m"))+'</small></td><td class="num">'+esc3(fmt(pMetric(r.shots,"total")," m"))+'<small>Écart '+esc3(r.delta===null?"—":rel(r.delta)+" m")+'</small></td><td class="num">'+esc3(pct(ratio(r.hits,r.counted)))+(r.counted?'<small>'+r.hits+'/'+r.counted+'</small>':'')+(r.radius!==null?'<small>R '+esc3(fmt(r.radius," m"))+'</small>':'')+'</td></tr>').join("");
 render("TrackMan Practice",page("TrackMan Practice","Statistiques par club · toutes les séances importées")+
 '<div class="sl3-actions">'+filter("Période",allPeriods,practicePeriod,"sl3PracticeChange('period',this.value)")+'<button class="sl3-primary" onclick="document.getElementById(\'sl3PracticeImport\').open=true;document.getElementById(\'sl3PracticeImport\').scrollIntoView({block:\'center\'})">＋ Importer</button></div>'+
 card("Évolution du carry",'<div class="sl3-actions">'+filter("Club",opts,practiceClub,"sl3PracticeChange('club',this.value)")+(sel&&slPracticeSplitWedge(sel.name)?filter("Amplitude",Object.entries(slPracticeSwingLabels),practiceSwing,"sl3PracticeChange('swing',this.value)"):"")+'</div><div class="sl3-major"><div><div class="sl3-value">'+esc3(fmt(sel?pMetric(sel.shots,"carry"):null," m"))+'</div>'+note("Carry moyen · "+(sel?.shots.length||0)+" coups")+note("Référence : "+fmt(sel?.ref," m")+(sel&&sel.delta!==null?" · "+rel(sel.delta)+" m":""))+'</div><div>'+chart([{points:trend,label:"Carry moyen par séance"}]," m",sel?.ref)+'</div></div>'+(sel?pUnknownDates(sessions,sel.name,sel.swing):""))+
 card("Dispersion",filter("Club à afficher",[["all","Tous les clubs"],...opts],dispClub,"sl3PracticeChange('disp',this.value)") +pRange(rows,dispClub,sessions.flatMap(s=>list(s.shots)).filter(sh=>dispClub==="all"||slPracticeClub(sh.club)===dispClub)))+
 label("Mes clubs")+card("",'<div style="overflow-x:auto"><table class="sl3-table" id="slPracticeRecap"><thead><tr><th>Club</th><th>Carry</th><th>Total</th><th>Précision</th></tr></thead><tbody>'+table+'</tbody></table></div>'+note("Références du sac, écarts et cercle conservés. Les wedges sont séparés par amplitude ; aucune valeur manquante n’est inventée."))+
 '<details class="info" id="sl3PracticeImport"><summary>Importer une séance Practice</summary>'+slPracticeImportFields(true)+'</details>'+label("Mes séances par mois")+sl23Folders(pSessions(),"practice")+row("↗","Autres mesures TrackMan","Historique et anciennes séances","progressHub()"));
};
window.sl3Club=function(name,swing=practiceSwing){
 const sessions=pSessions().filter(s=>inPeriod(s,practicePeriod)),rows=pRows(sessions),r=rows.find(x=>x.name===name&&x.swing===swing);
 if(!r)return oldClub(name);
 const shots=r.shots,v=pMetric(shots,"carry"),speed=pMetric(shots,"ballSpeed"),angle=pMetric(shots,"launchAngle"),height=pMetric(shots,"height");
 const trajectory=(type,val)=>Number.isFinite(val)?'<svg viewBox="0 0 144 54" class="sl3-chart" role="img" aria-label="Illustration '+type+'"><path d="M9 46 Q72 0 135 46" fill="none" stroke="#b9a170" stroke-width="1.6"/><path d="M9 47 H135" stroke="#ffffff65"/>'+(type==="hauteur"?'<path d="M72 23 V46" stroke="#f1ebdd" stroke-dasharray="3 2"/>':'<path d="M9 46 L40 24" stroke="#f1ebdd" stroke-dasharray="3 2"/>')+'</svg>':note("Mesure non disponible");
 const amp=slPracticeSplitWedge(name)?filter("Amplitude",Object.entries(slPracticeSwingLabels),swing,"sl3Club("+esc3(JSON.stringify(name))+",this.value)"):"";
 render("TrackMan Practice",page(name,"TrackMan Practice · "+shots.length+" coups enregistrés")+amp+
 card("Carry moyen",'<div class="sl3-flex"><div class="sl3-value">'+esc3(fmt(v," m"))+'</div><div>'+note("Référence du sac")+'<b>'+esc3(fmt(r.ref," m"))+'</b>'+note(r.delta===null?"—":rel(r.delta)+" m")+'</div></div><div class="sl3-flex">'+note("Distance totale moyenne")+'<b>'+esc3(fmt(pMetric(shots,"total")," m"))+'</b></div>')+
 '<div class="sl3-grid">'+value("Précision",pct(ratio(r.hits,r.counted)),ring(ratio(r.hits,r.counted))+note(r.counted?r.hits+"/"+r.counted+" · rayon "+fmt(r.radius," m"):"Sans distance au drapeau"))+value("Vitesse de balle",fmt(speed," km/h"),chart([{points:pTrend(sessions,name,swing,"ballSpeed")}]," km/h"))+value("Angle d’envol",fmt(angle,"°"),trajectory("angle",angle))+value("Hauteur max.",fmt(height," m"),trajectory("hauteur",height))+'</div>'+
 card("Dispersion",pRange([r],name))+row("▤","Historique des séances","Données détaillées et autres mesures","sl3LegacyClub("+JSON.stringify(name)+")")+row("‹","Tous les clubs","","slPracticeImportHome()"));
};
window.sl3LegacyClub=name=>{oldClub(name);section="TrackMan Practice"};
let vp="all";
window.sl3VirtualPeriod=v=>{vp=v;slVirtualHome()};
function scoresByPar(rounds,realMode=false){const holes=rounds.flatMap(r=>list(r.holes));return [3,4,5].map(par=>{const v=holes.filter(h=>Number(h.par)===par).map(h=>num(realMode?h.shots:h.score)).filter(x=>x!==null);return {par,mean:mean(v),diffs:v.map(x=>x-par)}})}
const segColors=["#a4b18a","#e8e4d7","#b9a170","#75806f"];
function parStats(roll,realMode=false){const d=scoresByPar(roll,realMode);return card("Scores par type de trou",d.map(x=>{const n=x.diffs.length,groups=[x.diffs.filter(y=>y<0).length,x.diffs.filter(y=>y===0).length,x.diffs.filter(y=>y===1).length,x.diffs.filter(y=>y>=2).length];return '<div class="sl3-flex"><b>Par '+x.par+'</b><span>'+esc3(realMode?fmt(x.mean):rel(x.mean===null?null:x.mean-x.par))+'</span></div><div class="sl3-segments">'+groups.map((v,i)=>'<i style="width:'+cap(ratio(v,n))+'%;background:'+segColors[i]+'" title="'+esc3(pct(ratio(v,n)))+'"></i>').join("")+'</div>'+note(n?groups.map((v,i)=>["Birdie ou mieux","Par","Bogey","Double+"][i]+" "+pct(ratio(v,n))).join(" · "):"Aucun trou renseigné")}).join("")+'<div class="sl3-legend">'+["Birdies ou mieux","Pars","Bogeys","Doubles+"].map((t,i)=>'<span style="--c:'+segColors[i]+'">'+t+'</span>').join("")+'</div>') }
slVirtualHome=function(){
 const all=virtual(),a=all.filter(r=>inPeriod(r,vp)),e=distinctBy(a,18),n=distinctBy(a,9);
 const lines=[{label:"18 trous",color:white,points:e.map(r=>({date:r.date,value:virtDelta(r)}))},{label:"9 trous",color:gold,points:n.map(r=>({date:r.date,value:virtDelta(r)}))}];
 const stats=[["Fairways touchés","fairwaysHitPct"],["Greens en régulation","girPct"],["Scrambling","scramblingPct"]].map(([label,key])=>{const x=virtStat(e,key),y=virtStat(n,key);return card("",'<div class="sl3-label">'+label+'</div><div class="sl3-flex" style="margin-top:9px"><div>'+ring(x,true)+note("18 trous")+'</div><div>'+ring(y)+note("9 trous")+'</div></div>')}).join("");
 render("TrackMan Parcours",page("TrackMan Parcours","Parcours virtuels · 18 trous en blanc, 9 trous en or")+
 '<div class="sl3-actions">'+filter("Période",allPeriods,vp,"sl3VirtualPeriod(this.value)")+'<button class="sl3-primary" onclick="document.getElementById(\'sl3VirtualImport\').open=true;document.getElementById(\'sl3VirtualImport\').scrollIntoView({block:\'center\'})">＋ Importer</button></div>'+
 card("Score moyen",'<div class="sl3-major"><div><div class="sl3-label">18 trous</div><div class="sl3-value white">'+esc3(fmt(virtScore(e)))+'</div>'+note("Écart au par : "+rel(mean(e.map(virtDelta))))+'<div class="sl3-label sl3-gold" style="margin-top:10px">9 trous</div><div class="sl3-value">'+esc3(fmt(virtScore(n)))+'</div>'+note("Écart au par : "+rel(mean(n.map(virtDelta))))+'</div><div>'+note("Évolution de l’écart au par")+chart(lines)+'</div></div>')+
 '<div class="sl3-grid sl3-virtual-stats">'+stats+'</div>'+parStats(a)+
 '<details class="info" id="sl3VirtualImport"><summary>Importer une partie TrackMan</summary><h3>18 trous</h3>'+slTrackmanFileInput("sl23VirtualImport(this,18)")+'<h3>9 trous</h3>'+slTrackmanFileInput("sl23VirtualImport(this,9)")+'</details>'+label("Mes parties")+
 (all.length?sl23Folders(all,"virtual"):note("Aucune partie enregistrée."))+card("",secondary("Supprimer les parcours virtuels enregistrés","sl23ResetVirtual()")+note("Ne concerne que les parcours virtuels, pas les séances Practice.")));
};
let pp="all";
window.sl3PuttPeriod=v=>{pp=v;puttTrackerHome()};
puttTrackerHome=function(){
 const a=list(ptSessions()).filter(r=>inPeriod(r,pp)),attempts=a.reduce((n,s)=>n+(num(s.attempts)||0),0),made=a.reduce((n,s)=>n+(num(s.made)||0),0),rate=ratio(made,attempts);
 const best=Math.max(0,...a.map(s=>num(s.maxStreak)||0)),points=a.map(s=>({date:s.date,value:ratio(num(s.made)||0,num(s.attempts)||0)}));
 const drillIcons={circle:"◎",ladder:"⋯",gate:"⫶","369":"≡",pressure:"◉",random:"⠿"};
 const details=e=>e.distances.length?e.distances[0]===e.distances.at(-1)?fmt(e.distances[0]," m")+" · "+e.time:(e.id==="369"?"3, 6, 9 m":fmt(e.distances[0])+" à "+fmt(e.distances.at(-1)," m"))+" · "+e.time:e.time;
 render("PutTracker",page("PutTracker","Centre d’entraînement putting")+filter("Période",allPeriods,pp,"sl3PuttPeriod(this.value)")+
 card("Taux de réussite",'<div class="sl3-major"><div class="sl3-flex">'+ring(rate)+'<div class="sl3-value">'+esc3(pct(rate))+'</div></div>'+chart([{points,label:"Réussite"}]," %")+'</div>')+
 '<div class="sl3-grid three">'+value("Séances",String(a.length),"",true)+value("Putts joués",String(attempts),"",true)+value("Meilleure série",String(best),"",true)+'</div>'+
 label("Mes entraînements")+row("＋","Entraînement libre","Distance et balles au choix","slxPuttFree()")+PUTT_TRACKER_EXERCISES.map(e=>row(drillIcons[e.id]||"◉",e.name,details(e),"ptDetail("+JSON.stringify(e.id)+")")).join("")+
 '<div class="sl3-actions">'+secondary("Historique","ptHistory()")+secondary("Progression","ptStats()")+'</div>'+slxPuttGraph());
};
function realScore(r){const h=list(r.holes);return h.length&&h.every(x=>Number.isFinite(num(x.shots)))?h.reduce((a,x)=>a+num(x.shots),0):null}
function realDelta(r){const h=list(r.holes),s=realScore(r);return s!==null&&h.every(x=>Number.isFinite(num(x.par)))?s-h.reduce((a,x)=>a+num(x.par),0):null}
slRealHome=function(){
 const a=real(),e=a.filter(r=>Number(r.count)===18),n=a.filter(r=>Number(r.count)===9);
 const pending=localStorage.getItem(realDraftKey)?card("Partie en cours",'<div class="sl3-actions">'+primary("Reprendre","realResumeDraft()")+secondary("Abandonner","realDiscardDraft()")+'</div>'):"";
 render("Parcours d’entraînement",page("Parcours d’entraînement","Cartes de score · parcours sur le terrain")+pending+
 '<div class="sl3-actions">'+primary("＋ Importer une partie","realImportPage()")+secondary("Saisir une carte","realNew()")+secondary("Saisie rapide","sl22Start()")+'</div>'+
 card("Scores moyens",'<div class="sl3-grid"><div><div class="sl3-label">18 trous</div><div class="sl3-value white">'+esc3(fmt(mean(e.map(realScore))))+'</div>'+chart([{points:e.map(r=>({date:r.date,value:realScore(r)})),color:white}])+'</div><div><div class="sl3-label sl3-gold">9 trous</div><div class="sl3-value">'+esc3(fmt(mean(n.map(realScore))))+'</div>'+chart([{points:n.map(r=>({date:r.date,value:realScore(r)})),color:gold}])+'</div></div>')+parStats(a,true)+
 label("Mes parties")+(a.length?a.slice().sort((x,y)=>String(y.date).localeCompare(String(x.date))).slice(0,4).map(r=>row("⚑",[r.golf,r.name].filter(Boolean).join(" — "),date(r.date)+" · "+r.count+" trous · "+fmt(realScore(r))+" ("+rel(realDelta(r))+")","realHistory()")).join(""):note("Aucune carte enregistrée."))+row("▤","Historique complet","","realHistory()")+
 '<div class="sl3-actions">'+secondary("Mes objectifs","rlGoalsPage()")+secondary("Comparer les mois","rlComparison()")+secondary("Mes records","rlRecordsPage()")+secondary("Points à travailler","rlInsights()")+'</div>');
};
slxCompetition=function(){
 const ix=indexData(),items=list(slxCompsGet()).slice().sort((x,y)=>String(y.date).localeCompare(String(x.date)));
 render("Compétition",page("Compétition","Carnet et suivi de l’index officiel")+
 card("Évolution de mon index",'<div class="sl3-major"><div><div class="sl3-value">'+esc3(fmt(indexCurrent()))+'</div>'+note("Index officiel déclaré")+'</div>'+chart([{points:ix,label:"Index"}])+'</div>')+
 card("Enregistrer mon index",'<div class="sl3-grid"><div class="field"><label for="slCompetitionDate">Date</label><input id="slCompetitionDate" type="date" value="'+esc3(slCompetitionLocalDate())+'"></div><div class="field"><label for="slCompetitionIndex">Index officiel</label><input id="slCompetitionIndex" type="number" min="-10" max="54" step="0.1" placeholder="Index"></div></div>'+primary("Enregistrer","slxCompetitionSaveIndex()")+note("L’index est saisi après une compétition, jamais estimé à partir du score brut."))+
 '<div class="sl3-topline">'+label("Carnet de compétition")+'<button class="secondary" onclick="slxCompForm()">＋ Ajouter</button></div>'+
 (items.length?items.slice(0,5).map(x=>row("♜",x.name,date(x.date)+" · "+[x.course,x.format,x.gross!==undefined?x.gross+" brut":""].filter(Boolean).join(" · "),"slxCompForm("+JSON.stringify(x.id)+")")).join(""):note("Aucune compétition enregistrée."))+row("▤","Carnet complet","","slxComps()"));
};
// Former training entrypoints converge on the same screen.
sl22Real=function(){slRealHome()};
const originalProfile=profile;
profile=function(){section="Mon profil";originalProfile();headerRefresh()};
makeShell();
new MutationObserver(headerRefresh).observe(A(),{childList:true});
window.addEventListener("load",()=>{slHome()});
})();
