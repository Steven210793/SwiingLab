
/* SwiingLab — navigation et carnets 2026-11-11. Préserve les stockages existants. */
const slxRead=(key,fallback)=>{try{const v=JSON.parse(localStorage.getItem(key));return v??fallback}catch(e){return fallback}};
const slxWrite=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch(e){alert("Enregistrement impossible. Vérifie l’espace de stockage.");return false}};
const slxBack=(fn,label="Retour")=>'<button class="slBack" onclick="'+fn+'">‹ '+label+'</button>';
const slxTop=(title,fn="slHome()",label="Accueil")=>'<div class="slPageTop">'+slxBack(fn,label)+'<h1>'+safe(title)+'</h1></div>';
const slxMenu=(items)=>'<div class="slTiles">'+items.map(x=>slCard(x[0],x[1],x[2],x[3],!!x[4])).join('')+'</div>';
const slxNum=x=>{if(x===null||x===undefined||String(x).trim()==="")return null;const n=Number(String(x).replace(",","."));return Number.isFinite(n)?n:null};
const slxId=()=>String(Date.now())+'-'+Math.random().toString(36).slice(2,7);
const slxDate=x=>{if(!x)return "—";const m=String(x).match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return m[3]+"/"+m[2]+"/"+m[1];const d=new Date(x);return isNaN(d)?"—":d.toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit",year:"numeric"})};
const slxEmpty='<p class="muted">Aucune donnée enregistrée pour le moment.</p>';
function slxNav(title,back,items){realUI(slxTop(title,back)+slxMenu(items));setActiveTab("accueil")}
slHome=function(){
 realUI('<section class="slWelcome"><span class="slEyebrow">SWIINGLAB · MON ESPACE GOLF</span><div class="slWelcomeHead"><span class="slWelcomeLogo"></span><span><h1>Bienvenue sur le green.</h1><p>Ton golf, tes progrès, à ton rythme.</p></span></div></section>'+
 slxMenu([
  ['◎','Entraînement','Putt Tracker · TrackMan · Parcours','slxTraining()',true],
  ['▣','Compétition','Carnet · Évolution de l’index','slxCompetition()',true],
  ['◯','Mon profil','Profil · Imports · Sauvegarde','profile()',true]
 ]));
 setActiveTab("accueil");
};
function slxTrainingHistory(){
 const h=loadHistory(),pt=ptSessions();
 realUI(slxTop("Historique des séances","slxTraining()","Entraînement")+
 '<h2>Entraînements</h2>'+(h.length?h.slice().reverse().map(s=>'<div class="histItem"><b>'+safe(s.nom||s.exercise||s.id||s.club||"Séance")+'</b><span>'+safe(slxDate(s.date))+'</span></div>').join(''):slxEmpty)+
 '<h2>Putt Tracker</h2>'+(pt.length?pt.slice().reverse().map(s=>'<div class="histItem"><b>'+safe(s.exercise||"Putting")+'</b><span>'+Number(s.made||0)+'/'+Number(s.attempts||0)+'</span></div>').join(''):slxEmpty));
}
function slxCompetition(){
 realUI(slxTop("Compétition","slHome()")+
 '<div class="slTiles">'+slCard('▤','Carnet de compétition','Ajouter et retrouver mes compétitions','slxComps()',true)+'</div>'+
 '<div class="slSectionTitle"><h2>Évolution de mon index</h2></div>'+slCompetitionGraph()+
 '<div class="info"><h3>Enregistrer mon index</h3><div class="field"><label for="slCompetitionDate">Date</label><input id="slCompetitionDate" type="date" value="'+slCompetitionLocalDate()+'"></div>'+
 '<div class="field"><label for="slCompetitionIndex">Index officiel</label><input id="slCompetitionIndex" type="number" min="-10" max="54" step="0.1" placeholder="Ex. : 18.4"></div>'+
 '<button onclick="slxCompetitionSaveIndex()">Enregistrer</button></div>');
 setActiveTab("accueil");
}
function slxCompetitionSaveIndex(){
 try{
  const v=document.getElementById("slCompetitionIndex").value.trim();
  if(!v)throw Error("Renseigne ton index.");
  slCompetitionAddIndex(document.getElementById("slCompetitionDate").value,v);
  slxCompetition();
 }catch(e){alert(e.message)}
}
const slxCompsGet=()=>slxRead("swiinglab_competitions_v1",[]);
function slxComps(){
 const a=slxCompsGet().slice().sort((x,y)=>String(y.date||"").localeCompare(String(x.date||"")));
 realUI(slxTop("Carnet de compétition","slxCompetition()","Compétition")+
 '<button class="primary" onclick="slxCompForm()">＋ Ajouter une compétition</button>'+
 (a.length?a.map(x=>'<div class="histItem" style="padding:9px 12px;min-height:0;gap:8px;margin:5px 0;cursor:pointer" onclick="slxCompForm(decodeURIComponent(\''+encodeURIComponent(x.id)+'\'))"><div style="flex:1;min-width:0"><b style="display:block;font-size:13px;overflow-wrap:anywhere">'+safe(x.name)+'</b><small>'+safe(slxDate(x.date))+'</small></div><div class="r"><b>'+safe(x.gross||"—")+'</b><small>brut</small></div></div>').join(''):slxEmpty));
 setActiveTab("accueil");
}
function slxCompForm(id){
 const e=slxCompsGet().find(x=>x.id===id)||{},fields=[["name","Nom de la compétition","text"],["date","Date","date"],["course","Parcours","text"],["format","Formule de jeu","text"],["gross","Score brut","number"]];
 realUI(slxTop(id?"Modifier une compétition":"Ajouter une compétition","slxComps()","Carnet")+
 '<div class="info"><form id="slxCompForm" onsubmit="slxCompSave(event,\''+(id||"")+'\')">'+fields.map(([key,label,type])=>'<div class="field"><label>'+label+'</label><input name="'+key+'" type="'+type+'" '+(type==="number"?'min="1" step="1"':'')+' value="'+safe(e[key]??(key==="date"?slCompetitionLocalDate():""))+'"></div>').join('')+
 '<button class="primary" type="submit">Enregistrer</button></form>'+(id?'<button class="secondary" onclick="slxCompDelete(\''+id+'\')">Supprimer</button>':'')+'</div>');
}
function slxCompSave(ev,id){
 ev.preventDefault();const f=new FormData(ev.target),r=Object.fromEntries(f.entries());if(!r.name.trim()){alert("Nom de compétition requis");return}
 if(r.place&&r.players&&Number(r.place)>Number(r.players)){alert("La position dépasse le nombre de participants.");return}
 const a=slxCompsGet(),i=a.findIndex(x=>x.id===id);if(i>=0)r={...a[i],...r};r.id=id||slxId();if(i>=0)a[i]=r;else a.push(r);if(slxWrite("swiinglab_competitions_v1",a))slxComps();
}
function slxCompDelete(id){if(!confirm("Supprimer cette compétition ?"))return;slxWrite("swiinglab_competitions_v1",slxCompsGet().filter(x=>x.id!==id));slxComps()}
function slxIndex(){
 const all=slxCompsGet().filter(x=>x.index!==""&&slxNum(x.index)!==null).sort((a,b)=>a.date.localeCompare(b.date)),last=all.at(-1),best=all.length?Math.min(...all.map(x=>slxNum(x.index))):null;
 realUI(slxTop("Suivi de mon index WHS","slxCompetition()","Compétition")+'<div class="statsGrid"><div class="stat">Index actuel<strong>'+(last?safe(last.index):"—")+'</strong></div><div class="stat">Meilleur index<strong>'+(best===null?"—":best)+'</strong></div></div>'+
 '<p class="muted">Évolution interne selon les index saisis dans tes compétitions. L’index officiel reste celui de la FFGolf.</p>'+
 slxWHSChart(all)+(all.length?all.slice().reverse().map(x=>'<div class="histItem"><b>'+safe(slxDate(x.date))+'</b><span>'+safe(x.index)+' · '+safe(x.name)+'</span></div>').join(''):slxEmpty));
}
function slxWHSChart(all){
 const a=all.filter(x=>slxNum(x.index)!==null&&/^\\d{4}-\\d{2}-\\d{2}$/.test(x.date||""));
 if(!a.length)return '<div class="info"><h3>Évolution de l’index WHS</h3><p class="muted">Renseigne ton index après une compétition pour voir le graphique.</p></div>';
 const v=a.map(x=>slxNum(x.index)),lo=Math.floor(Math.min(...v)-1),hi=Math.ceil(Math.max(...v)+1),xp=i=>a.length===1?175:44+270*i/(a.length-1),yp=y=>153-125*(y-lo)/Math.max(1,hi-lo);
 const path=v.map((y,i)=>(i?'L':'M')+xp(i)+' '+yp(y)).join(' ');
 const dots=a.map((q,i)=>'<circle cx="'+xp(i)+'" cy="'+yp(v[i])+'" r="4" fill="#4dc7b4"><title>'+safe(slxDate(q.date))+' : '+safe(q.index)+'</title></circle>').join('');
 return '<div class="info"><h3>Évolution de l’index WHS</h3><svg viewBox="0 0 345 193" role="img" aria-label="Évolution de l’index selon la date" style="width:100%"><line x1="42" y1="22" x2="42" y2="154" stroke="currentColor"/><line x1="42" y1="154" x2="325" y2="154" stroke="currentColor"/><text x="4" y="25" font-size="11" fill="currentColor">'+hi+'</text><text x="4" y="154" font-size="11" fill="currentColor">'+lo+'</text><text x="4" y="12" font-size="10" fill="currentColor">Index</text><path d="'+path+'" stroke="#4dc7b4" stroke-width="2.5" fill="none"/>'+dots+'<text x="45" y="181" font-size="10" fill="currentColor">'+safe(slxDate(a[0].date))+'</text><text x="324" y="191" text-anchor="end" font-size="10" fill="currentColor">'+safe(a[a.length-1].date)+'</text></svg></div>';
}
function slxPalmares(){const a=slxCompsGet(),ranked=a.filter(x=>slxNum(x.place)>0),wins=ranked.filter(x=>Number(x.place)===1).length;
 realUI(slxTop("Mon palmarès","slxCompetition()","Compétition")+'<div class="statsGrid"><div class="stat">Compétitions<strong>'+a.length+'</strong></div><div class="stat">Victoires<strong>'+wins+'</strong></div></div>'+
 (ranked.length?ranked.map(x=>'<div class="histItem"><b>'+safe(x.name)+'</b><span>'+safe(x.place)+'e sur '+safe(x.players||"—")+'</span></div>').join(''):slxEmpty));
}
function slxData(){slxNav("Centre de données","slHome()",[['▥','Mes statistiques','Résultats par source','slxStats()',true],['◎','Mes objectifs','1 à 3 objectifs annuels','slxGoals()',true],['★','Mon Hall of Fame','Records personnels','slxRecords()',true]])}
function slxStats(){
 const real=(realGet().rounds||[]),virt=slVirtualData(),scores=virt.map(x=>slxNum(x.totalScore)).filter(x=>x!==null);
 realUI(slxTop("Mes statistiques","slxData()","Centre de données")+
 '<h2>Parcours sur simulateur</h2><div class="statsGrid"><div class="stat">Parties<strong>'+virt.length+'</strong></div><div class="stat">Score moyen<strong>'+(scores.length?(scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(1):"—")+'</strong></div></div>'+
 '<p class="muted">Les fairways, GIR et putts ne sont calculés que lorsqu’ils sont présents dans les données TrackMan. Aucune donnée manquante n’est inventée.</p>'+
 '<h2>Parcours réels</h2><div class="statsGrid"><div class="stat">Cartes enregistrées<strong>'+real.length+'</strong></div><div class="stat">Compétitions<strong>'+slxCompsGet().length+'</strong></div></div>'+
 slxMenu([['▥','Statistiques TrackMan Practice','Mesures techniques et exercices','progressHub()',true],['▤','Parcours virtuels','Scores des simulateurs','slVirtualHome()',true],['◉','Putting','Précision par distance','puttTrackerHome()',true]]));
}
function slxProgressLine(g){
 const current=slxGoalValue(g),base=slxNum(g.start),target=slxNum(g.target);
 const pct=base!==null&&target!==null&&current!==null&&target!==base?Math.max(0,Math.min(100,Math.round((current-base)/(target-base)*100))):0;
 return '<div style="margin:12px 0"><b>'+safe(g.name)+'</b><div class="muted">'+(current===null?'Aucune donnée':safe(current))+' / objectif '+safe(g.target)+'</div><div class="bar"><i style="width:'+pct+'%"></i></div></div>';
}
function slxGoalValue(g){
 if(g.source==="index"){const a=slxCompsGet().filter(x=>slxNum(x.index)!==null).sort((a,b)=>a.date.localeCompare(b.date));return a.length?slxNum(a.at(-1).index):null}
 if(g.source==="manual")return slxNum(g.current);
 return null;
}
function slxGoals(){
 const y=new Date().getFullYear(),a=slxRead("swiinglab_goals_v1",[]).filter(x=>x.year===y);
 realUI(slxTop("Mes objectifs "+y,"slxData()","Centre de données")+
 (a.length?a.map(g=>'<div class="info">'+slxProgressLine(g)+'<button class="secondary" onclick="slxGoalForm(\''+g.id+'\')">Modifier</button><button class="secondary" onclick="slxGoalDelete(\''+g.id+'\')">Supprimer</button></div>').join(''):slxEmpty)+
 (a.length<3?'<button class="primary" onclick="slxGoalForm()">＋ Ajouter un objectif</button>':'<p class="muted">Maximum : 3 objectifs pour cette année.</p>'));
}
function slxGoalForm(id){
 const a=slxRead("swiinglab_goals_v1",[]),g=a.find(x=>x.id===id)||{};
 realUI(slxTop("Objectif annuel","slxGoals()","Mes objectifs")+'<form id="slxGoalForm" class="info" onsubmit="slxGoalSave(event,\''+(id||"")+'\')">'+
 '<div class="field"><label>Intitulé</label><input name="name" required value="'+safe(g.name||"")+'"></div>'+
 '<div class="field"><label>Source</label><select name="source"><option value="manual" '+(g.source!=="index"?"selected":"")+'>Saisie manuelle</option><option value="index" '+(g.source==="index"?"selected":"")+'>Index des compétitions</option></select></div>'+
 [['start','Valeur de départ'],['current','Valeur actuelle si manuelle'],['target','Objectif']].map(([k,t])=>'<div class="field"><label>'+t+'</label><input type="number" step="0.1" name="'+k+'" value="'+safe(g[k]??"")+'"></div>').join('')+
 '<button class="primary" type="submit">Enregistrer</button></form>');
}
function slxGoalSave(ev,id){
 ev.preventDefault();const f=Object.fromEntries(new FormData(ev.target)),a=slxRead("swiinglab_goals_v1",[]),year=new Date().getFullYear(),i=a.findIndex(x=>x.id===id);
 if(i<0&&a.filter(x=>x.year===year).length>=3)return alert("Maximum trois objectifs.");
 const g={...f,id:id||slxId(),year};if(i>=0)a[i]=g;else a.push(g);
 if(slxWrite("swiinglab_goals_v1",a))slxGoals();
}
function slxGoalDelete(id){if(!confirm("Supprimer cet objectif ?"))return;slxWrite("swiinglab_goals_v1",slxRead("swiinglab_goals_v1",[]).filter(x=>x.id!==id));slxGoals()}
function slxRecords(){
 const comps=slxCompsGet(),real=realGet().rounds||[],virt=slVirtualData(),putts=ptSessions();
 const nums=a=>a.filter(x=>x!==null&&Number.isFinite(x));
 const min=a=>a.length?Math.min(...a):null;
 const ix=min(nums(comps.map(x=>slxNum(x.index))));
 const gross=min(nums(comps.map(x=>slxNum(x.gross))));
 const real18=min(nums(real.filter(x=>(Number(x.count)||x.holes?.length)===18).map(x=>Array.isArray(x.holes)&&x.holes.length===18?x.holes.reduce((v,h)=>v+(slxNum(h.shots)??0),0):null)));
 const virt18=min(nums(virt.filter(x=>Number(x.holeCount)===18).map(x=>slxNum(x.totalScore))));
 const streak=Math.max(0,...putts.map(x=>slxNum(x.maxStreak)||0));
 const records=slxRead("swiinglab_records_v1",[]);
 const info=[["Meilleur index compétition",ix],["Meilleur brut compétition",gross],["Meilleur score réel · 18 trous",real18],["Meilleur score simulateur · 18 trous",virt18],["Plus longue série de putts réussis",streak||null]];
 realUI(slxTop("Mon Hall of Fame","slxData()","Centre de données")+
 '<div class="statsGrid">'+info.map(([name,v])=>'<div class="stat">'+safe(name)+'<strong>'+(v===null?"—":safe(v))+'</strong></div>').join('')+'</div>'+
 '<p class="muted">Records séparés par source. Les cartes 9 trous ne sont pas comparées aux cartes 18 trous. Aucune mesure manquante n’est estimée.</p>'+
 
 '');
}
function slxRecordAdd(){const name=prompt("Exploit personnel (eagle, trou en un…)");if(!name||!name.trim())return;const a=slxRead("swiinglab_records_v1",[]);a.push({id:slxId(),name:name.trim(),date:new Date().toISOString().slice(0,10)});slxWrite("swiinglab_records_v1",a);slxRecords()}
function slxBagHome(){
 slxNav("Mon sac","profile()",[
  ['◉','Mes clubs','Têtes, shafts et distances au carry','slxClubs()',true]
 ]);
}
const slxClubsGet=(persistMigration=true)=>{
 const existing=slxRead("swiinglab_clubs_v1",[]);
 if(Array.isArray(existing)&&existing.length)return existing;
 if(localStorage.getItem("swiinglab_clubs_migrated_v1"))return [];
 const legacy=loadBag(),out=Object.entries(legacy).filter(([k,v])=>v&&v.checked).map(([type,v])=>({
  id:slxId(),type,brand:"",model:"",shaft:"",flex:"",loft:"",lie:"",grip:"",
  // Ne jamais considérer automatiquement une distance totale comme un carry.
  carry:v.basis==="Total"?"":(slxNum(v.distance)??"")
 }));
 if(!persistMigration)return out;
 if(out.length&&!slxWrite("swiinglab_clubs_v1",out))return out;
 try{localStorage.setItem("swiinglab_clubs_migrated_v1","1")}catch(e){}
 return out;
};
const slxClubEquipment=[
 {clubs:["Driver"], head:"Callaway GBB Epic", headSpec:"Loft 10,5°", shaft:"Mitsubishi Chemical AV Series 65", shaftSpec:"Flex S"},
 {clubs:["Bois 3"], head:"Callaway GBB Epic", headSpec:"Loft 15°", shaft:"Fujikura Pro 72", shaftSpec:"Flex S"},
 {clubs:["Hybride 3"], head:"Callaway Epic", headSpec:"Loft 20°"},
 {clubs:["Fer 4","Fer 5","Fer 6","Fer 7","Fer 8","Fer 9","PW"], head:"Titleist T150 forgés", shaft:"KBS Tour Lite", shaftSpec:"Flex Stiff"},
 {clubs:["Wedge 50°","Wedge 54°","Wedge 60°"], head:"Titleist Vokey Design SM8", shaft:"Wedge Flex", shaftSpec:"Modèle non renseigné"},
 {clubs:["Putter"], head:"Titleist Scotty Cameron Studio Steel Catalina", headSpec:"34 pouces · Loft 3,5° · Lie 69°"}
];
function slxClubs(){
 const fmt=value=>{const n=slxNum(value);return n!==null&&n>0?slPracticeNumber.format(n)+" m":"—"};
 const refs=new Map();
 for(const club of slxClubsGet(false)){
  const name=slPracticeClub(club.type),carry=slxNum(club.carry);
  if(name&&carry>0&&!refs.has(name))refs.set(name,carry);
 }
 const carryFor=club=>{
  if(club==="Putter")return '<span class="muted" aria-label="Sans objet">—</span>';
  const type=club.replace(/^Wedge /,""), value=fmt(refs.get(type));
  const split=Object.hasOwn(slxPartialWedgeCarry,type);
  if(!split)return safe(value);
  const ref=slxPartialWedgeCarry[type],three=fmt(ref.threeQuarter),half=fmt(ref.half);
  return '<strong>'+safe(value)+'</strong><small class="muted" style="display:block;margin-top:3px">¾ : '+safe(three)+'<br>½ : '+safe(half)+'</small>';
 };
 const detail=(main,sub)=>main?'<strong>'+safe(main)+'</strong>'+(sub?'<small class="muted" style="display:block;margin-top:3px">'+safe(sub)+'</small>':''):'<span class="muted">—</span>';
 const cell='padding:9px 5px;text-align:left;vertical-align:middle;border-bottom:1px solid rgba(255,255,255,.12);overflow-wrap:break-word';
 const rows=slxClubEquipment.map(({clubs,head,headSpec,shaft,shaftSpec})=>'<tbody>'+clubs.map((club,i)=>
  '<tr><th scope="row" style="'+cell+'">'+safe(club)+'</th>'+
  (i===0?'<td rowspan="'+clubs.length+'" style="'+cell+'">'+detail(head,headSpec)+'</td><td rowspan="'+clubs.length+'" style="'+cell+'">'+detail(shaft,shaftSpec)+'</td>':'')+
  '<td data-club-carry="'+safe(club)+'" style="'+cell+';white-space:nowrap">'+carryFor(club)+'</td></tr>'
 ).join('')+'</tbody>').join('');
 realUI(slxTop("Mes clubs","slxBagHome()","Mon sac")+
 '<section class="info" aria-labelledby="slClubEquipmentTitle"><h3 id="slClubEquipmentTitle">Composition du sac</h3>'+
 '<div style="overflow-x:auto"><table id="slClubEquipment" style="width:100%;border-collapse:collapse;font-size:.81rem;line-height:1.35"><thead><tr>'+
 '<th scope="col" style="'+cell+';width:19%">Club</th><th scope="col" style="'+cell+';width:33%">Tête</th><th scope="col" style="'+cell+';width:30%">Shaft</th><th scope="col" style="'+cell+';width:18%">Carry</th>'+
 '</tr></thead>'+rows+'</table></div><p class="muted">Distances de référence en mètres. Pour les wedges, le plein swing est indiqué en premier. Un tiret indique une donnée non renseignée ou non applicable.</p></section>');
}
// Carries de référence fournis par Steven. Ils ne sont ni éditables ni écrasés par les imports.
const slxPartialWedgeCarry={
 "60°":{threeQuarter:null,half:null},
 "54°":{threeQuarter:null,half:null},
 "50°":{threeQuarter:null,half:null}
};
const slxMaintGet=()=>slxRead("swiinglab_maintenance_v1",[]);
function slxMaintenance(){
 const a=slxMaintGet();
 realUI(slxTop("Carnet d’entretien","slxBagHome()","Mon sac")+'<button class="primary" onclick="slxMaintForm()">＋ Ajouter une intervention</button>'+
 (a.length?a.slice().reverse().map(x=>'<div class="menuCard" onclick="slxMaintForm(\''+x.id+'\')"><b>'+safe(x.club)+' · '+safe(x.action)+'</b><span class="muted">'+safe(slxDate(x.date))+'</span></div>').join(''):slxEmpty));
}
function slxMaintForm(id){const x=slxMaintGet().find(v=>v.id===id)||{},a=slxClubsGet();
 realUI(slxTop("Intervention","slxMaintenance()","Entretien")+'<form class="info" onsubmit="slxMaintSave(event,\''+(id||"")+'\')">'+
 '<div class="field"><label>Club</label><select name="club">'+a.map(v=>'<option '+(x.club===v.type?"selected":"")+'>'+safe(v.type)+'</option>').join('')+'</select></div>'+
 [['date','Date','date'],['action','Intervention','text'],['notes','Notes','text'],['cost','Coût facultatif (€)','number']].map(([k,l,t])=>'<div class="field"><label>'+l+'</label><input name="'+k+'" type="'+t+'" '+(t==="number"?'min="0" step="0.01"':'')+' value="'+safe(x[k]||"")+'"></div>').join('')+
 '<button class="primary" type="submit">Enregistrer</button></form>');
}
function slxMaintSave(ev,id){ev.preventDefault();const r=Object.fromEntries(new FormData(ev.target)),a=slxMaintGet(),i=a.findIndex(x=>x.id===id);r.id=id||slxId();if(i>=0)a[i]=r;else a.push(r);if(slxWrite("swiinglab_maintenance_v1",a))slxMaintenance()}
function slxCourses(){
 const db=realGet(),rounds=db.rounds||[],additional=slxRead("swiinglab_courses_v1",[]),names=[...new Set([...rounds.map(r=>String(r.golf||r.course||"").trim()),...additional.map(x=>x.name)].filter(Boolean))].sort((a,b)=>a.localeCompare(b,"fr"));
 realUI(slxTop("Mes parcours","slHome()")+'<button class="primary" onclick="slxCourseAdd()">＋ Ajouter un golf joué</button>'+
 (names.length?names.map(n=>'<div class="menuCard" onclick="slxCourseView(decodeURIComponent(\''+slxSafeURIComponent(n)+'\'))"><b>'+safe(n)+'</b><span class="muted">'+rounds.filter(r=>(r.golf||r.course)===n).length+' carte(s) réelle(s)</span></div>').join(''):slxEmpty)+
 '<button class="secondary" onclick="slRealHome()">Mes cartes de parties réelles</button>');
}
function slxCourseAdd(){const name=prompt("Nom du golf joué");if(!name||!name.trim())return;const a=slxRead("swiinglab_courses_v1",[]);if(!a.some(x=>x.name.toLowerCase()===name.trim().toLowerCase()))a.push({name:name.trim(),date:new Date().toISOString().slice(0,10)});slxWrite("swiinglab_courses_v1",a);slxCourses()}
function slxCourseView(name){const x=slxRead("swiinglab_courses_meta_v1",{}),m=x[name]||{};
 realUI(slxTop(name,"slxCourses()","Mes parcours")+'<div class="info"><div class="field"><label>Pays / localisation</label><input id="slxCourseCountry" value="'+safe(m.country||"")+'"></div><div class="field"><label>Note personnelle sur 10</label><input id="slxCourseRating" type="number" min="0" max="10" value="'+safe(m.rating||"")+'"></div><div class="field"><label>Commentaires</label><textarea id="slxCourseNotes">'+safe(m.notes||"")+'</textarea></div><button class="primary" onclick="slxCourseSave(decodeURIComponent(\''+slxSafeURIComponent(name)+'\'))">Enregistrer</button></div>')}
function slxCourseSave(name){const d=slxRead("swiinglab_courses_meta_v1",{});d[name]={country:document.getElementById("slxCourseCountry").value,rating:document.getElementById("slxCourseRating").value,notes:document.getElementById("slxCourseNotes").value};if(slxWrite("swiinglab_courses_meta_v1",d))slxCourses()}
profile=function(){
 slxNav("Mon profil","slHome()",[
  ['◯','Profil','Nom et index','slxPlayer()',true],
  ['◉','Mon sac','Clubs · Distances','slxBagHome()',true],
  ['↥','TrackMan','Importer / exporter JSON','slxImport()',true],
  ['▣','Sauvegarde','Sauvegarde complète et restauration','slxBackup()',true],
  ['◎','Ma collection de balles','Balles logotées et doubles','slxCollection()',true],
  ['↗','Partager','SMS, WhatsApp…','shareApp()',true]
 ]);
 const el=document.getElementById('screen');
 if(el){
  el.insertAdjacentHTML('afterbegin','<p class="muted" style="text-align:center;margin:4px 0 14px">Version '+slxAppVersion+' · '+slxDate(slxAppVersionDate)+'</p>');
  el.insertAdjacentHTML('beforeend','<p class="muted" id="shareNote" role="status"></p>');
 }
};
function slxPlayer(){const p=loadProfile();
 realUI(slxTop("Profil du joueur","profile()","Mon profil")+'<p class="muted">SwiingLab · '+slxAppVersion+' · Mise à jour du '+slxAppVersionDate+'</p>'+'<form class="info" onsubmit="slxSavePlayer(event)"><div class="field"><label>Nom</label><input name="name" value="'+safe(p.name||"")+'"></div><div class="field"><label>Index de golf</label><input name="index" value="'+safe(p.index||"")+'"></div><button class="primary" type="submit">Sauvegarder</button></form>');
}
function slxSavePlayer(ev){ev.preventDefault();if(slxWrite("mag_profile",Object.fromEntries(new FormData(ev.target)))){alert("Profil sauvegardé.");profile()}}
function slxImport(){realUI(slxTop("TrackMan — Importation JSON","profile()","Mon profil")+'<div class="info"><h3>Importer des données</h3>'+slPracticeImportFields(false)+'<p class="muted">'+tmData().reduce((a,x)=>a+(x.shots||[]).length,0)+' coups TrackMan enregistrés.</p><button class="secondary" onclick="tmExport()">Exporter mes données TrackMan</button></div>')}
function slxBackup(){realUI(slxTop("Sauvegarde complète","profile()","Mon profil")+'<div class="info"><button class="primary" onclick="tmBackup()">Télécharger / partager ma sauvegarde</button><div class="field"><label>Restaurer une sauvegarde</label><input type="file" accept=".json,application/json" onchange="tmRestore(this)"></div></div>')}
function slxSafeURIComponent(value){return encodeURIComponent(value).replace(/'/g,'%27')}
function slxPassport(){
 const names=[...new Set([...(realGet().rounds||[]).map(x=>x.golf||x.course),...slxRead("swiinglab_courses_v1",[]).map(x=>x.name)].filter(Boolean))],meta=slxRead("swiinglab_courses_meta_v1",{}),countries=[...new Set(names.map(n=>meta[n]?.country).filter(Boolean))];
 realUI(slxTop("Mon passeport golf","profile()","Mon profil")+'<div class="statsGrid"><div class="stat">Parcours découverts<strong>'+names.length+'</strong></div><div class="stat">Pays renseignés<strong>'+countries.length+'</strong></div></div>'+
 (names.length?names.map(n=>'<div class="histItem"><b>'+safe(meta[n]?.displayName||n)+'</b><span>'+safe(meta[n]?.country||"Pays à préciser")+' <button class="secondary" onclick="slxPassportEdit(decodeURIComponent(\''+slxSafeURIComponent(n)+'\'))">Modifier</button></span></div>').join(''):slxEmpty));
}
function slxPassportEdit(name){
 const meta=slxRead("swiinglab_courses_meta_v1",{}),m=meta[name]||{};
 realUI(slxTop("Modifier le parcours","slxPassport()","Mon passeport golf")+'<form class="info" onsubmit="slxPassportSave(event,decodeURIComponent(\''+slxSafeURIComponent(name)+'\'))"><div class="field"><label>Nom du golf</label><input name="displayName" required value="'+safe(m.displayName||name)+'"></div><div class="field"><label>Pays</label><input name="country" value="'+safe(m.country||"")+'"></div><button class="primary" type="submit">Enregistrer</button></form>');
}
function slxPassportSave(ev,name){
 ev.preventDefault();const f=new FormData(ev.target),d=slxRead("swiinglab_courses_meta_v1",{});
 d[name]={...(d[name]||{}),displayName:String(f.get("displayName")||"").trim(),country:String(f.get("country")||"").trim()};
 if(slxWrite("swiinglab_courses_meta_v1",d))slxPassport();
}
function slxYears(){
 const a=slxRead("swiinglab_wrapped_v1",[]);
 realUI(slxTop("Mes années golf","profile()","Mon profil")+
 (a.length?a.slice().reverse().map(x=>'<div class="menuCard" onclick="slxYearView('+x.year+')"><b>Golf Wrapped '+x.year+'</b><span class="muted">Bilan archivé</span></div>').join(''):slxEmpty));
}
function slxYearView(year){const d=slxRead("swiinglab_wrapped_v1",[]).find(x=>x.year===year);if(!d)return;
 realUI(slxTop("Golf Wrapped "+year,"slxYears()","Mes années golf")+'<div class="statsGrid"><div class="stat">Parties réelles<strong>'+d.real+'</strong></div><div class="stat">Parcours virtuels<strong>'+d.virtual+'</strong></div><div class="stat">Compétitions<strong>'+d.comps+'</strong></div><div class="stat">Parcours différents<strong>'+d.courses+'</strong></div></div>');
}
function slxWrappedCheck(){
 const now=new Date(),year=now.getFullYear(),date=now.getMonth()===11&&now.getDate()===31&&now.getHours()>=17;
 if(!date)return;const a=slxRead("swiinglab_wrapped_v1",[]);if(a.some(x=>x.year===year))return;
 const real=(realGet().rounds||[]).filter(x=>String(x.date||"").startsWith(year)),virt=slVirtualData().filter(x=>String(x.date||"").startsWith(year)),comps=slxCompsGet().filter(x=>String(x.date||"").startsWith(year));
 a.push({year,real:real.length,virtual:virt.length,comps:comps.length,courses:new Set(real.map(x=>x.golf||x.course).filter(Boolean)).size});
 if(slxWrite("swiinglab_wrapped_v1",a))setTimeout(()=>{if(confirm("Ton Golf Wrapped "+year+" est prêt ! Le consulter ?"))slxYearView(year)},150);
}
const slxCollectionGet=()=>{slxSeedBalls();return slxRead("swiinglab_ball_collection_v1",[])};
function slxCollection(){
 const a=slxCollectionGet().slice().sort((x,y)=>x.name.localeCompare(y.name,"fr"));
 realUI(slxTop("Ma collection de balles","profile()","Mon profil")+'<button class="primary" onclick="slxBallAdd()">＋ Ajouter une balle logotée</button>'+
 (a.length?a.map(x=>'<button class="histItem" style="width:100%;text-align:left;background:transparent;color:inherit;border:0;cursor:pointer;display:flex;align-items:center" onclick="slxBallSheet(decodeURIComponent(\''+encodeURIComponent(x.id)+'\'))"><b>'+safe(x.name)+'</b><span>'+("★".repeat(Math.min(30,Number(x.extra)||0))||"—")+'</span></button>').join(''):slxEmpty)+
 '<p class="muted">Une étoile = une balle supplémentaire disponible pour échange.</p>');
}
function slxBallAdd(){
 const name=prompt("Nom du golf ou logo");if(!name||!name.trim())return;
 const extra=prompt("Nombre d’exemplaires en supplément (0 si aucun)","0");if(extra===null||!Number.isInteger(Number(extra))||Number(extra)<0)return alert("Nombre invalide");
 const a=slxCollectionGet(),id=slxId();a.push({id,name:name.trim(),extra:Number(extra),country:""});
 if(slxWrite("swiinglab_ball_collection_v1",a))slxBallSheet(id);
}
function slxBallSheet(id){
 const x=slxCollectionGet().find(v=>v.id===id);if(!x)return;
 const ident=encodeURIComponent(id);
 realUI(slxTop("Fiche de balle","slxCollection()","Collection")+
 '<form class="info" onsubmit="slxBallSave(event,decodeURIComponent(\''+ident+'\'))">'+
 (x.photo?'<img src="'+safe(x.photo)+'" alt="Photo de la balle" style="width:100%;max-height:280px;object-fit:contain;border-radius:12px;margin-bottom:12px">':'<p class="muted">Aucune photo enregistrée.</p>')+
 '<div class="field"><label>Prendre une photo</label><input type="file" accept="image/*" capture="environment" onchange="slxBallCapture(this,decodeURIComponent(\''+ident+'\'))"></div>'+
 '<div class="field"><label>Nom</label><input name="name" required value="'+safe(x.name)+'"></div>'+
 '<div class="field"><label>Pays</label><input name="country" value="'+safe(x.country||"")+'"></div>'+
 '<div class="field"><label>Balles supplémentaires (étoiles)</label><input name="extra" type="number" min="0" step="1" value="'+Number(x.extra||0)+'"></div>'+
 '<button class="primary" type="submit">Enregistrer</button></form>');
}
function slxBallCapture(input,id){
 const file=input.files&&input.files[0];if(!file)return;
 const img=new Image(),url=URL.createObjectURL(file);
 img.onload=()=>{
  const canvas=document.createElement("canvas"),scale=Math.min(1,850/Math.max(img.width,img.height));
  canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
  canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);URL.revokeObjectURL(url);
  const photo=canvas.toDataURL("image/jpeg",0.6),a=slxCollectionGet(),ball=a.find(x=>x.id===id);
  if(ball){ball.photo=photo;if(slxWrite("swiinglab_ball_collection_v1",a))slxBallSheet(id)}
 };
 img.onerror=()=>{URL.revokeObjectURL(url);alert("Impossible de lire cette photo.")};img.src=url;
}
function slxBallSave(ev,id){
 ev.preventDefault();const f=new FormData(ev.target),a=slxCollectionGet(),ball=a.find(x=>x.id===id);
 if(!ball)return;const extra=Number(f.get("extra"));if(!Number.isInteger(extra)||extra<0)return alert("Nombre de balles invalide.");
 ball.name=String(f.get("name")||"").trim();ball.country=String(f.get("country")||"").trim();ball.extra=extra;
 if(!ball.name)return alert("Nom requis.");if(slxWrite("swiinglab_ball_collection_v1",a))slxBallSheet(id);
}
/* Putt Tracker : graphe par distance et septième exercice libre, sans altérer les six précédents. */
let slxPuttRange="max";
function slxPuttingRows(){
 const now=Date.now(),cut=slxPuttRange==="max"?0:now-(slxPuttRange==="3m"?90:30)*86400000;
 const rows=[];
 for(const x of ptSessions()){
  const time=Date.parse(x.date||"");
  if(!Number.isFinite(time)||time<cut)continue;
  const d=slxNum(x.distance),a=slxNum(x.attempts),m=slxNum(x.made);
  if(d>0&&Number.isInteger(a)&&a>0&&Number.isInteger(m)&&m>=0&&m<=a){rows.push({distance:d,attempts:a,made:m});continue}
  if(!Array.isArray(x.results)||!x.results.every(v=>typeof v==="boolean"))continue;
  const distances=x.exerciseId==="circle"?x.results.map(()=>1):x.exerciseId==="pressure"?x.results.map(()=>1.5):x.exerciseId==="369"?x.results.map((_,i)=>[3,6,9][Math.floor((i%9)/3)]):[];
  distances.forEach((distance,i)=>rows.push({distance,attempts:1,made:x.results[i]?1:0}));
 }
 return rows;
}
function slxPuttGraph(){
 const rows=slxPuttingRows(),distances=[...new Set([1,2,3,5,8,...rows.map(x=>x.distance)])].sort((a,b)=>a-b),buttons=[["max","Max"],["3m","3 mois"],["1m","1 mois"]].map(([value,label])=>'<button class="secondary" style="'+(slxPuttRange===value?'border-color:var(--gold);':'')+'" onclick="slxPuttRange=\''+value+'\';puttTrackerHome()">'+label+'</button>').join('');
 return '<div class="info"><h3>Précision au putting</h3><div style="display:flex;gap:8px;margin-bottom:16px">'+buttons+'</div>'+
 distances.map(d=>{const v=rows.filter(x=>Number(x.distance)===d),a=v.reduce((n,x)=>n+Number(x.attempts),0),m=v.reduce((n,x)=>n+Number(x.made),0),pct=a?Math.round(100*m/a):null;return '<div style="margin:12px 0"><div style="display:flex;justify-content:space-between"><b>'+d+' m</b><span>'+(pct===null?'Aucune donnée':pct+' %')+'</span></div><div class="bar"><i style="width:'+(pct||0)+'%"></i></div></div>'}).join('')+
 '<p class="muted">Uniquement les séries où distance, nombre tenté et réussite sont connus.</p></div>';
}
puttTrackerHome=function(){
 realUI(slxTop("Putt Tracker","slxTraining()","Entraînement")+slxPuttGraph()+
 slxMenu([['◎','Mes entraînements','7 exercices disponibles','ptList()',true],['▤','Historique','Séances enregistrées','ptHistory()',true],['↗','Progression','Statistiques des exercices','ptStats()',true]]));
};
function slxPuttFree(){
 realUI(slxTop("Entraînement libre","puttTrackerHome()","Putt Tracker")+'<form class="info" onsubmit="slxPuttFreeSave(event)">'+
 '<div class="field"><label>Distance (m)</label><input name="distance" type="number" min="0.1" step="0.1" value="1" required></div>'+
 '<div class="field"><label>Nombre de balles jouées</label><input name="attempts" type="number" min="1" step="1" value="5" required></div>'+
 '<div class="field"><label>Putts réussis à la fin de la série</label><input name="made" type="number" min="0" step="1" value="0" required></div>'+
 '<button class="primary" type="submit">Valider le résultat</button></form>');
}
function slxPuttFreeSave(ev){
 ev.preventDefault();const x=Object.fromEntries(new FormData(ev.target)),attempts=Number(x.attempts),made=Number(x.made),distance=Number(x.distance);
 if(!Number.isInteger(attempts)||attempts<1||!Number.isInteger(made)||made<0||made>attempts||!Number.isFinite(distance)||distance<=0)return alert("Vérifie le nombre de putts et la distance.");
 const a=ptSessions();a.push({id:slxId(),date:new Date().toISOString(),exerciseId:"free",exercise:"Entraînement libre",distance,attempts,made,maxStreak:0});
 if(slxWrite(PT_STORE,a)){alert(made+" putts réussis sur "+attempts+" à "+distance+" m.");slxPuttFree()}
}

/* L'entraînement libre est la septième tuile au-dessous des six précédentes. */
const slxOriginalPtList=ptList;
ptList=function(){
 slxOriginalPtList();
 const area=document.querySelector("#screen .slTiles");
 if(area)area.insertAdjacentHTML("afterbegin",slCard("＋","Entraînement libre","Distance et nombre de balles au choix","slxPuttFree()",true));
};
let slxFreeDraft=null;
slxPuttFree=function(){
 slxFreeDraft=null;
 realUI(slxTop("Entraînement libre","ptList()","Mes entraînements")+
 '<form class="info" onsubmit="slxPuttFreeStart(event)">'+
 '<div class="field"><label>Distance (m)</label><input name="distance" type="number" min="0.1" step="0.1" value="1" required></div>'+
 '<div class="field"><label>Nombre de balles</label><input name="attempts" type="number" min="1" step="1" value="5" required></div>'+
 '<button class="primary" type="submit">Commencer</button></form>');
};
function slxPuttFreeStart(ev){
 ev.preventDefault();const f=new FormData(ev.target),distance=Number(f.get("distance")),attempts=Number(f.get("attempts"));
 if(!Number.isFinite(distance)||distance<=0||!Number.isInteger(attempts)||attempts<1)return alert("Distance ou nombre de balles incorrect.");
 slxFreeDraft={distance,attempts};
 realUI(slxTop("Résultat de la série","slxPuttFree()","Entraînement libre")+
 '<div class="info"><p>'+attempts+' balles à '+distance+' m.</p><form onsubmit="slxPuttFreeSave(event)">'+
 '<div class="field"><label>Combien de putts réussis ?</label><input name="made" type="number" min="0" max="'+attempts+'" step="1" required></div>'+
 '<button class="primary" type="submit">Valider la série</button></form></div>');
}
slxPuttFreeSave=function(ev){
 ev.preventDefault();if(!slxFreeDraft)return slxPuttFree();
 const {distance,attempts}=slxFreeDraft,made=Number(new FormData(ev.target).get("made"));
 if(!Number.isInteger(made)||made<0||made>attempts)return alert("Nombre de putts incorrect.");
 const a=ptSessions();a.push({id:slxId(),date:new Date().toISOString(),exerciseId:"free",exercise:"Entraînement libre",distance,attempts,made,maxStreak:0});
 if(slxWrite(PT_STORE,a)){slxFreeDraft=null;alert(made+" putts réussis sur "+attempts+" à "+distance+" m.");puttTrackerHome()}
};

/* Compléments : évolution mensuelle des scores et archivage annuel différé. */
function slxMonthlyScoreChart(){
 const games=slVirtualData().filter(x=>/^\d{4}-\d{2}/.test(String(x.date||""))&&slxNum(x.totalScore)!==null);
 const grouped=new Map();
 games.forEach(x=>{const k=String(x.date).slice(0,7),a=grouped.get(k)||[];a.push(slxNum(x.totalScore));grouped.set(k,a)});
 const points=[...grouped].sort((a,b)=>a[0].localeCompare(b[0])).slice(-12).map(([k,a])=>({k,y:a.reduce((u,v)=>u+v,0)/a.length,n:a.length}));
 if(!points.length)return '<p class="muted">Le graphique apparaîtra après l\'importation d\'une partie TrackMan avec un score.</p>';
 const low=Math.floor(Math.min(...points.map(x=>x.y))-2),high=Math.ceil(Math.max(...points.map(x=>x.y))+2),span=Math.max(1,high-low);
 return '<div class="info"><h3>Évolution du score moyen — simulateur</h3><div style="overflow-x:auto"><svg viewBox="0 0 330 180" role="img" aria-label="Courbe des scores moyens par mois" style="width:100%;min-width:260px;max-width:650px">'+
 '<line x1="35" y1="15" x2="35" y2="145" stroke="currentColor" opacity=".4"/><line x1="35" y1="145" x2="320" y2="145" stroke="currentColor" opacity=".4"/>'+
 '<text x="5" y="20" font-size="11" fill="currentColor">'+high+'</text><text x="5" y="145" font-size="11" fill="currentColor">'+low+'</text>'+
 '<polyline fill="none" stroke="#1ca478" stroke-width="3" points="'+points.map((p,i)=>(35+i*285/Math.max(1,points.length-1))+','+(145-125*(p.y-low)/span)).join(' ')+'"/>'+
 points.map((p,i)=>{const x=35+i*285/Math.max(1,points.length-1),y=145-125*(p.y-low)/span;return '<circle cx="'+x+'" cy="'+y+'" r="4" fill="#1ca478"><title>'+safe(p.k)+' : '+p.y.toFixed(1)+' coups ('+p.n+' partie(s))</title></circle>'+(i===0||i===points.length-1?'<text x="'+x+'" y="166" font-size="10" text-anchor="middle" fill="currentColor">'+safe(p.k.slice(2))+'</text>':'')}).join('')+
 '</svg></div><p class="muted">Moyennes mensuelles calculées uniquement à partir des scores enregistrés sur simulateur.</p></div>';
}
const slxOldStats=slxStats;
slxStats=function(){
 slxOldStats();
 document.querySelector("#screen")?.insertAdjacentHTML("beforeend",slxMonthlyScoreChart());
};
slxWrappedCheck=function(){
 const now=new Date(),year=now.getFullYear();
 const due=now.getMonth()===11&&now.getDate()===31&&now.getHours()>=17;
 const years=new Set();
 for(const x of (realGet().rounds||[]).concat(slVirtualData(),slxCompsGet())){
  const d=String(x.date||"");if(/^\d{4}/.test(d))years.add(Number(d.slice(0,4)));
 }
 if(due)years.add(year);
 const a=slxRead("swiinglab_wrapped_v1",[]);
 let changed=false,currentCreated=false;
 [...years].sort((x,y)=>x-y).forEach(y=>{
  if(y>year||(y===year&&!due)||a.some(x=>x.year===y))return;
  const real=(realGet().rounds||[]).filter(x=>String(x.date||"").startsWith(y));
  const virt=slVirtualData().filter(x=>String(x.date||"").startsWith(y));
  const comps=slxCompsGet().filter(x=>String(x.date||"").startsWith(y));
  a.push({year:y,real:real.length,virtual:virt.length,comps:comps.length,courses:new Set(real.map(x=>x.golf||x.course).filter(Boolean)).size});
  changed=true;if(y===year)currentCreated=true;
 });
 if(changed&&slxWrite("swiinglab_wrapped_v1",a)&&currentCreated){
  setTimeout(()=>{if(confirm("Ton Golf Wrapped "+year+" est prêt ! Le consulter ?"))slxYearView(year)},150);
 }
};

/* SwiingLab V1.0.0 — 12/11/2026. Catalogue de départ : n'écrase jamais la collection locale existante. */
const slxAppVersion="V3.0";
const slxAppVersionDate="2026-12-26";
const slxInitialBalls=[["Bassin Bleu Golf — La Réunion",1],["Bussy-Saint-Georges",3],["Castillo de Gorraiz Golf Club",0],["Dinard Golf",0],["Disneyland Paris — édition 1",0],["Disneyland Paris — édition 2",0],["Domont Montmorency",0],["Eurodisney",0],["Golf de Disneyland",0],["Golf de Saint-Cast — Centenaire",0],["Golf de Saint-Cast — Classique",0],["Golf de Sainte-Maxime",0],["Golf de Seignosse",0],["Golf de Saly",0],["Golf des Gets",0],["Golf du Gouverneur",0],["Golf du Pic Saint-Loup",0],["Golf de Villacoublay",0],["Golf Club de Hossegor La Ferrière",0],["Golf Club Lyon-Salvagny",0],["Golf de Saint-Donat",0],["Hua Hin Golf Club",2],["Koh Samui Golf Club",2],["Les Ormes Golf & Resort",0],["Loch Palm Golf Club",2],["Malaisie",2],["Niagara Falls",0],["Old Course Cannes Golf Links — blanc",0],["Old Course Cannes Golf Links — orange",0],["Old Course Cannes Golf Links — rose",0],["Old Course Cannes Golf Links — rouge",0],["Old Course Cannes Golf Links — vert",0],["Oliva Nova Golf Club",1],["Pérou",0],["PGA Riviera Maya",0],["Red Mountain Golf Club",2],["Ryder Cup 2023 — Marco Simone",0],["Saint Andrews",0],["Saint-Malo Golf Resort",0],["Southwood G.C.",0],["TaylorMade TP5 — Halloween",0],["TaylorMade TP5 — Piment",0],["TaylorMade TP5 — Cornichon",0],["TaylorMade TP5 — Tacos",0],["TaylorMade TP5 — Dés de casino",0],["TaylorMade TP5 — Fléchettes",0],["TaylorMade TP5 — Pêches",0],["TaylorMade TP5 — Tête de dragon",0]];
function slxSeedBalls(){
 const key="swiinglab_ball_collection_v1",stored=localStorage.getItem(key);
 const a=slxRead(key,[]);if(!Array.isArray(a))return;
 const norm=x=>String(x||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
 let changed=stored===null;
 for(const [name,extra] of slxInitialBalls){
  if(a.some(x=>norm(x.name)===norm(name)))continue;
  a.push({id:"initial-ball-"+String(a.length+1).padStart(2,"0"),name,extra});changed=true;
 }
 if(changed)slxWrite(key,a);
}
slxSeedBalls();


/* Données initiales du 12 novembre 2026 : aucune partie existante n'est remplacée. */
const slxInitialComps2026=[["Coupe du Directeur","2026-10-04","La Jonchère","Blancs",93],["Départ Florence – Coupe du perso","2022-09-03","La Jonchère","Blancs",95],["Heritage World Cup","2022-04-03","La Jonchère","Blancs",84],["Coupe du Président","2021-06-26","La Jonchère","Blancs",82],["Grand Trophée LIONS","2021-05-30","La Jonchère","Jaunes",81],["Championnat du club","2021-05-09","La Jonchère","Jaunes",87],["Classement Galette des Rois","2019-01-06","Les Cerfs","Jaunes",99],["Classement dimanche 04 novembre 2018","2018-11-04","Hyverneaux-Corbuches","Jaunes",94],["Coupe USCL","2013-10-27","Hyverneaux-Corbuches","Jaunes",85]];
function slxSeedComps2026(){
 try{
  const key="swiinglab_competitions_v1",rows=slxCompsGet();if(!Array.isArray(rows))return;
  let changed=false;
  const norm=x=>String(x||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
  for(const [name,date,course,tees,sba] of slxInitialComps2026){
   if(rows.some(x=>x.date===date&&norm(x.name)===norm(name)))continue;
   rows.push({id:"ffgolf-"+date+"-"+norm(name),name,date,course,format:"Stableford · "+tees,gross:"",net:"",place:"",players:"",index:"",sba,source:"Capture FFGolf"});
   changed=true;
  }
  if(changed)slxWrite(key,rows);
 }catch(e){console.warn("Compétitions non importées",e)}
}
const slxInitialFreeRounds2026=[["Lyon Salvagny Golf Club","Les Étangs","2026-09-14",[4,4,5,4,3,5,3,4,4,5,4,4,4,3,5,4,3,4],[6,5,5,4,6,6,3,5,4,5,5,5,7,4,6,4,4,4],[11,7,17,1,15,5,13,3,9,10,4,14,2,8,16,18,6,12]],["Golf de Saint-Cast Côte d'Émeraude","Links 1926","2026-08-17",[5,3,4,3,4,4,4,4,4,3,4,3,4,4,5,4,4,3],[7,3,4,4,4,4,4,4,4,4,4,5,4,5,5,4,5,3],[10,16,4,18,2,14,8,6,12,17,13,15,11,1,3,5,7,9]]];
function slxSeedFreeRounds2026(){
 try{
  const db=realGet();if(!Array.isArray(db.rounds)||!Array.isArray(db.courses))return;
  const seen=new Set(db.rounds.map(realRoundFingerprint));let changed=false;
  for(const [golf,name,date,pars,scores,hcps] of slxInitialFreeRounds2026){
   const round=realParseRound({golf,name,date,holes:pars.map((par,i)=>({par,shots:scores[i],hcp:hcps[i]}))});
   const fp=realRoundFingerprint(round);
   if(seen.has(fp))continue;
   db.rounds.push(round);seen.add(fp);changed=true;
   if(!db.courses.some(c=>c.golf===golf&&c.name===name&&c.count===round.count))db.courses.push({golf,name,count:round.count,pars:pars.slice()});
  }
  if(changed)realSave(db);
 }catch(e){console.warn("Parties libres non importées",e)}
}
window.addEventListener("load",()=>{slxSeedComps2026();slxSeedFreeRounds2026()});

/* Bouton Retour contextuel à côté du bouton Accueil. */
function slxGoBack(){
 const target=document.querySelector("#screen .slBack, #screen .back");
 if(target){target.click();return}slHome();
}
function slxReturnNav(){
 const nav=document.querySelector("nav.nav");if(!nav)return;
 if(!document.getElementById("slxNavReturn"))nav.insertAdjacentHTML("beforeend",'<button id="slxNavReturn" type="button" onclick="slxGoBack()"><span class="navIcon">‹</span><span>Retour</span></button>');
 const btn=document.getElementById("slxNavReturn");if(btn)btn.style.display=document.querySelector("#screen .slBack, #screen .back")?"":"none";
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",slxReturnNav);else slxReturnNav();
const slxScreen=document.getElementById("screen");
if(slxScreen)new MutationObserver(slxReturnNav).observe(slxScreen,{childList:true,subtree:false});
const slxStyle=document.createElement("style");
slxStyle.textContent="#screen .slPageTop>.slBack{display:none}nav.nav{grid-template-columns:repeat(2,minmax(0,1fr));justify-items:stretch;gap:8px}nav.nav:has(#slxNavReturn[style*=\"display: none\"]){grid-template-columns:minmax(0,1fr);justify-items:center}nav.nav button{width:100%;max-width:none;box-sizing:border-box}#slxNavReturn{min-width:0}";
document.head.appendChild(slxStyle);


/* SwiingLab V2.2 — Centre de données et parcours d'entraînement. */
const sl22Key="swiinglab_training_rounds_v22";
const sl22Rounds=()=>slxRead(sl22Key,[]);
// Read-only combined view; never copy, rewrite or delete either original store.
function slTrainingRounds(){
 const base=realGet().rounds||[], legacy=sl22Rounds();
 const incoming=(Array.isArray(legacy)?legacy:[]).filter(r=>Array.isArray(r.holes)&&r.holes.length).map(r=>({
  ...r,golf:r.course||"Parcours",name:"",count:Number(r.holeCount),holes:r.holes.map(h=>({...h,par:Number(h.par),shots:Number(h.score),putts:h.putts==null?null:Number(h.putts)}))
 }));
 return [...base,...incoming].sort((a,b)=>String(a.date||"").localeCompare(String(b.date||"")));
}
const sl22Mean=a=>a.length?(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1):"—";
const sl22Tile=(label,value)=>'<div class="stat">'+safe(label)+'<strong>'+safe(String(value))+'</strong></div>';
const sl22Grid=items=>'<div class="statsGrid">'+items.map(x=>sl22Tile(x[0],x[1])).join("")+'</div>';
const sl22Chart=(rounds,scoreFn)=>{const a=rounds.map(r=>({date:String(r.date||"").slice(0,10),score:scoreFn(r)})).filter(x=>x.date&&Number.isFinite(x.score)).sort((a,b)=>a.date.localeCompare(b.date));if(!a.length)return '<p class="muted">Le graphique apparaîtra après la première carte enregistrée.</p>';const w=340,h=190,p=35,min=Math.min(...a.map(x=>x.score)),max=Math.max(...a.map(x=>x.score)),lo=Math.max(0,min-3),hi=Math.max(max+3,lo+1),xy=(x,i)=>[p+(a.length===1?0.5:i/(a.length-1))*(w-p-10),(h-p)-(x.score-lo)/(hi-lo)*(h-2*p)];return '<div class="info"><svg viewBox="0 0 340 190" role="img" aria-label="Évolution des scores selon les dates" style="width:100%;max-width:650px"><line x1="35" y1="12" x2="35" y2="155" stroke="currentColor" opacity=".6"/><line x1="35" y1="155" x2="330" y2="155" stroke="currentColor" opacity=".6"/><text x="4" y="18" fill="currentColor" font-size="11">'+hi+'</text><text x="4" y="154" fill="currentColor" font-size="11">'+lo+'</text><polyline fill="none" stroke="#e3b34a" stroke-width="2.5" points="'+a.map((x,i)=>xy(x,i).join(",")).join(" ")+'"/>'+a.map((x,i)=>{const [px,py]=xy(x,i);return '<circle cx="'+px+'" cy="'+py+'" r="4" fill="#e3b34a"><title>'+safe(slxDate(x.date))+' : '+x.score+'</title></circle>'}).join("")+'<text x="35" y="179" fill="currentColor" font-size="10">'+safe(slxDate(a[0].date))+'</text><text x="330" y="179" text-anchor="end" fill="currentColor" font-size="10">'+safe(slxDate(a.at(-1).date))+'</text></svg><p class="muted">Dates en bas · score sur l’axe vertical</p></div>'};
function slxStats(){slxNav("Mes statistiques","slxData()",[['▤','Parcours virtuel','Statistiques des parcours TrackMan','sl22Virtual()',true],['◎','Practice','Carry et distance totale par club','sl22Practice()',true],['⛳','Parcours d’entraînement','Statistiques des parcours d’entraînement','slRealHome()',true]])}
function sl22Pars(rounds){return [3,4,5].map(par=>{const holes=rounds.flatMap(r=>r.holes||[]).filter(h=>Number(h.par)===par&&Number.isFinite(Number(h.score)));return ['Par '+par,holes.length?sl22Mean(holes.map(h=>Number(h.score)))+' coups':'—']})}
function sl22Virtual(){const a=slVirtualData(),scores=a.map(r=>slxNum(r.totalScore)).filter(x=>x!==null),stat=k=>{const v=a.map(r=>slxNum((r.stats||{})[k])).filter(x=>x!==null);return v.length?sl22Mean(v)+' %':'—'};realUI(slxTop("Parcours virtuel","slxStats()","Mes statistiques")+sl22Grid([['Parties jouées',a.length],['Score moyen',sl22Mean(scores)],['Meilleur score',scores.length?Math.min(...scores):'—'],['Fairways touchés',stat('fairwaysHitPct')],['GIR',stat('girPct')],['Scrambling',stat('scramblingPct')]])+'<h2>Évolution des scores</h2>'+sl22Chart(a,r=>slxNum(r.totalScore))+'<h2>Scores par type de trou</h2>'+sl22Grid(sl22Pars(a))+'<details class="info"><summary>Mes parties ('+a.length+')</summary>'+(a.length?a.slice().reverse().map(r=>'<div class="histItem"><b>'+safe(r.course||"Parcours")+'</b><span>'+safe(slxDate(r.date))+' · '+safe(String(r.totalScore??"—"))+' coups</span></div>').join(""):slxEmpty)+'</details>')}
function sl22Practice(){
 const types=['Driver','Bois 3','Bois 5','Bois 7','Hybride 3','Hybride 4','Hybride 5','Fer 2','Fer 3','Fer 4','Fer 5','Fer 6','Fer 7','Fer 8','Fer 9','PW','50°','52°','54°','56°','58°','60°'];
 const normalize=raw=>{const v=String(raw||'').toLowerCase().replace(/[^a-z0-9°]/g,'');if(v.includes('driver'))return 'Driver';const m=v.match(/(?:iron|fer)([2-9])|([2-9])(?:iron|fer)/);if(m)return 'Fer '+(m[1]||m[2]);const wood=v.match(/(?:wood|bois)([357])|([357])(?:wood|bois)/);if(wood)return 'Bois '+(wood[1]||wood[2]);const hy=v.match(/(?:hybrid|hybride)([345])|([345])(?:hybrid|hybride)/);if(hy)return 'Hybride '+(hy[1]||hy[2]);if(v==='pw'||v.includes('pitchingwedge'))return 'PW';const wedge=v.match(/(50|52|54|56|58|60)/);return wedge?wedge[1]+'°':null};
 const sessions=typeof tmData==='function'?tmData():[];
 const shots=Array.isArray(sessions)?sessions.flatMap(x=>Array.isArray(x.shots)?x.shots:[]):[];
 const cells=types.map(type=>{const a=shots.filter(x=>normalize(x.club)===type),avg=key=>{const n=a.map(x=>slxNum(x.metrics?.[key]??x[key])).filter(x=>x!==null);return n.length?sl22Mean(n):'—'};return '<tr><td>'+safe(type)+'</td><td>'+avg('carry')+'</td><td>'+avg('total')+'</td></tr>'}).join('');
 realUI(slxTop("Practice","slxStats()","Mes statistiques")+sl22Grid([['Séances TrackMan',sessions.length],['Coups enregistrés',shots.length]])+'<p class="muted">Moyennes des coups TrackMan importés, recalculées automatiquement. Distances en mètres.</p><div class="info" style="overflow-x:auto"><table style="width:100%"><thead><tr><th>Club</th><th>Carry (m)</th><th>Total (m)</th></tr></thead><tbody>'+cells+'</tbody></table></div>');
}
function sl22Real(fromTraining=false){const a=sl22Rounds(),scores=a.map(r=>r.holes.reduce((n,h)=>n+Number(h.score),0)),putts=a.filter(r=>r.holes.every(h=>h.putts!==null)).map(r=>r.holes.reduce((n,h)=>n+Number(h.putts),0));realUI(slxTop("Parcours réel",fromTraining?"slxTraining()":"slxStats()",fromTraining?"Entraînement":"Mes statistiques")+sl22Grid([['Nombre de parcours',a.length],['Score moyen',sl22Mean(scores)],...sl22Pars(a),['Putts moyens par partie',sl22Mean(putts)]])+'<h2>Parcours enregistrés</h2>'+(a.length?a.slice().reverse().map(r=>'<div class="histItem"><b>'+safe(r.course)+'</b><span>'+safe(slxDate(r.date))+' · '+r.holeCount+' trous · '+r.holes.reduce((n,h)=>n+Number(h.score),0)+' coups</span></div>').join(""):slxEmpty))}
function slxTraining(){
 slxNav("Entraînement","slHome()",[
  ['◎','Putt Tracker','Centre d’entraînement putting','puttTrackerHome()',true],
  ['◉','TrackMan','Practice · Parcours','slTrackmanHome()',true],
  ['⛳','Parcours d’entraînement','Cartes et statistiques','slRealHome()',true]
 ]);
}
let sl22Draft=null;
function sl22Start(){realUI(slxTop("Saisie rapide","slRealHome()","Parcours d’entraînement")+'<form class="info" onsubmit="sl22Begin(event)"><div class="field"><label>Nom du parcours</label><input name="course" required maxlength="150"></div><div class="field"><label>Date</label><input name="date" type="date" required value="'+new Date().toISOString().slice(0,10)+'"></div><div class="field"><label>Nombre de trous</label><select name="count"><option value="9">9 trous</option><option value="18">18 trous</option></select></div><button class="primary" type="submit">Suivant</button></form>'+slRoundRecapHTML(sl22Rounds(),true))}
function sl22Begin(e){e.preventDefault();const f=e.target;sl22Draft={id:slxId(),course:f.elements.course.value.trim(),date:f.elements.date.value,holeCount:Number(f.elements.count.value),holes:[]};sl22Hole(0)}
function sl22Hole(i){if(!sl22Draft)return sl22Start();const h=sl22Draft.holes[i]||{};realUI(slxTop("Trou "+(i+1)+" / "+sl22Draft.holeCount,"sl22Prev("+i+")","Retour")+'<form class="info" onsubmit="sl22Next(event,'+i+')"><div class="field"><label>Par du trou</label><select name="par">'+[3,4,5].map(p=>'<option value="'+p+'" '+(h.par===p?'selected':'')+'>Par '+p+'</option>').join("")+'</select></div><div class="field"><label>Nombre de coups</label><input type="number" name="score" min="1" max="30" required value="'+safe(String(h.score||""))+'"></div><div class="field"><label>Putts (facultatif)</label><input type="number" name="putts" min="0" max="30" value="'+safe(String(h.putts??""))+'"></div><button class="primary" type="submit">'+(i+1===sl22Draft.holeCount?'Enregistrer':'Suivant')+'</button></form>')}
function sl22Prev(i){if(i>0)sl22Hole(i-1);else sl22Start()}
function sl22Next(e,i){e.preventDefault();const f=e.target,score=Number(f.elements.score.value),putt=f.elements.putts.value===''?null:Number(f.elements.putts.value);if(!Number.isInteger(score)||score<1||score>30||putt!==null&&(!Number.isInteger(putt)||putt<0||putt>score)){alert("Vérifie le nombre de coups et de putts.");return}sl22Draft.holes[i]={number:i+1,par:Number(f.elements.par.value),score,putts:putt};if(i+1<sl22Draft.holeCount)return sl22Hole(i+1);const a=sl22Rounds();a.push(sl22Draft);if(slxWrite(sl22Key,a)){sl22Draft=null;sl22Real(true)}}

/* V2.2 TrackMan archives, format-specific score chart, and safe reset. */
const sl23Fmt=r=>Number(r.holeCount)===9?9:18;
const sl23Month=d=>/^\d{4}-\d{2}/.test(String(d||''))?String(d).slice(0,7):'Date inconnue';
const sl23MonthName=m=>m==='Date inconnue'?m:new Date(m+'-01T12:00:00').toLocaleDateString('fr-FR',{month:'long',year:'numeric'});
function sl23Folders(items,kind){
 const groups={};items.forEach((r,i)=>{const m=r.dateUnverified?'Date inconnue':sl23Month(r.date);(groups[m]??=[]).push({r,i})});
 return Object.keys(groups).sort().reverse().map(m=>'<details class="info" style="margin:8px 0"><summary>📁 '+safe(sl23MonthName(m))+' ('+groups[m].length+')</summary>'+groups[m].map(({r,i})=>'<div class="histItem"><button class="secondary" style="width:100%;text-align:left" onclick="'+(kind==='virtual'?'slVirtualDetail('+i+')':'sl23PracticeDetail('+i+')')+'">'+safe(kind==='virtual'?(r.course||'Parcours'):(r.venue||'Séance Practice'))+' · '+safe(String(r.date||'').slice(0,10))+(kind==='virtual'?' · '+sl23Fmt(r)+' trous':'')+'</button></div>').join('')+'</details>').join('')||'<p class="muted">Aucun fichier enregistré.</p>';
}
const slPracticeLongRadii={"Hybride 3":15,"Bois 3":20,"Driver":25};
const slPracticeClubOrder=["Driver","Bois 3","Hybride 3","Fer 4","Fer 5","Fer 6","Fer 7","Fer 8","Fer 9","PW","50°","52°","54°","56°","58°","60°"];
function slPracticeClub(raw){
 const club=tmCanonClub(raw), key=club.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9°]/g,"");
 const known=slPracticeClubOrder.find(c=>c.toLowerCase().replace(/ /g,"")===key);
 if(known)return known;
 const aliases={driver:"Driver","1wood":"Driver",d:"Driver","w3":"Bois 3","wood3":"Bois 3","h3":"Hybride 3","hybrid3":"Hybride 3","pitchingwedge":"PW"};
 if(Object.hasOwn(aliases,key))return aliases[key];
 let m=key.match(/^(?:i|iron|fer)([2-9])$/);if(m)return "Fer "+m[1];
 m=key.match(/^(?:wedge)?(4[6-9]|5[0-9]|60)(?:°|wedge)?$/);if(m)return m[1]+"°";
 return club;
}
const slPracticeSwingLabels={full:"Plein swing",threeQuarter:"¾ swing",half:"½ swing"};
const slPracticeSplitWedge=name=>Object.hasOwn(slxPartialWedgeCarry,name);
function slPracticeSwing(shot){
 const value=String(shot.amplitude||shot.swing||shot.swingType||"").toLowerCase().trim();
 const key=value.replace(/⁄/g,"/").replace(/[^a-z0-9/¾½]/g,"");
 if(/^(full(?:swing)?|plein(?:swing)?|complet|swingcomplet)$/.test(key))return "full";
 if(/^(?:¾|3[/]?4|troisquarts|threequarters?)(?:swing)?$/.test(key)||key==="swing34")return "threeQuarter";
 if(/^(?:½|1[/]?2|demi|half)(?:swing)?$/.test(key)||key==="swing12")return "half";
 return null;
}
function slPracticeRecap(sessions,clubs){
 const refs=new Map();
 for(const club of clubs){
  const carry=slxNum(club.carry), name=slPracticeClub(club.type);
  if(name&&name!=="Putter"&&(!refs.has(name)||refs.get(name)===null))refs.set(name,carry>0?carry:null);
 }
 const groups=new Map();
 for(const session of sessions){
  if(!Array.isArray(session.shots))continue;
  for(const shot of session.shots){
   const name=slPracticeClub(shot.club);
   if(!name||name==="Putter")continue;
   const swing=slPracticeSwing(shot), split=slPracticeSplitWedge(name);
   if(!groups.has(name))groups.set(name,new Map());
   if(split?(!swing||shot.amplitudeUnverified):(swing==="threeQuarter"||swing==="half"))continue;
   const key=split?swing:"full", group=groups.get(name);
   if(!group.has(key))group.set(key,[]);
   group.get(key).push({...shot,...(shot.metrics||{})});
  }
 }
 const names=[...new Set([...refs.keys(),...groups.keys()])];
 const order=c=>{const i=slPracticeClubOrder.indexOf(c);return i<0?100:i};
 return names.sort((a,b)=>order(a)-order(b)||a.localeCompare(b,"fr")).flatMap(name=>{
  const split=slPracticeSplitWedge(name), swings=split?Object.keys(slPracticeSwingLabels):["full"];
  return swings.map(swing=>{
   const value=swing==="full"?refs.get(name):slxNum(slxPartialWedgeCarry[name]?.[swing]);
   const ref=value>0?value:null, shots=groups.get(name)?.get(swing)||[];
   const radius=Object.hasOwn(slPracticeLongRadii,name)?slPracticeLongRadii[name]:ref!==null&&/^(Fer [4-9]|PW|(?:4[6-9]|5[0-9]|60)°)$/.test(name)?ref*0.05:null;
   const carries=shots.map(s=>slxNum(s.carry)).filter(n=>Number.isFinite(n)&&n>=0);
   const pins=shots.map(s=>slxNum(s.distanceToPin)).filter(n=>Number.isFinite(n)&&n>=0);
   const delta=ref!==null&&carries.length?carries.reduce((a,b)=>a+b,0)/carries.length-ref:null;
   const counted=ref!==null&&radius!==null?pins.length:0;
   const hits=counted?pins.filter(n=>n<=radius+1e-9).length:0;
   return {name,swing,label:split?slPracticeSwingLabels[swing]:null,ref,radius,delta,counted,hits,carryCount:carries.length};
  });
 });
}
const slPracticeNumber=new Intl.NumberFormat("fr-FR",{maximumFractionDigits:1});
function slPracticeRecapHTML(sessions){
 const fmt=n=>slPracticeNumber.format(n);
 const rows=slPracticeRecap(sessions,slxClubsGet());
 return '<div class="info" id="slPracticeRecap"><h3>Récap par club</h3>'+
 (!rows.length?'<p class="muted">Renseigne les distances de référence dans « Mon sac » pour commencer.</p>':
 '<div style="overflow-x:auto"><table style="width:100%;font-size:.875rem;text-align:right;font-variant-numeric:tabular-nums"><thead><tr><th scope="col" style="text-align:left">Club</th><th scope="col">Réf. sac</th><th scope="col">Écart moyen</th><th scope="col">Dans le cercle</th></tr></thead><tbody>'+
 rows.map(({name,swing,label,ref,radius,delta,counted,hits,carryCount})=>{
  const d=delta===null?null:Math.round(delta*10)/10;
  return '<tr data-practice-club="'+safe(name)+'" data-practice-swing="'+swing+'"><th scope="row" style="text-align:left;padding-block:6px">'+safe(name)+(label?'<small class="muted" style="display:block">'+label+'</small>':"")+'</th>'+
   '<td style="white-space:nowrap">'+(ref===null?'—':fmt(ref)+' m')+'</td>'+
   '<td style="white-space:nowrap" title="'+carryCount+' coup(s) avec carry">'+(d===null?'—':(d>0?'+':d<0?'−':'')+fmt(Math.abs(d))+' m')+'</td>'+
   '<td style="white-space:nowrap">'+(counted?fmt(100*hits/counted)+' % <small>('+hits+'/'+counted+')</small>':'—')+(radius!==null?'<small class="muted" style="display:block">Rayon '+fmt(radius)+' m</small>':'')+'</td></tr>';
 }).join('')+'</tbody></table></div>')+
 '<p class="muted">Toutes les séances importées alimentent ce récap. L’écart compare le carry moyen à ta référence. Le pourcentage ne compte que les balles avec une distance au drapeau. Pour les wedges 50°, 54° et 60°, les coups sont classés seulement si le type de swing est renseigné.</p></div>';
}
function slTrackmanFileInput(change){
 // Android can provide downloaded JSON as a generic document. Check the
 // contents after selection, rather than filtering on extension or MIME.
 return '<input type="file" onchange="'+change+'">';
}
function slPracticeImportFields(fromPractice){
 return slTrackmanFileInput(fromPractice?'slPracticeImportFile(this,true)':'slPracticeImportFile(this,false)');
}
function slPracticeImportFile(input,fromPractice){
 tmImport(input,{practiceRecap:true,onDone:fromPractice?slPracticeImportHome:slxImport});
}
function slPracticeImportHome(){
 const sessions=tmData();
 realUI(slxTop('Practice','slTrackmanHome()','TrackMan')+slPracticeRecapHTML(sessions)+'<div class="info"><h3>Importer une séance Practice</h3>'+slPracticeImportFields(true)+'</div><h2>Mes séances par mois</h2>'+sl23Folders(sessions,'practice'));
 setActiveTab('progression');
}
function sl23PracticeDetail(i){
 const r=tmData()[i];if(!r)return slPracticeImportHome();
 const rows=(r.shots||[]).map((sh,n)=>'<details class="info"><summary>Coup '+(n+1)+' · '+safe(sh.club||'Club')+'</summary>'+Object.entries(sh.metrics||{}).map(([k,v])=>'<div class="histItem"><span>'+safe(tmFields[k]||k)+'</span><b>'+safe(String(v))+'</b></div>').join('')+'</details>').join('');
 realUI(slxTop('Séance Practice','slPracticeImportHome()','Practice')+'<p>'+safe(r.dateUnverified?'Date de jeu à confirmer':slDisplayDate(r.date))+' · '+safe(r.venue||'TrackMan')+'</p>'+(r.dateUnverified?'<div class="info"><label for="slPracticeActualDate">Date réelle de la séance</label><input id="slPracticeActualDate" type="date"><button onclick="slPracticeConfirmDate('+i+')">Confirmer la date</button></div>':'')+'<button class="secondary" onclick="tmDownload(\'TrackMan-Practice-'+i+'.json\',tmData()['+i+'])">Télécharger JSON</button><h2>Coups ('+(r.shots||[]).length+')</h2>'+rows);
}
function slPracticeConfirmDate(i){
 const day=document.getElementById("slPracticeActualDate")?.value;
 if(!day||!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(Date.parse(day+"T12:00:00")))return alert("Choisis la date réelle de la séance.");
 const all=tmData();if(!all[i])return;
 all[i]={...all[i],date:day+"T12:00:00",dateUnverified:false};
 try{localStorage.setItem(tmKey,JSON.stringify(all));slPracticeImportHome()}catch(e){alert("Impossible d’enregistrer la date.")}
}
const slVirtualRecapMetrics=[
 ["Score moyen",r=>{
  const score=slxNum(r.totalScore), par=slxNum(r.totalPar);
  if(score!==null&&score>0&&par!==null&&par>0)return score-par;
  const holes=Array.isArray(r.holes)?r.holes:[];
  if(holes.length!==Number(r.holeCount)||!holes.length)return null;
  const diffs=holes.map(h=>{const s=slxNum(h.score),p=slxNum(h.par);return s!==null&&s>0&&p!==null&&p>0?s-p:null});
  return diffs.every(Number.isFinite)?diffs.reduce((x,y)=>x+y,0):null;
 },false],
 ["Fairways touchés",r=>slxNum(r.stats?.fairwaysHitPct),true],
 ["Attaques de green",r=>slxNum(r.stats?.girPct),true],
 ["Scrambling",r=>slxNum(r.stats?.scramblingPct),true]
];
function slRoundRecapHTML(rounds,training=false){
 const metrics=training?slVirtualRecapMetrics.slice(0,1):slVirtualRecapMetrics;
 const formats=[{size:18,color:"#fff"},{size:9,color:"#e3b34a"}].map(f=>({...f,cards:rounds.filter(r=>Number(r.holeCount)===f.size)}));
 const mean=values=>values.length?values.reduce((a,b)=>a+b,0)/values.length:null;
 const display=(value,pct)=>{
  if(value===null)return "—";
  const n=Math.round(value*10)/10;
  return pct?slPracticeNumber.format(n)+" %":(n>0?"+":n<0?"−":"")+slPracticeNumber.format(Math.abs(n));
 };
 const col=f=>'text-align:right;color:'+f.color+';padding:6px 4px;white-space:nowrap';
 return '<div class="info" id="'+(training?"slTrainingRecap":"slVirtualRecap")+'"><h3>'+(training?"Récap des parcours d’entraînement":"Récap des parcours")+'</h3>'+
 '<div style="overflow-x:auto"><table style="width:100%;font-size:.875rem;border-collapse:collapse;font-variant-numeric:tabular-nums"><thead><tr><th scope="col" style="text-align:left">Statistique</th>'+
 formats.map(f=>'<th scope="col" style="'+col(f)+'">'+f.size+' trous<small style="display:block;font-weight:400">'+f.cards.length+' partie'+(f.cards.length>1?'s':'')+'</small></th>').join("")+
 '</tr></thead><tbody>'+metrics.map(([label,read,pct],i)=>'<tr><th scope="row" style="text-align:left;padding-block:6px">'+label+(i===0?'<small class="muted" style="display:block">Par rapport au par</small>':i===2?'<small class="muted" style="display:block">Greens en régulation</small>':'')+'</th>'+
 formats.map(f=>{const values=f.cards.map(read).filter(v=>Number.isFinite(v)&&(!pct||(v>=0&&v<=100)));return '<td data-round-format="'+f.size+'" style="'+col(f)+'" title="'+values.length+' carte(s) renseignée(s)">'+display(mean(values),pct)+'</td>'}).join("")+
 '</tr>').join("")+'</tbody></table></div><p class="muted">Moyennes des cartes renseignées, séparées par format. Un tiret indique une donnée manquante.</p></div>';
}
function slVirtualHome(){
 const rounds=slVirtualData();
 realUI(slxTop('Parcours virtuels','slTrackmanHome()','TrackMan')+slRoundRecapHTML(rounds)+'<p class="muted">Choisis le fichier JSON téléchargé. Son contenu est vérifié après sélection.</p><div class="info"><h3>Importer un 18 trous</h3>'+slTrackmanFileInput('sl23VirtualImport(this,18)')+'</div><div class="info"><h3>Importer un 9 trous</h3>'+slTrackmanFileInput('sl23VirtualImport(this,9)')+'</div><h2>Mes parcours par mois</h2>'+sl23Folders(rounds,'virtual')+'<div class="info"><button class="secondary" onclick="sl23ResetVirtual()">Supprimer les parcours virtuels enregistrés</button><p class="muted">Supprime uniquement les parcours virtuels et leurs statistiques. Les séances Practice restent intactes.</p></div>');
 setActiveTab('progression');
}
function sl23VirtualImport(input,format){
 const f=input.files?.[0];if(!f)return;
 if(f.size>2000000){alert('Fichier trop volumineux.');input.value='';return}
 f.text().then(content=>{try{
 const o=JSON.parse(content);if(o?.format!=='swiinglab-trackman-courses-v1'||!Array.isArray(o.rounds)||!o.rounds.length||o.rounds.length>100)throw Error('Fichier de parcours TrackMan incompatible.');
 const prior=slVirtualData(),seen=new Set(prior.map(slVirtualFingerprint));let added=0,duplicates=0;
 for(const raw of o.rounds){
  const declared=slxNum(raw?.holeCount);
  if(declared!==null&&declared!==format)throw Error('La partie est déclarée en '+declared+' trous. Utilise l’import correspondant.');
  const r=slVirtualNormalize({...raw,holeCount:format}),fp=slVirtualFingerprint(r);
  if(seen.has(fp)){duplicates++;continue}seen.add(fp);prior.push(r);added++;
 }
 if(added)localStorage.setItem(slVirtualKey,JSON.stringify(prior));
 alert(added+' partie(s) importée(s) comme '+format+' trous. '+duplicates+' doublon(s).');slVirtualHome();
 }catch(e){alert('Import impossible : '+e.message)}finally{input.value=''}}).catch(e=>{alert('Lecture impossible : '+e.message);input.value=''});
}
function sl23ResetVirtual(){
 const a=slVirtualData();if(!a.length){alert('Aucun parcours virtuel à supprimer.');return}
 if(!confirm('Supprimer définitivement les '+a.length+' parties virtuelles enregistrées et leurs statistiques ? Les séances Practice ne seront pas modifiées. Vérifie que tu as conservé tes fichiers avant de confirmer.'))return;
 localStorage.removeItem(slVirtualKey);slVirtualHome();
}
function sl23ScoreChart(rounds){
 const a=rounds.map(r=>({date:String(r.date||'').slice(0,10),score:slxNum(r.totalScore),fmt:sl23Fmt(r),course:r.course||'Parcours'})).filter(r=>r.date&&r.score!==null).sort((x,y)=>x.date.localeCompare(y.date));
 if(!a.length)return '<p class="muted">Aucun score disponible.</p>';
 const lo=Math.max(0,Math.min(...a.map(r=>r.score))-3),hi=Math.max(...a.map(r=>r.score))+3,axisY=160;
 const xy=(r,i)=>[46+(a.length===1?.5:i/(a.length-1))*276,axisY-(r.score-lo)/(hi-lo||1)*130],pts=a.map(xy);
 let svg='<svg viewBox="0 0 340 265" role="img" aria-label="Évolution des scores et dates de chaque point" style="width:100%"><line x1="37" y1="20" x2="37" y2="160" stroke="currentColor"/><line x1="37" y1="160" x2="330" y2="160" stroke="currentColor"/><text x="3" y="22" fill="currentColor" font-size="11">'+hi+'</text><text x="3" y="160" fill="currentColor" font-size="11">'+lo+'</text>';
 for(const fmt of [9,18]){const series=a.map((r,i)=>r.fmt===fmt?pts[i].join(','):null).filter(Boolean);if(series.length>1)svg+='<polyline fill="none" stroke="'+(fmt===9?'#3399ef':'#e3b34a')+'" stroke-width="2.5" points="'+series.join(' ')+'"/>';}
 a.forEach((r,i)=>{const [x,y]=pts[i],color=r.fmt===9?'#3399ef':'#e3b34a';svg+='<line x1="'+x+'" y1="'+y+'" x2="'+x+'" y2="'+axisY+'" stroke="'+color+'" stroke-dasharray="3 4" opacity=".6"/><circle cx="'+x+'" cy="'+y+'" r="4.5" fill="'+color+'"><title>'+safe(r.course)+' · '+slxDate(r.date)+' · '+r.score+' coups ('+r.fmt+' trous)</title></circle><text x="'+x+'" y="185" transform="rotate(-45 '+x+' 185)" text-anchor="end" fill="currentColor" font-size="9">'+slxDate(r.date)+'</text>'});
 return '<div class="info" style="overflow-x:auto">'+svg+'</svg><p><span style="color:#3399ef">●</span> 9 trous &nbsp; <span style="color:#e3b34a">●</span> 18 trous</p></div>';
}
function sl22Virtual(){
 const a=slVirtualData(),by=f=>a.filter(r=>sl23Fmt(r)===f).map(r=>slxNum(r.totalScore)).filter(v=>v!==null);
 const nine=by(9),eighteen=by(18);
 const stat=k=>{const v=a.map(r=>({value:slxNum(r.stats?.[k]),holes:sl23Fmt(r)})).filter(x=>x.value!==null);return v.length?(v.reduce((s,x)=>s+x.value*x.holes,0)/v.reduce((s,x)=>s+x.holes,0)).toFixed(1)+' %':'—'};
 const scoreTile=(name,n,e)=>'<div class="stat">'+safe(name)+'<div style="font-family:Sora,sans-serif;font-size:12px;font-weight:650;line-height:1.65;margin-top:6px;white-space:nowrap"><div>18 trous : '+safe(String(e))+'</div><div>9 trous : '+safe(String(n))+'</div></div></div>';
 const grid='<div class="statsGrid">'+sl22Tile('Parties jouées',a.length)+scoreTile('Score moyen',sl22Mean(nine),sl22Mean(eighteen))+scoreTile('Meilleur score',nine.length?Math.min(...nine):'—',eighteen.length?Math.min(...eighteen):'—')+[['Fairways touchés',stat('fairwaysHitPct')],['GIR',stat('girPct')],['Scrambling',stat('scramblingPct')]].map(x=>sl22Tile(x[0],x[1])).join('')+'</div>';
 realUI(slxTop('Parcours virtuel','slxStats()','Mes statistiques')+grid+'<h2>Évolution des scores</h2>'+sl23ScoreChart(a)+'<h2>Scores par type de trou</h2>'+sl22Grid(sl22Pars(a))+'<h2>Mes parties</h2>'+sl23Folders(a,'virtual'));
}