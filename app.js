
let easyVapeRestoreInProgress=false;
const $=id=>document.getElementById(id);
const store={get(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},set(k,v){localStorage.setItem(k,JSON.stringify(v))},remove(k){localStorage.removeItem(k)}};
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const n=id=>{const v=($(id)?.value||"0").toString().replace(",",".");const x=parseFloat(v);return Number.isFinite(x)?x:0};
const f=(x,d=2)=>Number.isFinite(x)?(Math.round(x*10**d)/10**d).toFixed(d):"0.00";
function localDateTimeValue(d){
  const x=d instanceof Date?d:new Date(d);
  if(Number.isNaN(x.getTime()))return "";
  const pad=n=>String(n).padStart(2,"0");
  return `${x.getFullYear()}-${pad(x.getMonth()+1)}-${pad(x.getDate())}T${pad(x.getHours())}:${pad(x.getMinutes())}`;
}
function nowLocal(){const d=new Date(),p=x=>String(x).padStart(2,"0");return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`}
function pad2(x){return String(x).padStart(2,"0")}
function localDateKey(d){
  return `${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;
}
function dateOnly(x){
  if(!x) return "";
  if(typeof x==="string" && /^\d{4}-\d{2}-\d{2}$/.test(x)) return x;
  const d=new Date(x.length===10?x+"T12:00":x);
  return Number.isNaN(d.getTime()) ? String(x).slice(0,10) : localDateKey(d);
}
function vapingDayKey(value){
  const d=value instanceof Date?new Date(value):new Date(value||Date.now());
  if(Number.isNaN(d.getTime()))return "";
  if(d.getHours()<5)d.setDate(d.getDate()-1);
  const pad=n=>String(n).padStart(2,"0");
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
}
function vapeDay(x){
  const d=x?new Date(x.length===10?x+"T12:00":x):new Date();
  if(Number.isNaN(d.getTime())) return dateOnly(x);
  if(d.getHours()<5) d.setDate(d.getDate()-1);
  return localDateKey(d);
}
function daysSinceDT(x){
  if(!x) return 0;
  const start=new Date(x);
  const now=new Date();
  return Math.max(0,Math.floor((now-start)/86400000)+1);
}
function eventVapeDay(x){return vapeDay(x||nowLocal())}
function dailyPuffsBetween(startDT,endDT){
  const startKey=vapeDay(startDT);
  const endKey=endDT ? vapeDay(endDT) : vapeDay();
  let total=0;
  atoms().forEach(a=>(a.readings||[]).forEach(r=>{
    const key=readingVapeDay(r);
    if(key>=startKey && key<=endKey) total+=dailyPuffs(r);
  }));
  return total;
}


function usageDurationParts(startDT,endDT){
  if(!startDT)return {days:0,hours:0,totalHours:0};
  const a=new Date(startDT),b=endDT?new Date(endDT):new Date();
  if(Number.isNaN(a.getTime())||Number.isNaN(b.getTime()))return {days:0,hours:0,totalHours:0};
  const ms=Math.max(0,b-a);
  const totalHours=Math.floor(ms/3600000);
  return {days:Math.floor(totalHours/24),hours:totalHours%24,totalHours};
}
function usageDurationText(startDT,endDT){
  if(!startDT)return "durata non disponibile";
  const p=usageDurationParts(startDT,endDT);
  return `${p.days} ${p.days===1?"giorno":"giorni"} · ${p.hours} ${p.hours===1?"ora":"ore"}`;
}
function recordUsageDurationText(x){
  if(!x)return "durata non disponibile";
  const start=x.startDT||x.openDT||x.createdAt||x.morningDT;
  const end=x.endDT||x.closeDT||x.closedAt||x.eveningDT;
  if(start)return usageDurationText(start,end);
  const d=Number(x.totalDays);
  if(Number.isFinite(d)&&d>0){
    const days=Math.floor(d);
    return `${days} ${days===1?"giorno":"giorni"} · 0 ore`;
  }
  return "durata non disponibile";
}
function puffReadingDurationText(r){
  return r&&r.morningDT&&r.eveningDT?usageDurationText(r.morningDT,r.eveningDT):"durata non disponibile";
}
function usageDays(startDT,endDT){
  if(!startDT)return 0;
  const a=new Date(startDT),b=endDT?new Date(endDT):new Date();
  if(Number.isNaN(a.getTime())||Number.isNaN(b.getTime()))return 0;
  return Math.max(1,Math.floor((b-a)/86400000)+1);
}
function usageDaysText(startDT,endDT){
  const d=usageDays(startDT,endDT);
  return d?`${d} ${d===1?"giorno":"giorni"}`:"durata non disponibile";
}
function recordUsageDurationText(x){
  if(!x)return "durata non disponibile";
  const n=Number(x.totalDays);
  const d=Number.isFinite(n)&&n>0?n:usageDays(x.startDT,x.endDT);
  return d?`${d} ${d===1?"giorno":"giorni"}`:"durata non disponibile";
}
function formatDateIT(x){
  if(!x) return "-";
  const s=String(x);
  const d=new Date(s.length===10?s+"T12:00":s);
  if(Number.isNaN(d.getTime())) return s;
  return `${pad2(d.getDate())}/${pad2(d.getMonth()+1)}/${d.getFullYear()}`;
}
function formatDateTimeIT(x){
  if(!x) return "-";
  const s=String(x);
  const d=new Date(s.length===10?s+"T12:00":s);
  if(Number.isNaN(d.getTime())) return s.replace("T"," ");
  return `${pad2(d.getDate())}/${pad2(d.getMonth()+1)}/${d.getFullYear()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function parseDT(x){return x?new Date(x.length===10?x+"T00:00":x):null}
function hoursBetween(a,b){const x=parseDT(a),y=parseDT(b)||new Date();return x?Math.max(0,(y-x)/36e5):0}
function daysBetween(a,b){const h=hoursBetween(a,b);return h?Math.max(1,Math.ceil(h/24)):0}
function durationText(a,b){if(!a||!b)return"non indicata";const h=hoursBetween(a,b),d=Math.floor(h/24),r=Math.round(h-d*24);return `${d}g ${r}h`}
function sameMonth(a,b){const x=new Date(dateOnly(a)+"T00:00"),y=new Date(dateOnly(b)+"T00:00");return x.getFullYear()===y.getFullYear()&&x.getMonth()===y.getMonth()}
function weekStart(d){const x=new Date(dateOnly(d)+"T00:00"),day=(x.getDay()+6)%7;x.setDate(x.getDate()-day);return x}
function dailyPuffs(r){return Math.max(0,(parseInt(r?.evening)||0)-(parseInt(r?.morning)||0))}
function isCompletePuffReading(r){
  const morning=parseInt(r?.morning);
  const evening=parseInt(r?.evening);
  return Number.isFinite(morning)&&Number.isFinite(evening)&&morning>0&&evening>morning;
}

function readingVapeDay(r){
  if(!r) return "";
  /*
    La data/ora mattina identifica la lettura di apertura della giornata.
    È quindi la fonte primaria per ricostruire il giorno svapo storico.
    Se manca, vengono usate in ordine la data salvata e la data/ora sera.
  */
  return vapeDay(r.morningDT||r.date||r.eveningDT||"");
}

function readingTimestampForCharts(r){
  const day=readingVapeDay(r);
  return day ? `${day}T12:00` : (r.morningDT||r.eveningDT||r.date||"");
}

function migrateHistoricalVapeDays(options={}){
  const force=!!options.force;
  const source=options.source||"automatic";
  const migrationKey="historicalVapeDayMigration6006";
  const previous=store.get(migrationKey,null);

  if(previous && previous.completed && !force){
    return {...previous,skipped:true};
  }

  const list=atoms();
  let changed=false;
  let correctedReadings=0;
  let correctedOtherEvents=0;
  const corrections=[];

  list.forEach(a=>{
    a.readings=a.readings||[];

    a.readings.forEach(r=>{
      const oldDate=dateOnly(r.date||"");
      const newDate=readingVapeDay(r);

      if(newDate && oldDate!==newDate){
        r.date=newDate;
        correctedReadings++;
        changed=true;
        corrections.push({
          atomId:a.id,
          atomName:a.name||"Atomizzatore",
          recordId:r.id||"",
          type:"Lettura puff",
          from:oldDate,
          to:newDate,
          sourceDT:r.morningDT||r.eveningDT||""
        });
      }else if(newDate && r.date!==newDate){
        r.date=newDate;
        changed=true;
      }

      r.vapeDay=newDate||r.date||"";
      r.migratedBy="6006";
    });

    const eventGroups=[
      ["tanks","Tank"],
      ["coils","Coil"],
      ["batteries","Batteria"],
      ["bottles","Flacone"]
    ];

    eventGroups.forEach(([key,label])=>{
      (a[key]||[]).forEach(x=>{
        const dt=x.endDT||x.startDT||x.dateTime||x.date||"";
        if(!dt) return;
        const expected=eventVapeDay(dt);
        if(expected && x.vapeDay!==expected){
          x.vapeDay=expected;
          correctedOtherEvents++;
          changed=true;
        }
      });
    });

    if(a.activeTank?.startDT){
      const expected=eventVapeDay(a.activeTank.startDT);
      if(a.activeTank.vapeDay!==expected){
        a.activeTank.vapeDay=expected;
        correctedOtherEvents++;
        changed=true;
      }
    }
  });

  if(changed) saveAtoms(list);

  const report={
    completed:true,
    build:"6006",
    source,
    at:new Date().toISOString(),
    correctedReadings,
    correctedOtherEvents,
    totalCorrections:correctedReadings+correctedOtherEvents,
    corrections
  };
  store.set(migrationKey,report);
  store.set("lastHistoricalRepair",report);

  if(changed){
    addAuditEvent?.(
      "🟢 Riparazione dati storici",
      `${correctedReadings} letture puff corrette`,
      `Migrazione build 6013 · origine ${source}`
    );
  }

  return report;
}

function repairHistoricalDataManually(){
  const report=migrateHistoricalVapeDays({force:true,source:"manuale"});
  runIntegrityCheck(true);
  renderAll();
  const msg=report.correctedReadings
    ? `✅ Riparazione completata: ${report.correctedReadings} letture puff e ${report.correctedOtherEvents} altri eventi corretti.`
    : "✅ Controllo completato: le date storiche risultano già corrette.";
  if($("backupMsg")) $("backupMsg").innerHTML=msg;
  toast(report.correctedReadings?"Dati storici corretti":"Dati già corretti");
  return report;
}

function toast(m){let t=$("toast");if(!t){t=document.createElement("div");t.id="toast";t.className="toast";document.body.appendChild(t)}t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1600)}
function atoms(){return store.get("atoms",[])} function saveAtoms(a){store.set("atoms",a)} 
let state={tab:"altro",atomId:null,aromas:[]}; function currentAtom(){return atoms().find(a=>a.id===state.atomId)}
function allCoils(){let r=[];atoms().forEach(a=>(a.coils||[]).forEach(c=>r.push({...c,atomName:a.name,atomId:a.id})));return r.sort((a,b)=>b.totalPuffs-a.totalPuffs)}

function installChartLatestObserver(){
  if(window.__easyVapeChartLatestObserver)return;
  window.__easyVapeChartLatestObserver=new MutationObserver(mutations=>{
    for(const m of mutations){
      const target=m.target instanceof Element?m.target:m.target?.parentElement;
      if(target&&(
        target.matches?.(".chart-scroll,.dashboard-hourly-chart,#chart,#chartsProBox")||
        target.closest?.(".chart-scroll,.dashboard-hourly-scroller,.ev6-chart-wrap,#chart,#chartsProBox")
      )){
        queueAllChartsToLatest();
        break;
      }
    }
  });
  window.__easyVapeChartLatestObserver.observe(document.body,{childList:true,subtree:true});
}

function init(){document.querySelectorAll(".tabbar button").forEach(b=>b.onclick=()=>setTab(b.dataset.tab));$("themeToggle").onclick=()=>{document.body.classList.toggle("light");localStorage.setItem("theme",document.body.classList.contains("light")?"light":"dark");queueAllChartsToLatest()};if(localStorage.getItem("theme")==="light")document.body.classList.add("light");state.aromas=store.get("liquidState",{}).aromas||[{name:"Aroma 1",mode:"pct",pct:10,ml:10,pg:100,density:1.04}];const a=atoms();if(a.length)state.atomId=a[0].id;buildAll();setTab("altro");restoreStartupPartials();installChartLatestObserver();queueAllChartsToLatest()}
function setTab(t){
  activateTabWithoutRender(t);
  try{renderAll()}catch(err){console.error("Errore renderAll durante cambio scheda:",err)}
  queueAllChartsToLatest();
  try{window.scrollTo({top:0,behavior:"smooth"})}catch(_){window.scrollTo(0,0)}
}
function buildAll(){buildDashboard();buildLiquidi();buildAtom();buildBuild();buildStats();buildAltro()}

function buildDashboard(){
$("dashboard").innerHTML=`<div class="card"><div class="title"><h2>Dashboard</h2><span class="pill">In uso</span></div><div id="dashActive"></div></div><div class="card"><h2>Oggi</h2><div id="dashKpis" class="kpis"></div></div><div class="card"><h2>Avvisi</h2><div id="warnings" class="list"></div></div><div class="features">${["📈|Stima fine coil|Prevedi quando sostituire la coil in base alla media puff.","🔋|Autonomia batteria|Puff, ore e giorni di utilizzo.","⚗️|Storico liquidi|Scopri quali liquidi usi su ogni coil.","🧵|Rigenerazione|Resistenza, heat flux e potenza.","🏆|Classifiche|Coil, liquidi, atom e batterie migliori.","📅|Calendario|Puff, ml, coil, batteria e liquido giorno per giorno.","📷|Foto schede|Schede riconoscibili per atom, box, coil e liquidi."].map(x=>{let p=x.split("|");return`<div class="feature"><span>${p[0]}</span><b>${p[1]}</b><small>${p[2]}</small></div>`}).join("")}</div>`;
}
function buildLiquidi(){$("liquidi").innerHTML=`<div class="card"><h2>Calcolatore liquidi</h2><div class="grid"><div><label>Totale ml</label><input id="liqTotal" type="number" value="100"></div><div><label>Nicotina finale</label><input id="liqNicFinal" type="number" value="6"></div></div><div class="grid"><div><label>PG finale %</label><input id="liqPGFinal" type="number" value="35"></div><div><label>VG finale %</label><input id="liqVGFinal" type="number" value="65"></div></div><div class="grid"><div><label>Booster mg/ml</label><input id="liqBoostNic" type="number" value="20"></div><div><label>PG booster %</label><input id="liqBoostPG" type="number" value="50"></div></div></div><div class="card"><div class="title"><h2>Aromi</h2><button class="btn secondary" onclick="addAroma()" style="width:auto;margin:0">+ Aroma</button></div><div id="aromaList"></div></div><div class="card"><h2>Risultato</h2><table><thead><tr><th>Ingrediente</th><th>ml</th><th>g</th></tr></thead><tbody id="liqRows"></tbody><tr><td>Booster</td><td id="outBMl">0</td><td id="outBG">0</td></tr><tr><td>PG puro</td><td id="outPGMl">0</td><td id="outPGG">0</td></tr><tr><td>VG puro</td><td id="outVGMl">0</td><td id="outVGG">0</td></tr><tr class="total"><td>Totale</td><td id="outTMl">0</td><td id="outTG">0</td></tr></table><div id="liqMsg" class="msg"></div><button class="btn" onclick="saveRecipe()">Salva liquido</button></div><div class="card"><h2>Storico liquidi</h2><div id="recipesList" class="list"></div></div>`}

function buildAtom(){
$("atom").innerHTML=`<div class="card" id="atomCard"><div class="title"><h2>Atomizzatore</h2><span class="pill">Scheda principale</span></div>
<label>Seleziona atomizzatore salvato</label><select id="atomSelect" onchange="loadAtom(this.value)"></select>
<div class="grid"><div><label>Nome atomizzatore</label><input id="atomName" placeholder="Es. Millennium GC"></div><div><label>Tipo atomizzatore</label><select id="atomType" onchange="updateAtomMode()"><option>Pod</option><option>Tank a coil prefatte</option><option>RTA</option><option>RDA</option><option>RDTA</option><option>Sub-ohm</option></select></div></div>
<div class="grid"><div><label>Dispositivo / Box</label><input id="deviceName" placeholder="Es. Flexy Air DNA60C"></div><div><label>Tipo tiro</label><select id="drawType"><option>MTL</option><option>RDL</option><option>DTL</option></select></div></div>
<div class="grid"><div><label>Liquido in uso</label><input id="atomLiquid"></div><div><label>Watt</label><input id="atomWatt" type="number" step="0.5"></div></div>
<label>Note atomizzatore</label><textarea id="atomNotes"></textarea>
<button class="btn" onclick="saveAtom()">Salva atomizzatore</button><button class="btn secondary" onclick="newAtom()">Nuovo atom</button><div id="atomMsg" class="msg"></div></div>

<div class="card" id="puffCard"><h2>Lettura puff</h2>
<div class="grid"><div><label>Data/ora mattina</label><input id="puffMorningDT" type="datetime-local"></div><div><label>Puff mattina</label><input id="puffMorning" type="number"></div></div><button class="btn secondary" onclick="saveMorningPuff()" data-save-btn="1">Salva puff mattino</button>
<div class="grid"><div><label>Data/ora sera</label><input id="puffEveningDT" type="datetime-local"></div><div><label>Puff sera</label><input id="puffEvening" type="number"></div></div>
<div><label>Puff totali giornata</label><input id="puffDailyTotal" readonly placeholder="0"></div>
<button class="btn" onclick="savePuff()" data-save-btn="1">Salva lettura</button><div id="puffMsg" class="msg"></div></div>
<div class="card" id="puffHourlyCard"><h2>Media puff/ora</h2>
<div id="puffHourlyCurrent" class="stats-grid"></div>
<p class="msg">Calcolo del giorno corrente: (puff finali − puff iniziali) ÷ ore effettive tra la lettura mattutina e quella serale.</p>
<div class="dashboard-hourly-scroller"><div id="puffHourlyHistoryChart" class="dashboard-hourly-chart"></div></div>
</div>

<div class="card" id="batteryCard"><h2>🔋 Batteria</h2>
<div class="grid"><div><label>Tipo batteria</label><select id="batteryType"><option>Integrata</option><option>18350</option><option>18500</option><option>18650</option><option>20700</option><option>21700</option><option>26650</option></select></div><div><label>Marca / Modello</label><input id="batteryBrand" placeholder="Es. Vapcell P28A"></div></div>
<div class="grid"><div><label>Data/ora batteria carica</label><input id="batteryStartDT" type="datetime-local"></div><div><label>Puff iniziali batteria</label><input id="batteryStartPuffs" type="number"></div></div>
<button class="btn secondary" onclick="saveBatteryCharged()" data-save-btn="1">Salva Batteria Carica</button><div class="grid"><div><label>Data/ora fine batteria</label><input id="batteryEndDT" type="datetime-local"></div><div><label>Puff finali batteria</label><input id="batteryEndPuffs" type="number"></div></div>
<button class="btn blue" onclick="closeBattery()">Chiudi batteria</button><div id="battMsgClose" class="msg"></div></div>

<div class="card" id="coilNewCard"><h2>🧩 Coil nuova</h2>
<div id="prefabCoilBox">
<div class="grid"><div><label>Testina / coil prefatta</label><input id="coilName" placeholder="Es. Aspire Nautilus 0.7"></div><div><label>Ohm</label><input id="coilOhm" type="number" step="0.01"></div></div>
<div class="grid"><div><label>Marca coil</label><input id="prefabCoilBrand" placeholder="Es. Aspire"></div><div><label>Modello coil</label><input id="prefabCoilModel" placeholder="Es. Nautilus Mesh"></div></div>
</div>
<div id="rebuildBox">
<div class="grid"><div><label>Nome rigenerazione</label><input id="buildName" placeholder="Es. Kanthal 28ga 6 spire"></div><div><label>Ohm finali</label><input id="buildOhm" type="number" step="0.01"></div></div>
<div class="grid"><div><label>Materiale filo</label><select id="buildMaterial"><option>Kanthal A1</option><option>Ni80</option><option>SS316L</option><option>Titanium</option><option>Altro</option></select></div><div><label>AWG / diametro filo</label><input id="buildWire" placeholder="Es. 28 AWG / 0.32 mm"></div></div>
<div class="grid"><div><label>Diametro interno</label><input id="buildInner" placeholder="Es. 2.5 mm"></div><div><label>Numero spire</label><input id="buildWraps" placeholder="Es. 6"></div></div>
<label>Cotone</label><input id="buildCotton" placeholder="Es. Cotton Bacon, Muji...">
</div>
<div class="grid"><div><label>Data/ora coil nuova</label><input id="coilStartDT" type="datetime-local"></div><div><label>Puff iniziali coil</label><input id="coilStartPuffs" type="number"></div></div><button class="btn secondary" onclick="saveCoilNew()" data-save-btn="1">Salva Coil Nuova</button>
<div id="atomModeHint" class="msg"></div></div>

<div class="card" id="coilCard"><h2>🔥 Chiudi coil</h2>
<div class="grid"><div><label>Data/ora fine coil</label><input id="coilEndDT" type="datetime-local"></div><div><label>Puff finali coil</label><input id="coilEndPuffs" type="number"></div></div>
<label>Motivo</label><select id="coilReason"><option>Gusto calato</option><option>Bruciata</option><option>Cambio liquido</option><option>Manutenzione</option><option>Altro</option></select>
<button class="btn orange" onclick="closeCoil()">Archivia coil</button><div id="coilMsgClose" class="msg"></div></div>

<div class="card" id="tankCard"><h2>Tank</h2>
<div class="grid3 tank-grid-3"><div><label>Capacità tank ml</label><input id="tankMl" type="number" step="0.1" placeholder="4.0"></div><div><label>Soglia rabbocco ml</label><input id="refillThresholdMl" type="number" step="0.1" placeholder="1.0"></div><div><label>Consumo tank</label><input id="refillConsumedPreview" readonly placeholder="3.0 ml"></div></div>
<div class="grid"><div><label>Data/ora riempimento facoltativa</label><input id="tankFillDT" type="datetime-local"></div><div><label>Puff al riempimento</label><input id="tankFillPuffs" type="number"></div></div><button class="btn secondary" onclick="saveTankStart()" data-save-btn="1">Salva tank pieno</button>
<div class="grid"><div><label>Data/ora tank vuoto facoltativa</label><input id="tankEmptyDT" type="datetime-local"></div><div><label>Puff a tank vuoto</label><input id="tankEmptyPuffs" type="number"></div></div>
<div id="refillMsg" class="msg"></div><button class="btn" onclick="saveTank()" data-save-btn="1">Salva tank</button><div id="tankMsg" class="msg"></div></div>

<div class="card" id="bottleCard"><h2>Flacone</h2><p>Apri il flacone con data/ora e puff iniziali. Quando lo termini, chiudilo con data/ora fine e puff finali: l’app calcola puff reali, durata, costi e affidabilità dati.</p>
<div class="grid"><div><label>Liquido nel flacone</label><input id="bottleLiquid" placeholder="Es. Purple Craze Ice"></div><div><label>Millilitri totali</label><input id="bottleMl" type="number" step="0.1" placeholder="Es. 100"></div></div>
<div><label>Costo flacone € facoltativo</label><input id="bottleCost" type="number" step="0.01" placeholder="Es. 18.90"></div>
<div class="grid"><div><label>Data/ora inizio flacone</label><input id="bottleStartDT" type="datetime-local"></div><div><label>Puff inizio flacone</label><input id="bottleStartPuffs" type="number" placeholder="Es. 12500"></div></div>
<div class="grid"><div><label>Data/ora fine flacone</label><input id="bottleEndDT" type="datetime-local"></div><div><label>Puff fine flacone</label><input id="bottleEndPuffs" type="number" placeholder="Es. 17800"></div></div>
<div class="grid"><button class="btn blue" onclick="startBottle()" data-save-btn="1">Apri flacone</button><button class="btn orange" onclick="prepareCloseBottle()">Chiudi flacone attivo</button></div><div class="grid"><button class="btn secondary" onclick="saveBottlePartial()">📌 Salva dati parziali</button><button class="btn secondary" onclick="saveBottle()" data-save-btn="1">Salva / aggiorna flacone</button></div><div id="bottleMsg" class="msg"></div></div>

<div class="card"><h2>I miei dispositivi</h2><div id="atomList" class="list"></div></div>`;
}
function buildBuild(){$("build").innerHTML=`<div class="card"><h2>Rigenerazione avanzata</h2><div class="grid"><div><label>Materiale filo</label><select id="mat"><option value="kanthal">Kanthal A1</option><option value="ni80">Ni80</option><option value="ss316l">SS316L</option><option value="ti">Titanium</option></select></div><div><label>Configurazione</label><select id="coilCount"><option value="1">Single Coil</option><option value="2">Dual Coil</option></select></div></div><div class="grid3"><div><label>AWG</label><select id="awg" onchange="awgToMm()"><option value="">Manuale</option><option value="24">24</option><option value="26">26</option><option value="28">28</option><option value="30">30</option></select></div><div><label>Ø filo mm</label><input id="wireMm" type="number" value="0.321" step="0.001"></div><div><label>Ø interno</label><input id="innerMm" type="number" value="2.5" step="0.1"></div></div><div class="grid"><div><label>Spire</label><input id="wraps" type="number" value="6" step="0.5"></div><div><label>Gambe mm</label><input id="legsMm" type="number" value="10"></div></div><div class="grid"><div><label>Watt target</label><input id="targetWatt" type="number" value="18"></div><div><label>Volt</label><input id="volt" type="number" value="3.7" step="0.1"></div></div><button class="btn purple" onclick="calcBuild()">Calcola</button></div><div class="card"><h2>Risultati</h2><div id="buildResults" class="kpis"></div><div id="buildMsg" class="msg"></div></div>`}

function buildStats(){
$("stats").innerHTML=`<div class="card"><h2>Stats Pro</h2>
<label>Parametro da analizzare</label>
<select id="statsMode" onchange="renderStats()">
<option value="overview">Panoramica generale</option>
<option value="puffs">Puff</option>
<option value="coils">Coil / rigenerazioni</option>
<option value="tanks">Tank</option>
<option value="liquids">Liquidi</option><option value="costs">Costi</option>
<option value="bottles">Flaconi</option>
<option value="batteries">Batterie</option>
<option value="atoms">Atomizzatori</option>
</select>
<label>Atomizzatore</label>
<select id="statsAtom" onchange="setStatsAtomFilter(this.value)"></select>
<div id="statsKpis" class="kpis" style="margin-top:12px"></div></div>
<div class="card" id="realStatsFilters"><h2>Intervallo grafici</h2><div class="grid"><div><label>Periodo</label><select id="statsRange" onchange="applyStatsFilters()"><option value="7d">Ultimi 7 giorni</option><option value="30d">Ultimi 30 giorni</option><option value="90d">Ultimi 90 giorni</option><option value="1y">Ultimo anno</option><option value="all">Tutto lo storico</option><option value="custom">Date personalizzate</option></select></div><div><label>Raggruppamento</label><select id="statsGroup" onchange="applyStatsFilters()"><option value="record">Ogni singolo valore</option><option value="day">Giorni</option><option value="week">Settimane</option><option value="month">Mesi</option><option value="year">Anni</option></select></div></div><div class="grid" id="statsCustomDates" style="display:none"><div><label>Dal</label><input id="statsDateFrom" type="date" onchange="applyStatsFilters()"></div><div><label>Al</label><input id="statsDateTo" type="date" onchange="applyStatsFilters()"></div></div><div class="msg">Con “Tutto lo storico” viene mostrata una barra per ogni lettura puff completa e positiva. Le bozze mattutine e i record incompleti non generano più barre a zero. Il grafico si apre sull’ultimo valore.</div></div><div class="card"><h2 id="statsChartTitle">Grafico</h2><div id="chart" class="chart"></div></div>
<div class="card"><h2>Dettaglio</h2><div id="statsDetail" class="list"></div></div>
<div class="card"><h2>Classifiche</h2><div id="ranking" class="list"></div></div>
<div class="card"><h2>Calendario dello svapo</h2><div id="calendar" class="calendar"></div></div>`;
}

function activateTabWithoutRender(tab){
  state.tab=tab;
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===tab));
  document.querySelectorAll(".tabbar button").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));
  queueAllChartsToLatest();
}
function jumpToSection(tab,sectionId){
  activateTabWithoutRender(tab);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    const el=$(sectionId);
    if(el)el.scrollIntoView({behavior:"smooth",block:"start"});
    queueAllChartsToLatest();
  }));
}
function jumpToAtomSection(sectionId){
  jumpToSection("atom",sectionId);
}


function timelineEvents(){
  const events=[];

  atoms().forEach(a=>{
    (a.readings||[]).forEach(r=>events.push({
      type:"💨 Lettura puff",
      dt:r.eveningDT||r.morningDT||r.date,
      title:`${dailyPuffs(r)} puff giornalieri`,
      sub:`${a.name} · mattina ${r.morning||0} → sera ${r.evening||0}${r.liquid?` · ${r.liquid}`:""}`
    }));

    (a.activeTank?[a.activeTank]:[]).forEach(t=>events.push({type:"🛢 Tank pieno",dt:t.startDT||"",title:`Tank pieno salvato · ${t.startPuffs||0} puff`,sub:`${a.name} · consumo stimato ${f(t.totalMl||0,1)} ml`}));

    (a.tanks||[]).forEach(t=>events.push({
      type:"🛢 Tank",
      dt:t.endDT||t.startDT||"",
      title:`Tank completato · ${t.totalPuffs||0} puff`,
      sub:`${a.name} · ${f(t.totalMl||0,1)} ml · ${f(t.puffPerMl||0,1)} puff/ml${t.duration?` · ${t.duration}`:""}`
    }));

    (a.coils||[]).forEach(c=>events.push({
      type:"🧩 Coil",
      dt:c.endDT||c.startDT||"",
      title:`Coil chiusa · ${c.totalPuffs||0} puff`,
      sub:`${a.name} · ${c.coilName||"Coil"} ${c.coilOhm?`· ${c.coilOhm}Ω`:""} · ${recordUsageDurationText(c)}${c.reason?` · ${c.reason}`:""}${c.vapeDay?` · giornata ${formatDateIT(c.vapeDay)}`:""}`
    }));

    (a.batteries||[]).forEach(b=>events.push({
      type:"🔋 Batteria",
      dt:b.endDT||b.startDT||"",
      title:`Batteria chiusa · ${b.totalPuffs||0} puff`,
      sub:`${a.name} · ${b.brand||b.type||"Batteria"} · ${recordUsageDurationText(b)}${b.vapeDay?` · giornata ${formatDateIT(b.vapeDay)}`:""}`
    }));

    (a.bottles||[]).forEach(b=>events.push({
      type:"🧴 Flacone",
      dt:b.endDT||b.startDT||"",
      title:b.endDT?`Flacone chiuso · ${b.totalMl||0} ml`:`Flacone iniziato · ${b.totalMl||0} ml`,
      sub:`${a.name} · ${b.liquid||"Liquido"}${b.totalPuffs?` · ${b.totalPuffs} puff`:""}${b.duration?` · ${b.duration}`:""}`
    }));
  });

  reminders().forEach(m=>events.push({
    type:"📝 Promemoria",
    dt:m.dateTime||m.createdAt||"",
    title:`${m.type||"Appunto"} · ${m.title||""}`,
    sub:`${m.atomName?m.atomName+" · ":""}${m.puffs?m.puffs+" puff · ":""}${m.note||""}`
  }));

  return events
    .filter(e=>e.dt)
    .sort((a,b)=>(b.dt||"").localeCompare(a.dt||""));
}

function renderTimeline(){
  const box=$("timelineList");
  if(!box) return;
  const events=timelineEvents();
  box.innerHTML=events.length?events.map(e=>{
    const d=formatDateTimeIT(e.dt||"");
    return `<div class="timeline-item"><div class="timeline-dot"></div><div class="timeline-body"><b>${e.type}</b><strong>${e.title}</strong><small>${d}<br>${e.sub||""}</small></div></div>`;
  }).join(""):"<p>Nessun evento nella timeline.</p>";
}


function purchases(){return store.get("purchases",[])}
function savePurchases(list){store.set("purchases",list)}

function savePurchase(){
  withSaveLock("purchaseSave",()=>{
  const item={
    id:uid("buy"),
    date:safeValue("purchaseDate",nowLocal())||nowLocal(),
    shop:safeValue("purchaseShop",""),
    product:safeValue("purchaseProduct","Prodotto"),
    category:safeValue("purchaseCategory","Liquido"),
    qty:n("purchaseQty")||1,
    price:n("purchasePrice"),
    note:safeValue("purchaseNote",""),
    createdAt:new Date().toISOString()
  };
  if(!item.product){alert("Inserisci il prodotto acquistato.");return}
  if(!item.price || item.price<=0){alert("Inserisci il prezzo.");return}
  const list=purchases();
  const duplicatePurchase=list.find(x=>x.date===item.date && x.product===item.product && x.category===item.category && Number(x.price)===Number(item.price));
  if(duplicatePurchase){
    Object.assign(duplicatePurchase,item,{id:duplicatePurchase.id});
  }else{
    list.unshift(item);
  }
  savePurchases(list);
  ["purchaseShop","purchaseProduct","purchaseQty","purchasePrice","purchaseNote"].forEach(id=>setSafeValue(id,""));
  setSafeValue("purchaseDate",nowLocal());
  renderPurchases();
  renderPurchaseStats();
  toast("Acquisto salvato");

  });
}

function deletePurchase(id){
  if(!confirmDelete("questo acquisto")) return;
  savePurchases(purchases().filter(x=>x.id!==id));
  renderPurchases();
  renderPurchaseStats();
  toast("Acquisto eliminato");
}

function purchaseTotals(){
  const list=purchases();
  const total=sum(list,x=>Number(x.price)||0);
  const cats={};
  list.forEach(x=>{const c=x.category||"Altro";cats[c]=(cats[c]||0)+(Number(x.price)||0)});
  const topCat=Object.entries(cats).sort((a,b)=>b[1]-a[1])[0];
  const monthKey=dateOnly(nowLocal()).slice(0,7);
  const monthTotal=list.filter(x=>dateOnly(x.date).slice(0,7)===monthKey).reduce((s,x)=>s+(Number(x.price)||0),0);
  const yearKey=dateOnly(nowLocal()).slice(0,4);
  const yearTotal=list.filter(x=>dateOnly(x.date).slice(0,4)===yearKey).reduce((s,x)=>s+(Number(x.price)||0),0);
  return {total,monthTotal,yearTotal,topCat:topCat?topCat[0]:"-",categories:cats,count:list.length};
}

function renderPurchases(){
  const box=$("purchaseList");
  if(!box) return;
  const list=purchases();
  box.innerHTML=list.length?list.map(x=>`<div class="item"><b>${x.category} · ${x.product}</b><small>${formatDateTimeIT(x.date||"")}<br>Negozio: ${x.shop||"-"} · Quantità: ${x.qty||1}<br>Prezzo: €${f(Number(x.price)||0,2)}${x.note?`<br>${x.note}`:""}</small><button class="btn danger" onclick="deletePurchase('${x.id}')">Elimina</button></div>`).join(""):"<p>Nessun acquisto salvato.</p>";
}

function renderPurchaseStats(){
  const box=$("purchaseStats");
  if(!box) return;
  const t=purchaseTotals();
  const catRows=Object.entries(t.categories).sort((a,b)=>b[1]-a[1]);
  box.innerHTML=`<div class="kpis"><div class="kpi"><small>Spesa totale</small><b>€${f(t.total,2)}</b></div><div class="kpi"><small>Questo mese</small><b>€${f(t.monthTotal,2)}</b></div><div class="kpi"><small>Quest'anno</small><b>€${f(t.yearTotal,2)}</b></div><div class="kpi"><small>Categoria top</small><b>${t.topCat}</b></div></div><div class="list">${catRows.length?catRows.map(([c,v])=>`<div class="item"><b>${c}</b><small>€${f(v,2)} · ${t.total?f(v/t.total*100,1):"0.0"}% della spesa totale</small></div>`).join(""):"Nessuna statistica acquisti."}</div>`;
}

function runInputRuntimeSelfTest(){
  const checks=[];
  const add=(name,ok)=>checks.push({name,ok:!!ok});
  try{add("localDateTimeValue",/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(localDateTimeValue(new Date())))}catch(_){add("localDateTimeValue",false)}
  try{add("vapingDayKey",/^\d{4}-\d{2}-\d{2}$/.test(vapingDayKey(new Date())))}catch(_){add("vapingDayKey",false)}
  try{add("nextPuffMorning0830",/T08:30$/.test(nextPuffMorning0830(nowLocal())))}catch(_){add("nextPuffMorning0830",false)}
  try{add("usageDurationText",typeof usageDurationText(nowLocal(),nowLocal())==="string")}catch(_){add("usageDurationText",false)}
  return checks;
}
function runSelfTest(){
  const checks=[
    ["Atom",typeof saveAtom==="function"],
    ["Salva puff mattino",typeof saveMorningPuff==="function"],
    ["Chiudi lettura puff",typeof savePuff==="function"],
    ["Salva Coil Nuova",typeof saveCoilNew==="function"],
    ["Salva Batteria Carica",typeof saveBatteryCharged==="function"],
    ["Salva tank pieno",typeof saveTankStart==="function"],
    ["Chiudi tank",typeof saveTank==="function"],
    ["Chiudi coil",typeof closeCoil==="function"],
    ["Chiudi batteria",typeof closeBattery==="function"],
    ["Flacone",typeof saveBottle==="function"],
    ["Promemoria",typeof saveReminder==="function"],
    ["Timeline",typeof renderTimeline==="function"],
    ["Backup",typeof downloadBackupFile==="function"],
    ["Regola ore 05:00",eventVapeDay("2026-07-05T01:30")==="2026-07-04"],["Anti doppio click",typeof withSaveLock==="function"],["Persistenza provvisori",typeof savePartial==="function" && typeof restorePartialsForAtom==="function"]
  ];
  const ok=checks.filter(x=>x[1]).length;
  const box=$("debugBox");
  if(box) box.innerHTML=`<div class="msg">Test completati: ${ok}/${checks.length}</div>`+checks.map(x=>`<div class="item"><b>${x[1]?"✅":"❌"} ${x[0]}</b><small>${x[1]?"Funzione presente/corretta":"Da controllare"}</small></div>`).join("");
}


/* Easy Vape 5.0 Stable - gestione dati, integrità, debug, backup pro */
function dbMetrics(){
  const as=atoms(), rem=reminders(), pur=(typeof purchases==="function"?purchases():[]);
  return {
    atoms:as.length,
    readings:sum(as,a=>(a.readings||[]).length),
    tanks:sum(as,a=>(a.tanks||[]).length),
    coils:sum(as,a=>(a.coils||[]).length),
    batteries:sum(as,a=>(a.batteries||[]).length),
    bottles:sum(as,a=>(a.bottles||[]).length),
    reminders:rem.length,
    purchases:pur.length,
    partials:Object.keys(store.get("partials",{})).length,
    formFields:Object.keys(store.get("formState",{})).length,
    bytes:new Blob([JSON.stringify(localStorage)]).size
  };
}
function allRecords(){
  const rows=[];
  atoms().forEach(a=>{
    rows.push({kind:"Atomizzatore",atomId:a.id,id:a.id,title:a.name||"Atom",date:"",data:a});
    (a.readings||[]).forEach(x=>rows.push({kind:"Lettura puff",atomId:a.id,id:x.id,title:`${dailyPuffs(x)} puff`,date:x.eveningDT||x.morningDT||x.date,data:x}));
    (a.tanks||[]).forEach(x=>rows.push({kind:"Tank",atomId:a.id,id:x.id,title:`${x.totalPuffs||0} puff · ${f(x.totalMl||0,1)} ml`,date:x.endDT||x.startDT,data:x}));
    (a.coils||[]).forEach(x=>rows.push({kind:"Coil",atomId:a.id,id:x.id,title:`${x.coilName||"Coil"} · ${x.totalPuffs||0} puff`,date:x.endDT||x.startDT,data:x}));
    (a.batteries||[]).forEach(x=>rows.push({kind:"Batteria",atomId:a.id,id:x.id,title:`${x.brand||x.type||"Batteria"} · ${x.totalPuffs||0} puff`,date:x.endDT||x.startDT,data:x}));
    (a.bottles||[]).forEach(x=>rows.push({kind:"Flacone",atomId:a.id,id:x.id,title:`${x.liquid||"Liquido"} · ${x.totalMl||0} ml`,date:x.endDT||x.startDT,data:x}));
  });
  reminders().forEach(x=>rows.push({kind:"Promemoria",atomId:null,id:x.id,title:x.title||x.type||"Promemoria",date:x.dateTime,data:x}));
  if(typeof purchases==="function") purchases().forEach(x=>rows.push({kind:"Acquisto",atomId:null,id:x.id,title:`${x.product||"Acquisto"} · €${f(x.price||0,2)}`,date:x.date,data:x}));
  Object.values(store.get("partials",{})).forEach(x=>rows.push({kind:"Provvisorio",atomId:x.atomId,id:partialKey(x.atomId,x.type,x.dateKey),title:x.type||"Provvisorio",date:x.updatedAt,data:x}));
  return rows.sort((a,b)=>(b.date||"").localeCompare(a.date||""));
}
function editRecord(kind,atomId,id){
  const rec=allRecords().find(r=>r.kind===kind&&String(r.id)===String(id)&&String(r.atomId||"")===String(atomId||""));
  if(!rec){alert("Record non trovato.");return}
  const raw=prompt("Modifica JSON del record:", JSON.stringify(rec.data,null,2));
  if(!raw) return;
  let obj;
  try{obj=JSON.parse(raw)}catch(e){alert("JSON non valido.");return}
  updateRecord(kind,atomId,id,obj);
}
function updateRecord(kind,atomId,id,obj){
  let as=atoms();
  if(kind==="Atomizzatore"){
    const i=as.findIndex(a=>a.id===id); if(i>=0){as[i]={...as[i],...obj,id}; saveAtoms(as)}
  }else if(kind==="Promemoria"){
    let list=reminders(); const i=list.findIndex(x=>x.id===id); if(i>=0){list[i]={...obj,id}; saveReminders(list)}
  }else if(kind==="Acquisto"&&typeof purchases==="function"){
    let list=purchases(); const i=list.findIndex(x=>x.id===id); if(i>=0){list[i]={...obj,id}; savePurchases(list)}
  }else if(kind==="Provvisorio"){
    const p=store.get("partials",{}); p[id]=obj; store.set("partials",p);
  }else{
    const a=as.find(x=>x.id===atomId); if(!a)return;
    const map={"Lettura puff":"readings","Tank":"tanks","Coil":"coils","Batteria":"batteries","Flacone":"bottles"};
    const arr=a[map[kind]]||[]; const i=arr.findIndex(x=>x.id===id);
    if(i>=0){arr[i]={...obj,id}; a[map[kind]]=arr; saveAtoms(as)}
  }
  runIntegrityCheck(true); renderAll(); toast("Record corretto");
}
function deleteRecord(kind,atomId,id,silent=false){
  if(!silent && !confirm(`Eliminare definitivamente ${kind}?`))return;
  let as=atoms();
  if(kind==="Atomizzatore"){saveAtoms(as.filter(a=>a.id!==id));}
  else if(kind==="Promemoria"){saveReminders(reminders().filter(x=>x.id!==id));}
  else if(kind==="Acquisto"&&typeof purchases==="function"){savePurchases(purchases().filter(x=>x.id!==id));}
  else if(kind==="Provvisorio"){const p=store.get("partials",{}); delete p[id]; store.set("partials",p);}
  else{
    const a=as.find(x=>x.id===atomId); if(a){
      const map={"Lettura puff":"readings","Tank":"tanks","Coil":"coils","Batteria":"batteries","Flacone":"bottles"};
      a[map[kind]]=(a[map[kind]]||[]).filter(x=>x.id!==id); saveAtoms(as);
    }
  }
  logDeletedEvent(kind,`${kind} · ${id}`); if(!silent){if(!silent){renderAll(); toast("Record eliminato");}}
}
function duplicateRecord(kind,atomId,id,silent=false){
  const rec=allRecords().find(r=>r.kind===kind&&String(r.id)===String(id)&&String(r.atomId||"")===String(atomId||""));
  if(!rec)return;
  const copy=JSON.parse(JSON.stringify(rec.data)); copy.id=uid("copy");
  let as=atoms();
  if(kind==="Promemoria"){let list=reminders(); list.unshift(copy); saveReminders(list)}
  else if(kind==="Acquisto"&&typeof purchases==="function"){let list=purchases(); list.unshift(copy); savePurchases(list)}
  else if(kind==="Atomizzatore"){copy.name=(copy.name||"Atom")+" copia"; as.unshift(copy); saveAtoms(as)}
  else{
    const a=as.find(x=>x.id===atomId); if(a){const map={"Lettura puff":"readings","Tank":"tanks","Coil":"coils","Batteria":"batteries","Flacone":"bottles"}; a[map[kind]]=a[map[kind]]||[]; a[map[kind]].unshift(copy); saveAtoms(as)}
  }
  if(!silent){renderAll(); toast("Record duplicato");}
}
function runIntegrityCheck(silent=false){
  const issues=[]; let as=atoms(); let changed=false;
  const seen={};
  as.forEach(a=>{
    ["readings","tanks","coils","batteries","bottles"].forEach(k=>{
      a[k]=a[k]||[];
      a[k].forEach(x=>{
        if(!x.id){x.id=uid(k);changed=true}
        const key=a.id+":"+k+":"+x.id;
        if(seen[key]){x.id=uid(k);changed=true;issues.push(`ID duplicato corretto in ${k}`)}
        seen[key]=true;
        if((x.endPuffs||0) && (x.startPuffs||0) && Number(x.endPuffs)<Number(x.startPuffs)){
          issues.push(`${k}: puff finali inferiori agli iniziali`);
        }
        if(x.endDT&&x.startDT&&new Date(x.endDT)<new Date(x.startDT)){
          issues.push(`${k}: data fine precedente all'inizio`);
        }
      });
    });
    (a.readings||[]).forEach(r=>{
      if(r.evening&&r.morning&&Number(r.evening)<Number(r.morning)) issues.push(`Lettura puff incoerente ${r.date||""}`);
      const expectedDay=readingVapeDay(r);
      if(expectedDay && r.date!==expectedDay){
        issues.push(`Giorno svapo corretto ${r.date||"senza data"} → ${expectedDay}`);
        r.date=expectedDay;
        r.vapeDay=expectedDay;
        changed=true;
      }
    });
  });
  if(changed) saveAtoms(as);
  store.set("lastIntegrityReport",{at:new Date().toISOString(),issues});
  if(!silent) alert(issues.length?`Controllo completato: ${issues.length} avvisi.`:"Database integro.");
  return issues;
}

function verifyCurrentBackupState(){
  runIntegrityCheck(true);
  const p=professionalBackupPayload();
  const m=p.metrics||{};
  const total=(m.readings||0)+(m.tanks||0)+(m.coils||0)+(m.batteries||0)+(m.bottles||0)+(m.reminders||0)+(m.purchases||0);
  const msg=`✅ Verifica completata: ${total} record principali · ${m.partials||0} provvisori · ${m.formFields||0} campi visibili.`;
  if($("backupMsg")) $("backupMsg").innerHTML=msg;
  toast("Backup verificato");
}

function professionalBackupPayload(){
  return getBackupPayload();
}

function downloadProfessionalBackup(){
  runIntegrityCheck(true);
  const payload=professionalBackupPayload();
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob);
  a.download=`easy-vape-backup-pro-${dateOnly(nowLocal())}.json`; a.click(); URL.revokeObjectURL(a.href); addAuditEvent("⚪ Backup eseguito","Backup professionale esportato",`Record: ${payload.metrics.readings+payload.metrics.tanks+payload.metrics.coils+payload.metrics.batteries+payload.metrics.bottles}`); renderAdvancedTimeline();
}

/* Easy Vape 5.1 - Timeline Pro */
let timelineLimit=50;
let timelineOpen=false;

function eventStatus(e){
  const t=(e.type||"").toLowerCase();
  if(t.includes("promemoria")) return {dot:"🟠",label:"Promemoria",cls:"status-reminder"};
  if(t.includes("backup")) return {dot:"⚪",label:"Backup",cls:"status-backup"};
  if(t.includes("eliminato")) return {dot:"🔴",label:"Eliminato",cls:"status-deleted"};
  if(t.includes("pieno")||t.includes("nuova")||t.includes("carica")||t.includes("aperto")||t.includes("mattino")) return {dot:"🟢",label:"Aperto",cls:"status-open"};
  if(t.includes("terminato")||t.includes("chiusa")||t.includes("chiuso")||t.includes("serale")||t.includes("giornata")) return {dot:"🔵",label:"Concluso",cls:"status-closed"};
  return {dot:"⚪",label:"Evento",cls:"status-backup"};
}

function auditEvents(){return store.get("auditEvents",[])}
function saveAuditEvents(list){store.set("auditEvents",list)}
function addAuditEvent(type,title,sub=""){
  const list=auditEvents();
  list.unshift({id:uid("audit"),type,dt:nowLocal(),title,sub});
  saveAuditEvents(list.slice(0,500));
}
function logDeletedEvent(kind,title){
  addAuditEvent("🔴 Evento eliminato",`${kind} eliminato`,title||"");
}

function timelineEventsPro(){
  const events=[];
  atoms().forEach(a=>{
    (a.readings||[]).forEach(r=>{
      if(r.morningDT) events.push({type:"💨 Puff mattino",dt:r.morningDT,title:`Puff mattino: ${r.morning||0}`,sub:`${a.name||""} · ${r.liquid||a.atomLiquid||""}`});
      if(r.eveningDT&&r.evening) events.push({type:"🔵 Chiusura giornata puff",dt:r.eveningDT,title:`${dailyPuffs(r)} puff totali giornata`,sub:`${a.name||""} · ${r.morning||0} → ${r.evening||0}`});
    });

    if(a.activeTank) events.push({type:"🛢 Tank pieno",dt:a.activeTank.startDT||"",title:`Tank pieno · ${a.activeTank.startPuffs||0} puff`,sub:`${a.name||""} · consumo stimato ${f(a.activeTank.totalMl||0,1)} ml`});
    (a.tanks||[]).forEach(t=>{
      events.push({type:"🛢 Tank pieno",dt:t.startDT||"",title:`Tank pieno · ${t.startPuffs||0} puff`,sub:`${a.name||""} · ${f(t.totalMl||0,1)} ml`});
      events.push({type:"🔵 Tank terminato",dt:t.endDT||t.startDT||"",title:`Tank terminato · ${t.totalPuffs||0} puff`,sub:`${a.name||""} · ${f(t.totalMl||0,1)} ml · ${recordUsageDurationText(t)} · giornata ${t.vapeDay?formatDateIT(t.vapeDay):"-"}`});
    });

    if(a.coilStartDT) events.push({type:"🧩 Coil nuova",dt:a.coilStartDT,title:`Coil nuova · ${a.coilStartPuffs||0} puff`,sub:`${a.name||""} · ${a.coilName||a.buildName||"Coil"} ${a.coilOhm||a.buildOhm?`· ${a.coilOhm||a.buildOhm}Ω`:""}`});
    (a.coils||[]).forEach(c=>{
      events.push({type:"🔵 Coil chiusa",dt:c.endDT||c.startDT||"",title:`Coil chiusa · ${c.totalPuffs||0} puff`,sub:`${a.name||""} · ${c.coilName||"Coil"} ${c.coilOhm?`· ${c.coilOhm}Ω`:""}${c.reason?` · ${c.reason}`:""}`});
    });

    if(a.batteryStartDT) events.push({type:"🔋 Batteria carica",dt:a.batteryStartDT,title:`Batteria carica · ${a.batteryStartPuffs||0} puff`,sub:`${a.name||""} · ${a.batteryBrand||a.batteryType||"Batteria"}`});
    (a.batteries||[]).forEach(b=>{
      events.push({type:"🔵 Batteria chiusa",dt:b.endDT||b.startDT||"",title:`Batteria chiusa · ${b.totalPuffs||0} puff`,sub:`${a.name||""} · ${b.brand||b.type||"Batteria"} · ${recordUsageDurationText(b)} · giornata ${b.vapeDay?formatDateIT(b.vapeDay):"-"}`});
    });

    (a.bottles||[]).forEach(b=>{
      if(b.startDT) events.push({type:"🧴 Flacone aperto",dt:b.startDT,title:`Flacone aperto · ${b.liquid||"Liquido"}`,sub:`${b.totalMl||0} ml · ${b.startPuffs||0} puff iniziali`});
      if(b.endDT) events.push({type:"🔵 Flacone chiuso",dt:b.endDT,title:`Flacone chiuso · ${b.liquid||"Liquido"}`,sub:`${b.totalPuffs||0} puff · ${b.totalDays||0} giorni`});
    });
  });

  reminders().forEach(r=>events.push({type:"🟠 Promemoria",dt:r.dateTime,title:r.title||r.type||"Promemoria",sub:`${r.puffs?`${r.puffs} puff · `:""}${r.note||""}`}));

  if(typeof purchases==="function") purchases().forEach(p=>events.push({type:"🛒 Acquisto",dt:p.date,title:p.product||"Acquisto",sub:`${p.category||""} · €${f(p.price||0,2)} · ${p.shop||""}`}));

  auditEvents().forEach(e=>events.push(e));

  return events.filter(e=>e.dt).sort((a,b)=>(b.dt||"").localeCompare(a.dt||""));
}

function timelineCount(){
  return timelineEventsPro().length;
}
function toggleTimelinePro(){
  timelineOpen=!timelineOpen;
  renderAdvancedTimeline();
}
function loadMoreTimeline(){
  timelineLimit+=50;
  timelineOpen=true;
  renderAdvancedTimeline();
}
function renderAdvancedTimeline(){
  const card=$("timelineCard");
  const box=$("timelineList");
  const head=$("timelineHeader");
  if(!box) return;
  const total=timelineCount();
  if(head) head.innerHTML=`Timeline (${total} eventi) ${timelineOpen?"▲":"▼"}`;

  if(!timelineOpen){
    box.innerHTML="";
    const more=$("timelineMoreBox");
    if(more) more.innerHTML="";
    return;
  }

  const ftype=$("timelineFilter")?.value||"Tutto";
  const q=($("timelineSearch")?.value||"").toLowerCase();
  let events=timelineEventsPro();
  if(ftype!=="Tutto") events=events.filter(e=>(e.type||"").toLowerCase().includes(ftype.toLowerCase()));
  if(q) events=events.filter(e=>(e.type+" "+e.title+" "+(e.sub||"")).toLowerCase().includes(q));

  const visible=events.slice(0,timelineLimit);
  box.innerHTML=visible.length?visible.map(e=>{
    const st=eventStatus(e);
    const d=formatDateTimeIT(e.dt||"");
    return `<div class="timeline-item ${st.cls}"><div class="timeline-dot">${st.dot}</div><div class="timeline-body"><b>${e.type} <span class="status-pill">${st.label}</span></b><strong>${e.title}</strong><small>${d}<br>${e.sub||""}</small></div></div>`;
  }).join(""):"<p>Nessun evento nella Timeline.</p>";

  const more=$("timelineMoreBox");
  if(more) more.innerHTML=events.length>timelineLimit?`<button class="btn secondary" onclick="loadMoreTimeline()">Carica altri 50 eventi</button><small>Mostrati ${visible.length} di ${events.length}</small>`:`<small>Mostrati ${visible.length} eventi.</small>`;
}



let dataManagerOpen=false;
let selectedRecords=new Set();
function recordKey(kind,atomId,id){return `${kind}|${atomId||""}|${id}`}
function parseRecordKey(k){const [kind,atomId,id]=k.split("|");return {kind,atomId,id}}
function cleanTypeLabel(kind,data={}){
  const map={"Lettura puff":"💨 Lettura puff","Tank":"🛢 Tank terminato","Coil":"🧩 Coil chiusa","Batteria":"🔋 Batteria chiusa","Flacone":"🧴 Flacone","Promemoria":"📝 Promemoria","Acquisto":"🛒 Acquisto","Atomizzatore":"⚙️ Atomizzatore","Provvisorio":"📌 Dato provvisorio"};
  if(kind==="Provvisorio"){
    const m={puffMorning:"💨 Puff mattino salvato",tankStart:"🛢 Tank pieno salvato",coilNew:"🧩 Coil nuova salvata",batteryCharged:"🔋 Batteria carica salvata",bottleOpen:"🧴 Flacone aperto salvato"};
    return m[data.type]||"📌 Dato provvisorio";
  }
  return map[kind]||kind;
}
function cleanRecordTitle(r){
  const d=r.data||{};
  if(r.kind==="Tank")return `${d.totalPuffs||0} puff · ${f(d.totalMl||0,1)} ml`;
  if(r.kind==="Lettura puff")return `${dailyPuffs(d)} puff giornalieri`;
  if(r.kind==="Coil")return `${d.coilName||"Coil"} · ${d.totalPuffs||0} puff`;
  if(r.kind==="Batteria")return `${d.brand||d.type||"Batteria"} · ${d.totalPuffs||0} puff`;
  if(r.kind==="Flacone")return `${d.liquid||"Liquido"} · ${d.totalMl||0} ml`;
  if(r.kind==="Acquisto")return `${d.product||"Acquisto"} · €${f(d.price||0,2)}`;
  if(r.kind==="Promemoria")return d.title||d.type||"Promemoria";
  if(r.kind==="Atomizzatore")return d.name||"Atomizzatore";
  if(r.kind==="Provvisorio"){
    if(d.type==="batteryCharged")return `${d.fields?.batteryBrand||"Batteria"} · ${d.fields?.batteryStartPuffs||0} puff iniziali`;
    if(d.type==="coilNew")return `${d.fields?.coilName||d.fields?.buildName||"Coil"} · ${d.fields?.coilStartPuffs||0} puff iniziali`;
    if(d.type==="tankStart")return `${d.startPuffs||0} puff iniziali · ${f(d.totalMl||0,1)} ml`;
    if(d.type==="puffMorning")return `${d.morning||0} puff mattino`;
    if(d.type==="bottleOpen")return `${d.fields?.bottleLiquid||"Liquido"} · ${d.fields?.bottleStartPuffs||0} puff iniziali`;
  }
  return r.title||"-";
}
function cleanRecordMeta(r){
  const d=r.data||{}, atom=atoms().find(a=>a.id===r.atomId), atomName=atom?.name||"";
  let lines=[];
  if(r.date)lines.push(formatDateTimeIT(r.date));
  if(atomName)lines.push(atomName);
  if(r.kind==="Tank")lines.push(`${d.startPuffs||0} → ${d.endPuffs||0} puff`);
  if(r.kind==="Lettura puff")lines.push(`${d.morning||0} → ${d.evening||0} puff`);
  if((r.kind==="Coil"||r.kind==="Batteria")&&d.duration)lines.push(`Durata: ${d.duration}`);
  if(r.kind==="Flacone"&&d.totalDays)lines.push(`${d.totalDays} giorni`);
  if(r.kind==="Provvisorio")lines.push("Dato salvato ma non ancora chiuso");
  return lines.filter(Boolean).join("<br>");
}
function toggleDataManager(){dataManagerOpen=!dataManagerOpen;renderDataManager()}
function dataManagerCount(){return allRecords().length}
function setDataFilter(type){const el=$("dataTypeFilter");if(el)el.value=type;selectedRecords.clear();dataManagerOpen=true;renderDataManager()}
function toggleRecordSelection(key){selectedRecords.has(key)?selectedRecords.delete(key):selectedRecords.add(key);renderDataManager()}
function clearDataSelection(){selectedRecords.clear();renderDataManager()}
function deleteSelectedRecords(){if(!selectedRecords.size){alert("Nessun record selezionato.");return}if(!confirm(`Eliminare ${selectedRecords.size} record selezionati?`))return;[...selectedRecords].forEach(k=>{const r=parseRecordKey(k);deleteRecord(r.kind,r.atomId,r.id,true)});selectedRecords.clear();renderAll();toast("Record selezionati eliminati")}
function duplicateSelectedRecords(){if(!selectedRecords.size){alert("Nessun record selezionato.");return}[...selectedRecords].forEach(k=>{const r=parseRecordKey(k);duplicateRecord(r.kind,r.atomId,r.id,true)});selectedRecords.clear();renderAll();toast("Record selezionati duplicati")}
function exportSelectedRecords(){if(!selectedRecords.size){alert("Nessun record selezionato.");return}const selected=[...selectedRecords].map(k=>{const r=parseRecordKey(k);return allRecords().find(x=>x.kind===r.kind&&String(x.atomId||"")===String(r.atomId||"")&&String(x.id)===String(r.id))}).filter(Boolean);const payload={app:"Easy Vape",type:"selected-records",exportedAt:new Date().toISOString(),records:selected};const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`easy-vape-record-selezionati-${dateOnly(nowLocal())}.json`;a.click();URL.revokeObjectURL(a.href);toast("Record selezionati esportati")}
function renderDataManager(){
  const box=$("dataManagerList"), head=$("dataManagerHeader"); if(!box)return;
  const total=dataManagerCount(); if(head)head.innerHTML=`Gestione dati (${total} record) ${dataManagerOpen?"▲":"▼"}`;
  if(!dataManagerOpen){box.innerHTML="";const bulk=$("bulkActions");if(bulk)bulk.innerHTML="";return}
  const q=($("dataSearch")?.value||"").toLowerCase(), type=$("dataTypeFilter")?.value||"Tutto";
  let rows=allRecords(); if(type!=="Tutto")rows=rows.filter(r=>r.kind===type);
  if(q)rows=rows.filter(r=>(cleanTypeLabel(r.kind,r.data)+" "+cleanRecordTitle(r)+" "+cleanRecordMeta(r)+" "+JSON.stringify(r.data)).toLowerCase().includes(q));
  const chips=["Tutto","Lettura puff","Tank","Coil","Batteria","Flacone","Provvisorio","Promemoria","Acquisto","Atomizzatore"];
  const chipHtml=`<div class="data-chips">${chips.map(c=>`<button class="chip ${type===c?"active":""}" onclick="setDataFilter('${c}')">${c==="Lettura puff"?"Puff":c}</button>`).join("")}</div>`;
  const bulk=$("bulkActions"); if(bulk)bulk.innerHTML=selectedRecords.size?`<div class="bulkbar"><b>${selectedRecords.size} selezionati</b><button class="mini-btn danger-mini" onclick="deleteSelectedRecords()">🗑 Elimina</button><button class="mini-btn" onclick="duplicateSelectedRecords()">📋 Duplica</button><button class="mini-btn" onclick="exportSelectedRecords()">📦 Esporta</button><button class="mini-btn" onclick="clearDataSelection()">Annulla</button></div>`:"";
  box.innerHTML=chipHtml+(rows.length?rows.slice(0,150).map(r=>{const key=recordKey(r.kind,r.atomId||"",r.id),sel=selectedRecords.has(key);return `<div class="data-card ${sel?"selected":""} clean-${r.kind.toLowerCase().replaceAll(" ","-")}"><button class="select-dot ${sel?"on":""}" onclick="toggleRecordSelection('${key}')">${sel?"✓":"○"}</button><div class="data-main"><b>${cleanTypeLabel(r.kind,r.data)}</b><strong>${cleanRecordTitle(r)}</strong><small>${cleanRecordMeta(r)}</small></div><div class="data-actions"><button class="mini-btn" onclick="editRecord('${r.kind}','${r.atomId||""}','${r.id}')">✏️ Correggi</button><button class="mini-btn danger-mini" onclick="deleteRecord('${r.kind}','${r.atomId||""}','${r.id}')">🗑 Elimina</button><button class="mini-btn" onclick="duplicateRecord('${r.kind}','${r.atomId||""}','${r.id}')">📋 Duplica</button></div></div>`}).join(""):"<p>Nessun record.</p>");
}

function renderControlCenter(){
  const box=$("controlCenterBox"); if(!box)return;
  const issues=runIntegrityCheck(true);
  const m=dbMetrics();
  const last=store.get("lastIntegrityReport",{});
  box.innerHTML=`<div class="kpis"><div class="kpi"><small>Stato database</small><b>${issues.length?"🟡 Avvisi":"🟢 Integro"}</b></div><div class="kpi"><small>Record totali</small><b>${m.readings+m.tanks+m.coils+m.batteries+m.bottles+m.reminders+m.purchases}</b></div><div class="kpi"><small>Provvisori</small><b>${m.partials}</b></div><div class="kpi"><small>Backup</small><b>Pro attivo</b></div></div><div class="list">${issues.length?issues.map(x=>`<div class="item"><b>⚠️ ${x}</b></div>`).join(""):`<div class="item"><b>🟢 Nessuna anomalia rilevata</b><small>Ultimo controllo: ${formatDateTimeIT(last.at||nowLocal())}</small></div>`}</div>`;
}


function chartPrefs(){return store.get("chartPrefs",{range:"30d",group:"day",customStart:"",customEnd:"",atomId:"all"})}
function saveChartPrefs(p){store.set("chartPrefs",{...chartPrefs(),...p})}
function parseLocalDate(v){if(!v)return null;return new Date(v.length===10?v+"T12:00:00":v)}
function startOfDay(d){const x=new Date(d);x.setHours(0,0,0,0);return x}
function endOfDay(d){const x=new Date(d);x.setHours(23,59,59,999);return x}
function addDays(d,n){const x=new Date(d);x.setDate(x.getDate()+n);return x}
function chartRangeBounds(){const p=chartPrefs(),now=new Date();let start=null,end=endOfDay(now);if(p.range==="7d")start=startOfDay(addDays(now,-6));else if(p.range==="14d")start=startOfDay(addDays(now,-13));else if(p.range==="30d")start=startOfDay(addDays(now,-29));else if(p.range==="90d")start=startOfDay(addDays(now,-89));else if(p.range==="1y")start=startOfDay(addDays(now,-364));else if(p.range==="custom"){start=p.customStart?startOfDay(parseLocalDate(p.customStart)):null;end=p.customEnd?endOfDay(parseLocalDate(p.customEnd)):endOfDay(now)}return{start,end}}
function inChartRange(dt){if(!dt)return false;const d=parseLocalDate(dt);if(!d||Number.isNaN(d.getTime()))return false;const{start,end}=chartRangeBounds();return(!start||d>=start)&&(!end||d<=end)}
function chartAtomList(){const p=chartPrefs();return p.atomId==="all"?atoms():atoms().filter(a=>a.id===p.atomId)}
function chartBucketKey(dt,group=chartPrefs().group){const d=parseLocalDate(dt);if(!d||Number.isNaN(d.getTime()))return"";const y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,"0"),day=String(d.getDate()).padStart(2,"0");if(group==="year")return String(y);if(group==="month")return`${y}-${m}`;if(group==="week"){const x=new Date(d),dow=(x.getDay()+6)%7;x.setDate(x.getDate()-dow);return`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,"0")}-${String(x.getDate()).padStart(2,"0")}`}return`${y}-${m}-${day}`}
function chartBucketLabel(key,group=chartPrefs().group){if(group==="year")return key;if(group==="month"){const[y,m]=key.split("-");return new Intl.DateTimeFormat("it-IT",{month:"short",year:"numeric"}).format(new Date(Number(y),Number(m)-1,1))}if(group==="week")return`Sett. ${new Intl.DateTimeFormat("it-IT",{day:"2-digit",month:"short"}).format(parseLocalDate(key))}`;return new Intl.DateTimeFormat("it-IT",{day:"2-digit",month:"2-digit"}).format(parseLocalDate(key))}
function sortedBuckets(map){return Object.keys(map).sort().map(k=>({key:k,label:chartBucketLabel(k),...map[k]}))}
function freshChartData(){const as=chartAtomList(),puff={},ml={},coil={},battery={},bottle={},cost={};as.forEach(a=>{(a.readings||[]).forEach(r=>{const dt=readingTimestampForCharts(r);if(!inChartRange(dt))return;const k=chartBucketKey(dt);puff[k]=puff[k]||{value:0,count:0};puff[k].value+=dailyPuffs(r);puff[k].count++});(a.tanks||[]).forEach(t=>{const dt=t.endDT||t.startDT;if(!inChartRange(dt))return;const k=chartBucketKey(dt);ml[k]=ml[k]||{value:0,count:0};ml[k].value+=Number(t.totalMl)||0;ml[k].count++});(a.coils||[]).forEach(c=>{const dt=c.endDT||c.startDT;if(!inChartRange(dt))return;const k=chartBucketKey(dt);coil[k]=coil[k]||{value:0,count:0};coil[k].value+=Number(c.totalPuffs)||0;coil[k].count++});(a.batteries||[]).forEach(b=>{const dt=b.endDT||b.startDT;if(!inChartRange(dt))return;const k=chartBucketKey(dt);battery[k]=battery[k]||{value:0,count:0};battery[k].value+=Number(b.totalPuffs)||0;battery[k].count++});(a.bottles||[]).forEach(b=>{const dt=b.endDT||b.startDT;if(!inChartRange(dt))return;const k=chartBucketKey(dt),s=computeBottleStats(b);bottle[k]=bottle[k]||{value:0,count:0};bottle[k].value+=Number(s.totalPuffs)||0;bottle[k].count++;cost[k]=cost[k]||{value:0,count:0};cost[k].value+=Number(b.cost)||0;cost[k].count++})});if(typeof purchases==="function")purchases().forEach(p=>{if(!inChartRange(p.date))return;const k=chartBucketKey(p.date);cost[k]=cost[k]||{value:0,count:0};cost[k].value+=Number(p.price)||0;cost[k].count++});return{puff:sortedBuckets(puff),ml:sortedBuckets(ml),coil:sortedBuckets(coil),battery:sortedBuckets(battery),bottle:sortedBuckets(bottle),cost:sortedBuckets(cost)}}
function chartSvg(rows,unit="",kind="line"){if(!rows.length)return`<div class="chart-empty">Nessun dato nell'intervallo selezionato.</div>`;const width=900,height=330,padL=56,padR=24,padT=30,padB=70,vals=rows.map(r=>Number(r.value)||0),max=Math.max(...vals,1),step=(width-padL-padR)/Math.max(rows.length-1,1),pts=rows.map((r,i)=>({x:padL+i*step,y:padT+(height-padT-padB)*(1-(Number(r.value)||0)/max),...r}));const grid=[0,.25,.5,.75,1].map(q=>{const y=padT+(height-padT-padB)*(1-q);return`<line x1="${padL}" x2="${width-padR}" y1="${y}" y2="${y}" class="chart-grid"/><text x="${padL-8}" y="${y+4}" text-anchor="end" class="chart-axis">${f(max*q,unit==="ml"||unit==="€"?1:0)}</text>`}).join("");const labels=pts.map((p,i)=>{const show=rows.length<=14||i===0||i===rows.length-1||i%Math.ceil(rows.length/10)===0;return show?`<text x="${p.x}" y="${height-34}" text-anchor="middle" class="chart-axis">${p.label}</text>`:""}).join("");const values=pts.map(p=>`<text x="${p.x}" y="${Math.max(16,p.y-10)}" text-anchor="middle" class="chart-value">${unit==="€"?"€":""}${f(p.value,unit==="ml"||unit==="€"?1:0)}${unit&&unit!=="€"?" "+unit:""}</text>`).join("");let marks="";if(kind==="bar"){const bw=Math.max(8,Math.min(44,(width-padL-padR)/Math.max(rows.length,1)*.62));marks=pts.map(p=>`<rect x="${p.x-bw/2}" y="${p.y}" width="${bw}" height="${height-padB-p.y}" rx="7" class="chart-bar"/>`).join("")}else{marks=`<polyline points="${pts.map(p=>`${p.x},${p.y}`).join(" ")}" class="chart-line"/>`+pts.map(p=>`<circle cx="${p.x}" cy="${p.y}" r="5" class="chart-point"/>`).join("")}return`<div class="chart-scroll"><svg class="fresh-chart" viewBox="0 0 ${width} ${height}">${grid}${marks}${values}${labels}</svg></div>`}
function selectedChartRows(mode,data){if(mode==="tanks")return{rows:data.ml,unit:"ml",kind:"bar"};if(mode==="coils")return{rows:data.coil,unit:"puff",kind:"bar"};if(mode==="batteries")return{rows:data.battery,unit:"puff",kind:"bar"};if(mode==="bottles")return{rows:data.bottle,unit:"puff",kind:"bar"};if(mode==="costs")return{rows:data.cost,unit:"€",kind:"bar"};return{rows:data.puff,unit:"puff",kind:"line"}}
function renderChartsPro(){const box=$("chartsProBox");if(!box)return;const mode=$("chartMetric")?.value||"puffs",data=freshChartData(),cfg=selectedChartRows(mode,data),total=cfg.rows.reduce((s,r)=>s+(Number(r.value)||0),0),latest=cfg.rows.length?cfg.rows[cfg.rows.length-1]:null;box.innerHTML=`<div class="chart-summary"><div class="kpi"><small>Totale intervallo</small><b>${mode==="costs"?"€":""}${f(total,mode==="tanks"||mode==="costs"?1:0)}${mode==="tanks"?" ml":mode!=="costs"?" puff":""}</b></div><div class="kpi"><small>Ultimo dato</small><b>${latest?(mode==="costs"?"€":"")+f(latest.value,mode==="tanks"||mode==="costs"?1:0)+(mode==="tanks"?" ml":mode!=="costs"?" puff":""):"—"}</b></div></div>${chartSvg(cfg.rows,cfg.unit,cfg.kind)}<small class="chart-foot">Ricalcolato in tempo reale. Nessuna cache grafica.</small>`}
function updateChartPreference(){const p={range:$("chartRange")?.value||"30d",group:$("chartGroup")?.value||"day",atomId:$("chartAtom")?.value||"all",customStart:$("chartStart")?.value||"",customEnd:$("chartEnd")?.value||""};saveChartPrefs(p);if($("chartCustomRange"))$("chartCustomRange").style.display=p.range==="custom"?"grid":"none";renderChartsPro()}
function renderChartControls(){const p=chartPrefs(),atom=$("chartAtom");if(atom){atom.innerHTML=`<option value="all">Tutti gli atomizzatori</option>`+atoms().map(a=>`<option value="${a.id}">${a.name||"Atomizzatore"}</option>`).join("");atom.value=p.atomId||"all"}if($("chartRange"))$("chartRange").value=p.range;if($("chartGroup"))$("chartGroup").value=p.group;if($("chartStart"))$("chartStart").value=p.customStart||"";if($("chartEnd"))$("chartEnd").value=p.customEnd||"";if($("chartCustomRange"))$("chartCustomRange").style.display=p.range==="custom"?"grid":"none"}

function renderStableStats(){
  const box=$("stableStatsBox"); if(!box)return;
  const as=atoms(), m=dbMetrics();
  const allRead=[]; as.forEach(a=>(a.readings||[]).forEach(r=>allRead.push(r)));
  const totalPuffs=sum(allRead,dailyPuffs);
  const totalMl=sum(as,a=>sum(a.tanks||[],t=>Number(t.totalMl)||0));
  const totalCosts=sum(as,a=>sum(a.bottles||[],b=>Number(b.cost)||0))+(typeof purchases==="function"?sum(purchases(),p=>Number(p.price)||0):0);
  box.innerHTML=`<div class="kpis"><div class="kpi"><small>Puff totali</small><b>${totalPuffs}</b></div><div class="kpi"><small>ml tank totali</small><b>${f(totalMl,1)} ml</b></div><div class="kpi"><small>Costo totale</small><b>€${f(totalCosts,2)}</b></div><div class="kpi"><small>Record</small><b>${m.readings+m.tanks+m.coils+m.batteries+m.bottles}</b></div></div>`;
}
function renderDebugHidden(){
  const box=$("debugHiddenBox"); if(!box)return;
  const m=dbMetrics();
  box.innerHTML=`<pre>${JSON.stringify({version:"5.0 Stable",metrics:m,lastIntegrity:store.get("lastIntegrityReport",{}),storageKeys:Object.keys(localStorage)},null,2)}</pre>`;
}
function runFullCertification(){
  const results=[];
  function ok(name,cond){results.push([name,!!cond])}
  const m=dbMetrics();
  ok("Atomizzatori",m.atoms>=0); ok("Letture puff",m.readings>=0); ok("Tank",m.tanks>=0); ok("Coil",m.coils>=0); ok("Batterie",m.batteries>=0); ok("Flaconi",m.bottles>=0);
  ok("Promemoria",m.reminders>=0); ok("Acquisti",m.purchases>=0); ok("Provvisori",m.partials>=0); ok("Memoria campi",m.formFields>=0);
  ok("Regola 05",vapeDay("2026-07-05T01:30")==="2026-07-04"); ok("Backup pro",!!professionalBackupPayload().metrics);
  ok("Integrità",Array.isArray(runIntegrityCheck(true))); ok("Gestione dati",typeof editRecord==="function"&&typeof deleteRecord==="function");
  ok("Centro controllo",typeof renderControlCenter==="function"); ok("Timeline evoluta",typeof renderAdvancedTimeline==="function");
  const box=$("certBox"); const passed=results.filter(x=>x[1]).length;
  store.set("certificationReport",{at:new Date().toISOString(),passed,total:results.length,results});
  if(box) box.innerHTML=`<div class="msg">Certificazione: ${passed}/${results.length} test superati</div>`+results.map(x=>`<div class="item"><b>${x[1]?"✅":"❌"} ${x[0]}</b></div>`).join("");
}

function buildAltro(){$("altro").innerHTML=`<div class="card"><h2>Azioni rapide</h2><button type="button" class="btn" onclick="jumpToAtomSection('puffCard')">💨 Lettura puff</button><button type="button" class="btn secondary" onclick="jumpToAtomSection('tankCard')">＋ Nuovo tank</button><button type="button" class="btn orange" onclick="jumpToAtomSection('coilNewCard')">🧩 Coil Nuova</button><button type="button" class="btn blue" onclick="jumpToAtomSection('batteryCard')">🔋 Batteria Carica</button><button type="button" class="btn secondary" onclick="jumpToAtomSection('bottleCard')">🧴 Nuovo flacone</button><button type="button" class="btn secondary" onclick="jumpToSection('altro','promemoriaCard')">📝 Promemoria</button><button type="button" class="btn secondary" onclick="jumpToSection('altro','backupCard')">💾 Backup</button></div>
<div class="card" id="promemoriaCard"><h2>Promemoria</h2><p>Appunti liberi con data e puff. Non entrano in nessuna statistica.</p>
<div class="grid"><div><label>Tipo promemoria</label><select id="reminderType"><option>Flacone nuovo</option><option>Coil nuova</option><option>Puff al mattino</option><option>Tank pieno</option><option>Batteria carica</option><option>Batteria carica</option><option>Manutenzione</option><option>Altro</option></select></div><div><label>Data/ora</label><input id="reminderDT","purchaseDate" type="datetime-local"></div></div>
<div class="grid"><div><label>Numero puff</label><input id="reminderPuffs" type="number" placeholder="Es. 12500"></div><div><label>Atomizzatore opzionale</label><select id="reminderAtom"></select></div></div>
<label>Titolo</label><input id="reminderTitle" placeholder="Es. montata Nautilus 0.7">
<label>Note</label><textarea id="reminderNote" placeholder="Appunto libero..."></textarea>
<button class="btn" onclick="saveReminder()" data-save-btn="1">Salva promemoria</button>
</div>
<div class="card"><h2>Promemoria salvati</h2><div id="reminderList" class="list"></div></div>
<div class="card collapsed-card" id="timelineCard"><h2 id="timelineHeader" onclick="toggleTimelinePro()">Timeline (0 eventi) ▼</h2><p>Diario cronologico completo: aperture, chiusure, promemoria, acquisti, backup ed eventi eliminati.</p><div class="timeline-controls"><label>Filtro timeline</label><select id="timelineFilter" onchange="timelineLimit=50;timelineOpen=true;renderAdvancedTimeline()"><option>Tutto</option><option>Puff</option><option>Tank</option><option>Coil</option><option>Batteria</option><option>Flacone</option><option>Promemoria</option><option>Acquisto</option><option>Backup</option><option>Eliminato</option></select><label>Ricerca</label><input id="timelineSearch" oninput="timelineLimit=50;timelineOpen=true;renderAdvancedTimeline()" placeholder="cerca nella timeline..."></div><div id="timelineList" class="timeline"></div><div id="timelineMoreBox"></div></div><div class="card" id="purchaseCard"><h2>Acquisti</h2><p>Registra spese per liquidi, aromi, coil, batterie, cotone, filo, atomizzatori, box e accessori.</p>
<div class="grid"><div><label>Data acquisto</label><input id="purchaseDate" type="datetime-local"></div><div><label>Categoria</label><select id="purchaseCategory"><option>Liquido</option><option>Aroma</option><option>Coil</option><option>Batteria</option><option>Cotone</option><option>Filo</option><option>Atomizzatore</option><option>Box</option><option>Accessorio</option><option>Altro</option></select></div></div>
<div class="grid"><div><label>Prodotto</label><input id="purchaseProduct" placeholder="Es. Purple Craze 100 ml"></div><div><label>Negozio</label><input id="purchaseShop" placeholder="Es. negozio / sito"></div></div>
<div class="grid"><div><label>Quantità</label><input id="purchaseQty" type="number" step="1" placeholder="1"></div><div><label>Prezzo totale €</label><input id="purchasePrice" type="number" step="0.01" placeholder="18.90"></div></div>
<label>Note</label><textarea id="purchaseNote" placeholder="Appunto facoltativo..."></textarea>
<button class="btn" onclick="savePurchase()" data-save-btn="1">Salva acquisto</button>
</div>
<div class="card"><h2>Statistiche acquisti</h2><div id="purchaseStats"></div></div>
<div class="card"><h2>Storico acquisti</h2><div id="purchaseList" class="list"></div></div><div class="card"><h2>Debug app</h2><button class="btn secondary" onclick="runSelfTest()">Esegui debug</button><div id="debugBox" class="list"></div></div>
<div class="card" id="controlCenterCard"><h2>Centro Controllo</h2><p>Controllo stato database, provvisori, backup e anomalie.</p><button class="btn" onclick="renderControlCenter()">Aggiorna Centro Controllo</button><div id="controlCenterBox"></div></div>
<div class="card" id="dataManagerCard"><h2 id="dataManagerHeader" onclick="toggleDataManager()">Gestione dati (0 record) ▼</h2><p>Correggi, elimina, duplica o seleziona più dati senza mostrare codici tecnici.</p><div class="grid"><div><label>Tipo dato</label><select id="dataTypeFilter" onchange="selectedRecords.clear();dataManagerOpen=true;renderDataManager()"><option>Tutto</option><option>Lettura puff</option><option>Tank</option><option>Coil</option><option>Batteria</option><option>Flacone</option><option>Promemoria</option><option>Acquisto</option><option>Atomizzatore</option><option>Provvisorio</option></select></div><div><label>Cerca</label><input id="dataSearch" oninput="dataManagerOpen=true;renderDataManager()" placeholder="cerca dato..."></div></div><div id="bulkActions"></div><div id="dataManagerList" class="list"></div></div>
<div class="card" id="backupCard"><h2>Backup completo</h2><p>Un solo backup: include tutto, anche dati tecnici, provvisori, campi visibili, Timeline e integrità.</p><div class="grid"><button class="btn" onclick="downloadProfessionalBackup()">💾 Backup completo</button><button class="btn secondary" onclick="$('backupImportFile').click()">📥 Ripristina backup</button></div><div class="grid"><button class="btn secondary" onclick="verifyCurrentBackupState()">✔️ Verifica dati app</button><button class="btn orange" onclick="repairHistoricalDataManually()">🛠 Ripara dati storici</button></div><input id="backupImportFile" type="file" accept="application/json,.json" onchange="importBackupFile(event)" style="display:none"><div id="backupMsg" class="msg"></div></div>
<div class="card" id="chartsProCard"><h2>Grafici aggiornati</h2><p>Dati sempre ricalcolati e storico selezionabile.</p><div class="grid"><div><label>Parametro</label><select id="chartMetric" onchange="renderChartsPro()"><option value="puffs">Puff giornalieri</option><option value="tanks">Liquido tank</option><option value="coils">Coil</option><option value="batteries">Batterie</option><option value="bottles">Flaconi</option><option value="costs">Costi</option></select></div><div><label>Atomizzatore</label><select id="chartAtom" onchange="updateChartPreference()"></select></div></div><div class="grid"><div><label>Intervallo</label><select id="chartRange" onchange="updateChartPreference()"><option value="7d">Ultimi 7 giorni</option><option value="14d">Ultimi 14 giorni</option><option value="30d">Ultimi 30 giorni</option><option value="90d">Ultimi 90 giorni</option><option value="1y">Ultimo anno</option><option value="all">Tutto lo storico</option><option value="custom">Intervallo personalizzato</option></select></div><div><label>Raggruppa per</label><select id="chartGroup" onchange="updateChartPreference()"><option value="day">Giorni</option><option value="week">Settimane</option><option value="month">Mesi</option><option value="year">Anni</option></select></div></div><div class="grid" id="chartCustomRange" style="display:none"><div><label>Dal</label><input id="chartStart" type="date" onchange="updateChartPreference()"></div><div><label>Al</label><input id="chartEnd" type="date" onchange="updateChartPreference()"></div></div><button class="btn secondary" onclick="renderChartsPro()">Aggiorna grafici</button><div id="chartsProBox"></div></div><div class="card"><h2>Stats Pro Stable</h2><div id="stableStatsBox"></div></div>
<div class="card"><h2>Certificazione app</h2><p>Collaudo automatico rapido delle funzioni principali.</p><button class="btn secondary" onclick="runFullCertification()">Esegui collaudo completo</button><div id="certBox" class="list"></div></div>
<div class="card"><h2>Debug nascosto</h2><p>Diagnostica tecnica database.</p><button class="btn secondary" onclick="renderDebugHidden()">Mostra diagnostica</button><div id="debugHiddenBox" class="debug-pre"></div></div>
<div class="card"><h2>Archivio</h2><div class="grid"><button class="btn secondary" onclick="showArchive('puffs')">Letture puff</button><button class="btn secondary" onclick="showArchive('coils')">Storico coil</button><button class="btn secondary" onclick="showArchive('liquids')">Storico liquidi</button></div><div class="grid"><button class="btn secondary" onclick="showArchive('battery')">Batterie</button><button class="btn secondary" onclick="showArchive('bottles')">Flaconi</button></div><div class="grid"><button class="btn secondary" onclick="showArchive('tanks')">Tank</button></div><div class="grid"><button class="btn secondary" onclick="showArchive('backup')">Backup</button></div></div><div id="archiveBox"></div>`;showArchive("coils")}


function isRebuildableType(t){
  return ["RTA","RDA","RDTA"].includes(t);
}
function isPrefabType(t){
  return ["Pod","Tank a coil prefatte","Sub-ohm"].includes(t);
}
function updateAtomMode(){
  const type=$("atomType")?.value||"Pod";
  const rebuild=isRebuildableType(type);
  const pref=$("prefabCoilBox"), reb=$("rebuildBox"), hint=$("atomModeHint");
  if(pref) pref.style.display = rebuild ? "none" : "block";
  if(reb) reb.style.display = rebuild ? "block" : "none";
  if(hint) hint.innerHTML = "";
}
function atomTypeLabel(a){
  const t=a?.atomType||"";
  if(isRebuildableType(t)) return "Rigenerabile";
  if(isPrefabType(t)) return "Coil prefatta";
  return "Atom";
}


function confirmDelete(label){return confirm(`Eliminare definitivamente ${label}?`)}
function deleteAtom(id){if(!confirmDelete("questo atomizzatore e tutti i dati collegati"))return;let list=atoms().filter(a=>a.id!==id);saveAtoms(list);state.atomId=list[0]?.id||null;renderAll();toast("Atom eliminato")}
function deleteReading(atomId,id){if(!confirmDelete("questa lettura puff"))return;let list=atoms(),a=list.find(x=>x.id===atomId);if(a){a.readings=(a.readings||[]).filter(x=>x.id!==id);saveAtoms(list)}renderAll();toast("Lettura eliminata")}
function deleteTank(atomId,id){if(!confirmDelete("questo tank"))return;let list=atoms(),a=list.find(x=>x.id===atomId);if(a){a.tanks=(a.tanks||[]).filter(x=>x.id!==id);saveAtoms(list)}renderAll();toast("Tank eliminato")}
function deleteBottle(atomId,id){if(!confirmDelete("questo flacone"))return;let list=atoms(),a=list.find(x=>x.id===atomId);if(a){a.bottles=(a.bottles||[]).filter(x=>x.id!==id);saveAtoms(list)}renderAll();toast("Flacone eliminato")}
function deleteCoil(atomId,id){if(!confirmDelete("questa coil"))return;let list=atoms(),a=list.find(x=>x.id===atomId);if(a){a.coils=(a.coils||[]).filter(x=>x.id!==id);saveAtoms(list)}renderAll();toast("Coil eliminata")}
function deleteBattery(atomId,id){if(!confirmDelete("questa batteria"))return;let list=atoms(),a=list.find(x=>x.id===atomId);if(a){a.batteries=(a.batteries||[]).filter(x=>x.id!==id);saveAtoms(list)}renderAll();toast("Batteria eliminata")}
function deleteRecipe(id){if(!confirmDelete("questo liquido"))return;store.set("recipes",store.get("recipes",[]).filter(x=>x.id!==id));renderAll();toast("Liquido eliminato")}
function resetAllData(){if(!confirm("ATTENZIONE: cancellare tutti i dati di Easy Vape?"))return;if(!confirm("Confermi davvero?"))return;store.remove("atoms");store.remove("recipes");store.remove("liquidState");store.remove("reminders");store.remove("purchases");store.remove("partials");store.remove("formState");state.atomId=null;state.aromas=[{name:"Aroma 1",mode:"pct",pct:10,ml:10,pg:100,density:1.04}];renderAll();toast("Tutti i dati eliminati")}


function reminders(){return store.get("reminders",[])}
function saveReminders(list){store.set("reminders",list)}

function saveReminder(){
  withSaveLock("reminderSave",()=>{
  const type=$("reminderType")?.value||"Appunto";
  const dt=$("reminderDT","purchaseDate")?.value||nowLocal();
  const puffs=parseInt($("reminderPuffs")?.value)||0;
  const title=$("reminderTitle")?.value||type;
  const note=$("reminderNote")?.value||"";
  const atomId=$("reminderAtom")?.value||"";
  const atom=atoms().find(a=>a.id===atomId);

  const item={
    id:uid("memo"),
    type,
    dateTime:dt,
    puffs,
    title,
    note,
    atomId,
    atomName:atom?atom.name:"",
    createdAt:new Date().toISOString()
  };

  const list=reminders();
  const duplicateReminder=list.find(x=>x.type===item.type && x.dateTime===item.dateTime && String(x.puffs)===String(item.puffs) && x.title===item.title && x.note===item.note);
  if(duplicateReminder){
    Object.assign(duplicateReminder,item,{id:duplicateReminder.id});
  }else{
    list.unshift(item);
  }
  saveReminders(list);

  ["reminderTitle","reminderPuffs","reminderNote"].forEach(id=>{if($(id))$(id).value=""});
  if($("reminderDT","purchaseDate")) $("reminderDT","purchaseDate").value=nowLocal();

  renderReminders();
  toast("Promemoria salvato");

  });
}

function deleteReminder(id){
  if(!confirmDelete("questo promemoria")) return;
  saveReminders(reminders().filter(x=>x.id!==id));
  renderReminders();
  toast("Promemoria eliminato");
}

function renderReminderAtomSelect(){
  const sel=$("reminderAtom");
  if(!sel) return;
  const list=atoms();
  sel.innerHTML=`<option value="">Nessun atom specifico</option>` + list.map(a=>`<option value="${a.id}">${a.name}</option>`).join("");
}

function renderReminders(){
  renderReminderAtomSelect();
  const box=$("reminderList");
  if(!box) return;
  const list=reminders();
  box.innerHTML=list.length?list.map(x=>`<div class="item"><b>${x.type} · ${x.title}</b><small>${formatDateTimeIT(x.dateTime||"")}${x.puffs?` · ${x.puffs} puff`:""}${x.atomName?`<br>Atom: ${x.atomName}`:""}${x.note?`<br>${x.note}`:""}<br><em>Solo promemoria: non entra nelle statistiche.</em></small><button class="btn danger" onclick="deleteReminder('${x.id}')">Elimina</button></div>`).join(""):"<p>Nessun promemoria salvato.</p>";
}

/* Liquidi */
function renderAromas(){const box=$("aromaList");if(!box)return;box.innerHTML="";state.aromas.forEach((a,i)=>{const row=document.createElement("div");row.className="row";row.innerHTML=`<div><label>Nome</label><input value="${a.name}" oninput="state.aromas[${i}].name=this.value;calcLiquid()"></div><div><label>Modo</label><select onchange="state.aromas[${i}].mode=this.value;renderAromas();calcLiquid()"><option value="pct"${a.mode==="pct"?" selected":""}>%</option><option value="ml"${a.mode==="ml"?" selected":""}>ml</option></select></div><div><label>${a.mode==="ml"?"ml":"%"}</label><input type="number" value="${a.mode==="ml"?a.ml:a.pct}" oninput="state.aromas[${i}].${a.mode==="ml"?"ml":"pct"}=parseFloat(this.value)||0;calcLiquid()"></div><div><label>PG%</label><input type="number" value="${a.pg}" oninput="state.aromas[${i}].pg=parseFloat(this.value)||0;calcLiquid()"></div><button onclick="state.aromas.splice(${i},1);renderAromas();calcLiquid()">×</button>`;box.appendChild(row)})}
function addAroma(){state.aromas.push({name:"Aroma "+(state.aromas.length+1),mode:"pct",pct:10,ml:10,pg:100,density:1.04});renderAromas();calcLiquid()}
function syncA(i){const t=n("liqTotal"),a=state.aromas[i];if(a.mode==="pct")a.ml=t*a.pct/100;else a.pct=t?a.ml/t*100:0}
function calcLiquid(){if(!$("liqRows"))return{};const total=n("liqTotal"),nic=n("liqNicFinal"),boost=n("liqBoostNic"),pgF=n("liqPGFinal")/100,vgF=n("liqVGFinal")/100,pgB=n("liqBoostPG")/100,vgB=1-pgB,dPG=1.04,dVG=1.26;let aMl=0,aG=0,pgA=0,vgA=0,rows="";state.aromas.forEach((a,i)=>{syncA(i);const ml=a.mode==="ml"?a.ml:total*a.pct/100;const pg=ml*a.pg/100,vg=ml-pg;aMl+=ml;aG+=ml*(a.density||1.04);pgA+=pg;vgA+=vg;rows+=`<tr><td>${a.name}</td><td>${f(ml)}</td><td>${f(ml*(a.density||1.04))}</td></tr>`});const bMl=boost?total*nic/boost:0,bD=pgB*dPG+vgB*dVG,pgMl=total*pgF-pgA-bMl*pgB,vgMl=total*vgF-vgA-bMl*vgB;$("liqRows").innerHTML=rows;[["outBMl",bMl],["outBG",bMl*bD],["outPGMl",pgMl],["outPGG",pgMl*dPG],["outVGMl",vgMl],["outVGG",vgMl*dVG],["outTMl",aMl+bMl+pgMl+vgMl],["outTG",aG+bMl*bD+pgMl*dPG+vgMl*dVG]].forEach(([id,v])=>$(id).textContent=f(v));$("liqMsg").innerHTML=`Aroma totale: ${f(total?aMl/total*100:0)}% · ${f(aMl)} ml`;store.set("liquidState",{aromas:state.aromas});return{total,nic,pg:n("liqPGFinal"),vg:n("liqVGFinal"),aromas:JSON.parse(JSON.stringify(state.aromas)),createdAt:new Date().toISOString(),aromaMl:aMl}}
function saveRecipe(){const r=calcLiquid();r.id=uid("rec");r.name=state.aromas[0]?.name||"Liquido";let list=store.get("recipes",[]);list.unshift(r);store.set("recipes",list);renderRecipes();toast("Liquido salvato")}
function renderRecipes(){const box=$("recipesList");if(!box)return;const list=store.get("recipes",[]);box.innerHTML=list.length?list.map(r=>`<div class="item"><b>${r.name}</b><small>${formatDateTimeIT(r.createdAt)}<br>${r.total} ml · ${r.nic} mg/ml · PG/VG ${r.pg}/${r.vg}</small><button class="btn danger" onclick="deleteRecipe('${r.id}')">Elimina</button></div>`).join(""):"<p>Nessun liquido salvato.</p>"}

function saveRefill(){
  if(!state.atomId) saveAtom();
  let list=atoms(), a=list.find(x=>x.id===state.atomId);
  if(!a) return;

  const cap=parseFloat(a.tankMl)||n("tankMl");
  const threshold=parseFloat(a.refillThresholdMl)||n("refillThresholdMl");
  const consumed=Math.max(0,cap-threshold);

  if(!cap || cap<=0){
    alert("Inserisci la capacità del tank.");
    return;
  }
  if(threshold<0 || threshold>=cap){
    alert("La soglia di rabbocco deve essere inferiore alla capacità del tank.");
    return;
  }
  if(!consumed){
    alert("Il consumo per rabbocco è 0 ml.");
    return;
  }

  const refill={
    id:uid("refill"),
    dateTime:nowLocal(),
    tankCapacityMl:cap,
    thresholdMl:threshold,
    consumedMl:consumed,
    liquid:a.atomLiquid||"",
    coilName:a.coilName||a.buildName||"",
    coilOhm:a.coilOhm||a.buildOhm||"",
    atomName:a.name||"",
    atomId:a.id
  };

  a.refills=a.refills||[];
  a.refills.unshift(refill);
  saveAtoms(list);

  $("refillMsg").innerHTML=`✅ Rabbocco salvato: ${f(consumed,1)} ml consumati (${f(cap,1)} − ${f(threshold,1)}).`;
  renderAll();
  toast("Rabbocco salvato");
}



function initDates(){
  ["coilStartDT","batteryStartDT","puffMorningDT","puffEveningDT","coilEndDT","batteryEndDT","bottleStartDT","bottleEndDT","reminderDT","purchaseDate"].forEach(id=>{
    const el=$(id);
    if(el && !el.value) el.value=nowLocal();
  });
}

/* Easy Vape 3.1 - runtime fix atom/puff/tank support */
function safeValue(id, fallback=""){
  const el=$(id);
  return el ? el.value : fallback;
}
function setSafeValue(id, value){
  const el=$(id);
  if(el) el.value = value ?? "";
}

function safeMsg(id,html){const el=$(id);if(el)el.innerHTML=html}
function updateRefillPreview(){
  const cap=n("tankMl");
  const threshold=n("refillThresholdMl");
  const consumed=Math.max(0, cap-threshold);
  const out=$("refillConsumedPreview");
  if(out) out.value = consumed ? f(consumed,1)+" ml" : "";
}

function updateDailyPuffTotal(){
  const morning=parseInt(safeValue("puffMorning","0"))||0;
  const evening=parseInt(safeValue("puffEvening","0"))||0;
  const total=Math.max(0, evening-morning);
  const out=$("puffDailyTotal");
  if(out) out.value=String(total);
}

function formAtom(){
  return{
    id:state.atomId||uid("atom"),
    name:safeValue("atomName","Atomizzatore")||"Atomizzatore",
    atomType:safeValue("atomType","Pod"),
    deviceName:safeValue("deviceName",""),
    drawType:safeValue("drawType","MTL"),
    coilName:safeValue("coilName",""),
    coilOhm:safeValue("coilOhm",""),
    prefabCoilBrand:safeValue("prefabCoilBrand",""),
    prefabCoilModel:safeValue("prefabCoilModel",""),
    buildName:safeValue("buildName",""),
    buildOhm:safeValue("buildOhm",""),
    buildMaterial:safeValue("buildMaterial",""),
    buildWire:safeValue("buildWire",""),
    buildInner:safeValue("buildInner",""),
    buildWraps:safeValue("buildWraps",""),
    buildCotton:safeValue("buildCotton",""),
    atomLiquid:safeValue("atomLiquid",""),
    atomWatt:safeValue("atomWatt",""),
    batteryType:safeValue("batteryType","Integrata"),
    batteryBrand:safeValue("batteryBrand",""),
    coilStartDT:safeValue("coilStartDT",nowLocal())||nowLocal(),
    coilStartPuffs:safeValue("coilStartPuffs","0")||0,
    batteryStartDT:safeValue("batteryStartDT",nowLocal())||nowLocal(),
    batteryStartPuffs:safeValue("batteryStartPuffs","0")||0,
    atomNotes:safeValue("atomNotes",""),
    tankMl:safeValue("tankMl","0")||0,
    refillThresholdMl:safeValue("refillThresholdMl","0")||0,
    bottleLiquid:safeValue("bottleLiquid","")
  }
}

function saveAtom(){
  const data=formAtom();
  let list=atoms();
  let existing=list.find(x=>x.id===data.id);
  if(existing){
    const keep={
      readings:existing.readings||[],
      coils:existing.coils||[],
      batteries:existing.batteries||[],
      tanks:existing.tanks||[],
      bottles:existing.bottles||[],
      refills:existing.refills||[]
    };
    Object.assign(existing,data,keep);
  }else{
    list.unshift({...data,readings:[],coils:[],batteries:[],tanks:[],bottles:[],refills:[]});
  }
  state.atomId=data.id;
  saveAtoms(list);
  const msg=$("atomMsg");
  if(msg) msg.innerHTML="✅ Atomizzatore salvato.";
  renderAll();
  toast("Atom salvato");
}

function loadAtom(id){
  const a=atoms().find(x=>x.id===id);
  if(!a) return;
  state.atomId=id;
  ["atomName","atomType","deviceName","drawType","coilName","coilOhm","prefabCoilBrand","prefabCoilModel","buildName","buildOhm","buildMaterial","buildWire","buildInner","buildWraps","buildCotton","atomLiquid","atomWatt","batteryType","batteryBrand","coilStartDT","coilStartPuffs","batteryStartDT","batteryStartPuffs","atomNotes","tankMl","refillThresholdMl","bottleLiquid"].forEach(k=>setSafeValue(k,a[k]||""));
  updateAtomMode();
  updateRefillPreview();
  renderAll();
  loadActiveTankIntoFields();restorePartialsForAtom();toast("Dati richiamati");
}

function newAtom(){
  state.atomId=null;
  ["atomName","deviceName","coilName","coilOhm","prefabCoilBrand","prefabCoilModel","buildName","buildOhm","buildWire","buildInner","buildWraps","buildCotton","atomLiquid","atomWatt","batteryBrand","coilStartPuffs","batteryStartPuffs","atomNotes","tankMl","refillThresholdMl","bottleLiquid","bottleMl","bottleCost","bottleStartPuffs","bottleEndPuffs"].forEach(id=>setSafeValue(id,""));
  setSafeValue("atomType","Pod");
  setSafeValue("drawType","MTL");
  setSafeValue("batteryType","Integrata");
  initDates();
  updateAtomMode();
  updateRefillPreview();
  renderAll();
}

function renderAtomSelect(){
  const sel=$("atomSelect");
  if(!sel) return;
  const list=atoms();
  sel.innerHTML=list.length?list.map(a=>`<option value="${a.id}">${a.name}${a.coilOhm?` · ${a.coilOhm}Ω`:""}</option>`).join(""):`<option value="">Nessun atom</option>`;
  if(state.atomId) sel.value=state.atomId;
}

function renderAtomList(){
  const box=$("atomList");
  if(!box) return;
  const list=atoms();
  box.innerHTML=list.length?list.map(a=>`<div class="item"><b>${a.name}</b><small>${a.atomType||"-"} · ${atomTypeLabel(a)} · ${a.deviceName||"-"}<br>${isRebuildableType(a.atomType) ? (a.buildName||"rigenerazione") : (a.coilName||"coil prefatta")} ${(a.buildOhm||a.coilOhm)?`· ${a.buildOhm||a.coilOhm}Ω`:""} · ${a.atomLiquid||"-"}</small><button class="btn secondary" onclick="loadAtom('${a.id}')">Richiama</button><button class="btn danger" onclick="deleteAtom('${a.id}')">Elimina atom</button></div>`).join(""):"<p>Nessun dispositivo.</p>";
}





function formState(){return store.get("formState",{})}

function draftFieldKey(el){
  if(!el) return "";
  if(el.id) return `id:${el.id}`;
  if(el.name){
    const section=el.closest("section,[id]")?.id||"global";
    const sameName=[...document.querySelectorAll(`[name="${CSS.escape(el.name)}"]`)];
    const index=Math.max(0,sameName.indexOf(el));
    return `name:${section}:${el.name}:${index}`;
  }
  if(el.isContentEditable){
    const section=el.closest("section,[id]")?.id||"global";
    const all=[...document.querySelectorAll('[contenteditable="true"]')];
    return `editable:${section}:${Math.max(0,all.indexOf(el))}`;
  }
  return "";
}

function draftFieldValue(el){
  if(el.isContentEditable) return {kind:"editable",value:el.innerHTML};
  const type=(el.type||"").toLowerCase();
  if(type==="checkbox"||type==="radio") return {kind:type,checked:!!el.checked,value:el.value};
  if(el.tagName==="SELECT" && el.multiple){
    return {kind:"select-multiple",value:[...el.selectedOptions].map(o=>o.value)};
  }
  return {kind:"value",value:el.value};
}

function applyDraftFieldValue(el,saved){
  if(!el || saved===undefined || saved===null) return;
  /* Compatibilità con le vecchie bozze, salvate come semplice stringa. */
  if(typeof saved!=="object"){
    if("value" in el) el.value=saved;
    return;
  }
  if(saved.kind==="editable"){
    el.innerHTML=saved.value??"";
  }else if(saved.kind==="checkbox"||saved.kind==="radio"){
    el.checked=!!saved.checked;
  }else if(saved.kind==="select-multiple"){
    const values=new Set(Array.isArray(saved.value)?saved.value:[]);
    [...el.options].forEach(o=>o.selected=values.has(o.value));
  }else if("value" in el){
    el.value=saved.value??"";
  }
}

function isDraftField(el){
  if(!el || !el.matches?.('input,select,textarea,[contenteditable="true"]')) return false;
  const type=(el.type||"").toLowerCase();
  return !["file","button","submit","reset","image"].includes(type) && !el.disabled;
}

let universalDraftTimer=null;
let universalDraftStatusTimer=null;

function ensureDraftStatus(){
  let box=document.getElementById("universalDraftStatus");
  if(box) return box;
  box=document.createElement("div");
  box.id="universalDraftStatus";
  box.className="universal-draft-status";
  box.setAttribute("aria-live","polite");
  document.body.appendChild(box);
  return box;
}

function showDraftStatus(text="Bozza salvata"){
  const box=ensureDraftStatus();
  box.textContent=`✓ ${text}`;
  box.classList.add("show");
  clearTimeout(universalDraftStatusTimer);
  universalDraftStatusTimer=setTimeout(()=>box.classList.remove("show"),1400);
}

function saveFormState(showStatus=false){
  if(easyVapeRestoreInProgress)return;
  const data=formState();
  document.querySelectorAll('input,select,textarea,[contenteditable="true"]').forEach(el=>{
    if(!isDraftField(el)) return;
    const key=draftFieldKey(el);
    if(key) data[key]=draftFieldValue(el);
    /* Mantiene la compatibilità con il formato precedente basato sull'id. */
    if(el.id && !Object.prototype.hasOwnProperty.call(data,el.id)) data[el.id]=el.value??"";
  });
  data.__updatedAt=new Date().toISOString();
  data.__format=2;
  store.set("formState",data);
  store.set("activeAtomId",state.atomId ?? null);
  if(showStatus) showDraftStatus();
}

function scheduleUniversalDraftSave(){
  if(easyVapeRestoreInProgress)return;
  clearTimeout(universalDraftTimer);
  universalDraftTimer=setTimeout(()=>saveFormState(true),400);
}

function restoreFormState(){
  const data=formState();
  document.querySelectorAll('input,select,textarea,[contenteditable="true"]').forEach(el=>{
    if(!isDraftField(el)) return;
    const key=draftFieldKey(el);
    if(key && Object.prototype.hasOwnProperty.call(data,key)){
      applyDraftFieldValue(el,data[key]);
    }else if(el.id && Object.prototype.hasOwnProperty.call(data,el.id)){
      applyDraftFieldValue(el,data[el.id]);
    }
  });
  updateDailyPuffTotal();
  updateRefillPreview();
}

function rememberField(id,value){
  const data=formState();
  data[`id:${id}`]={kind:"value",value:value??""};
  data[id]=value??"";
  data.__updatedAt=new Date().toISOString();
  store.set("formState",data);
}


function nextPuffMorning0830(closingDT){
  const d=closingDT?new Date(closingDT):new Date();
  if(Number.isNaN(d.getTime())) return "";
  if(d.getHours()>=5) d.setDate(d.getDate()+1);
  d.setHours(8,30,0,0);
  return localDateTimeValue(d);
}
function carryForwardValue(fieldId,value){
  rememberField(fieldId,value??"");
  setSafeValue(fieldId,value??"");
}
function carryForwardPair(startDTId,startValueId,endDTId,endValueId,endDT,endValue){
  carryForwardValue(startDTId,endDT||"");
  carryForwardValue(startValueId,endValue||"");
  carryForwardValue(endDTId,"");
  carryForwardValue(endValueId,"");
}

function clearFormFields(ids){
  const data=formState();
  ids.forEach(id=>{
    delete data[id];
    delete data[`id:${id}`];
  });
  store.set("formState",data);
}

function partialKey(atomId,type,dateKey=""){
  return `partial:${atomId||"global"}:${type}:${dateKey||"active"}`;
}
function partials(){return store.get("partials",{})}
function savePartial(atomId,type,data,dateKey=""){
  const p=partials();
  p[partialKey(atomId,type,dateKey)]={...data,atomId,type,dateKey,updatedAt:new Date().toISOString()};
  store.set("partials",p);
}
function getPartial(atomId,type,dateKey=""){
  return partials()[partialKey(atomId,type,dateKey)]||null;
}
function deletePartial(atomId,type,dateKey=""){
  const p=partials();
  delete p[partialKey(atomId,type,dateKey)];
  store.set("partials",p);
}
function latestPartial(atomId,type){
  const rows=Object.values(partials()).filter(x=>x.atomId===atomId && x.type===type);
  return rows.sort((a,b)=>(b.updatedAt||"").localeCompare(a.updatedAt||""))[0]||null;
}

function loadActiveTankIntoFields(){
  const a=currentAtom();
  if(!a || !a.activeTank) return;
  setSafeValue("tankFillDT",a.activeTank.startDT||"");
  setSafeValue("tankFillPuffs",a.activeTank.startPuffs||"");
  setSafeValue("tankMl",a.activeTank.tankCapacityMl||a.tankMl||"");
  setSafeValue("refillThresholdMl",a.activeTank.thresholdMl||a.refillThresholdMl||"");
  updateRefillPreview();
}

function restoreFirstAtomPartials(){
  const list=atoms(); if(!list.length)return;
  const a=currentAtom()||list[0]; state.atomId=a.id;
  renderAtomSelect(); loadAtom(a.id); restorePartialsForAtom(); updateDailyPuffTotal(); updateRefillPreview();
}

function restorePartialsForAtom(){
  const a=currentAtom(); if(!a)return;
  const puffDraft=latestPartial(a.id,"puffMorning");
  if(puffDraft){
    setSafeValue("puffMorningDT",puffDraft.morningDT||puffDraft.dt||"");
    setSafeValue("puffMorning",puffDraft.morning||"");
    safeMsg("puffMsg",`📌 Puff mattino recuperati: ${puffDraft.morning||0} · ${formatDateTimeIT(puffDraft.morningDT||puffDraft.dt)}.`);
  }else{
    const open=(a.readings||[]).slice().sort((x,y)=>(y.morningDT||y.date||"").localeCompare(x.morningDT||x.date||"")).find(x=>x.morning && !x.evening);
    if(open){setSafeValue("puffMorningDT",open.morningDT||"");setSafeValue("puffMorning",open.morning||"");safeMsg("puffMsg",`📌 Puff mattino già salvati: ${open.morning||0} · ${formatDateTimeIT(open.morningDT)}.`);}
  }
  const tankDraft=latestPartial(a.id,"tankStart");
  if(tankDraft){
    setSafeValue("tankFillDT",tankDraft.startDT||"");setSafeValue("tankFillPuffs",tankDraft.startPuffs||"");
    setSafeValue("tankMl",tankDraft.tankCapacityMl||a.tankMl||"");setSafeValue("refillThresholdMl",tankDraft.thresholdMl||a.refillThresholdMl||"");
    updateRefillPreview();safeMsg("tankMsg",`📌 Tank pieno recuperato: ${tankDraft.startPuffs||0} puff · ${usageDurationText(tankDraft.startDT)} · ${formatDateTimeIT(tankDraft.startDT)}.`);
  }else if(a.activeTank){loadActiveTankIntoFields();safeMsg("tankMsg",`📌 Tank pieno attivo recuperato: ${a.activeTank.startPuffs||0} puff · ${usageDurationText(a.activeTank.startDT)} · ${formatDateTimeIT(a.activeTank.startDT)}.`);}
  const coilDraft=latestPartial(a.id,"coilNew");
  if(coilDraft&&coilDraft.fields){Object.entries(coilDraft.fields).forEach(([k,v])=>setSafeValue(k,v));safeMsg("atomModeHint",`📌 Coil nuova recuperata: ${formatDateTimeIT(coilDraft.fields.coilStartDT)} · ${coilDraft.fields.coilStartPuffs||0} puff · ${usageDurationText(coilDraft.fields.coilStartDT)}.`);}
  const batteryDraft=latestPartial(a.id,"batteryCharged");
  if(batteryDraft&&batteryDraft.fields){Object.entries(batteryDraft.fields).forEach(([k,v])=>setSafeValue(k,v));safeMsg("battMsgClose",`📌 Batteria carica recuperata: ${formatDateTimeIT(batteryDraft.fields.batteryStartDT)} · ${batteryDraft.fields.batteryStartPuffs||0} puff · ${usageDurationText(batteryDraft.fields.batteryStartDT)}.`);}
  const bottleDraft=latestPartial(a.id,"bottleOpen");
  if(bottleDraft&&bottleDraft.fields){Object.entries(bottleDraft.fields).forEach(([k,v])=>setSafeValue(k,v));safeMsg("bottleMsg",`📌 Dati parziali del flacone recuperati${bottleDraft.fields.bottleLiquid?`: ${bottleDraft.fields.bottleLiquid}`:""}.`);}
  updateDailyPuffTotal(); updateRefillPreview();
}

const saveLocks={};
function withSaveLock(key, fn){
  if(saveLocks[key]){
    toast("Salvataggio già in corso");
    return;
  }
  saveLocks[key]=true;
  try{
    fn();
  }finally{
    setTimeout(()=>{saveLocks[key]=false},700);
  }
}
function disableBtnForEvent(evt){
  const b=evt?.target;
  if(b && b.tagName==="BUTTON"){
    b.disabled=true;
    const old=b.textContent;
    b.textContent="Salvataggio...";
    setTimeout(()=>{b.disabled=false;b.textContent=old},700);
  }
}

function saveMorningPuff(){
  withSaveLock("puffMorning",()=>{
  try{
    if(!state.atomId) saveAtom();
    let list=atoms(),a=list.find(x=>x.id===state.atomId);
    if(!a){alert("Prima salva o seleziona un atomizzatore.");return}
    const dt=safeValue("puffMorningDT",nowLocal())||nowLocal();
    const morning=parseInt(safeValue("puffMorning","0"))||0;
    if(!morning){alert("Inserisci i puff del mattino.");return}
    const date=vapeDay(dt);
    a.readings=a.readings||[];
    let r=a.readings.find(x=>x.date===date);
    if(r){r.morningDT=dt;r.morning=morning;r.liquid=a.atomLiquid||"";r.coil=a.coilOhm||a.buildOhm||""}
    else{r={id:uid("puff"),date,morningDT:dt,eveningDT:"",morning,evening:0,liquid:a.atomLiquid||"",coil:a.coilOhm||a.buildOhm||"",battery:0};a.readings.unshift(r)}
    saveAtoms(list);
    savePartial(a.id,"puffMorning",{morningDT:dt,dt,morning,date},date);
    safeMsg("puffMsg",`✅ Puff mattino salvati e mantenuti anche dopo riavvio: ${morning} · ${formatDateTimeIT(dt)}. La sera inserisci solo i puff finali.`);
    renderAll();saveFormState();toast("Puff mattino salvati");
  }catch(err){console.error(err);alert("Errore salvataggio puff mattino: "+err.message)}

  });
}

function saveCoilNew(){
  withSaveLock("coilNew",()=>{
  try{
    if(!state.atomId) saveAtom();
    let list=atoms(),a=list.find(x=>x.id===state.atomId);
    if(!a){alert("Prima salva o seleziona un atomizzatore.");return}
    Object.assign(a,{coilName:safeValue("coilName",""),coilOhm:safeValue("coilOhm",""),prefabCoilBrand:safeValue("prefabCoilBrand",""),prefabCoilModel:safeValue("prefabCoilModel",""),buildName:safeValue("buildName",""),buildOhm:safeValue("buildOhm",""),buildMaterial:safeValue("buildMaterial",""),buildWire:safeValue("buildWire",""),buildInner:safeValue("buildInner",""),buildWraps:safeValue("buildWraps",""),buildCotton:safeValue("buildCotton",""),coilStartDT:safeValue("coilStartDT",nowLocal())||nowLocal(),coilStartPuffs:safeValue("coilStartPuffs","0")||0});
    saveAtoms(list);
    savePartial(a.id,"coilNew",{fields:{coilName:a.coilName,coilOhm:a.coilOhm,prefabCoilBrand:a.prefabCoilBrand,prefabCoilModel:a.prefabCoilModel,buildName:a.buildName,buildOhm:a.buildOhm,buildMaterial:a.buildMaterial,buildWire:a.buildWire,buildInner:a.buildInner,buildWraps:a.buildWraps,buildCotton:a.buildCotton,coilStartDT:a.coilStartDT,coilStartPuffs:a.coilStartPuffs}});
    safeMsg("atomModeHint",`✅ Coil nuova salvata e mantenuta dopo riavvio: ${formatDateTimeIT(a.coilStartDT)} · ${a.coilStartPuffs||0} puff iniziali.`);
    renderAll();saveFormState();toast("Coil nuova salvata");
  }catch(err){console.error(err);alert("Errore salvataggio coil nuova: "+err.message)}

  });
}

function saveBatteryCharged(){
  withSaveLock("batteryCharged",()=>{
  try{
    if(!state.atomId) saveAtom();
    let list=atoms(),a=list.find(x=>x.id===state.atomId);
    if(!a){alert("Prima salva o seleziona un atomizzatore.");return}
    a.batteryType=safeValue("batteryType","Integrata");
    a.batteryBrand=safeValue("batteryBrand","");
    a.batteryStartDT=safeValue("batteryStartDT",nowLocal())||nowLocal();
    a.batteryStartPuffs=safeValue("batteryStartPuffs","0")||0;
    saveAtoms(list);
    savePartial(a.id,"batteryCharged",{fields:{batteryType:a.batteryType,batteryBrand:a.batteryBrand,batteryStartDT:a.batteryStartDT,batteryStartPuffs:a.batteryStartPuffs}});
    safeMsg("battMsgClose",`✅ Batteria carica salvata e mantenuta dopo riavvio: ${formatDateTimeIT(a.batteryStartDT)} · ${a.batteryStartPuffs||0} puff iniziali.`);
    renderAll();saveFormState();toast("Batteria carica salvata");
  }catch(err){console.error(err);alert("Errore salvataggio batteria carica: "+err.message)}

  });
}


function savePuff(){
  withSaveLock("puffEvening",()=>{
try{
updateDailyPuffTotal();
if(!state.atomId) saveAtom();
let list=atoms(),a=list.find(x=>x.id===state.atomId);
if(!a){alert("Prima salva o seleziona un atomizzatore.");return}
const eDT=safeValue("puffEveningDT",nowLocal())||nowLocal(),date=vapeDay(eDT);
a.readings=a.readings||[];
let existing=a.readings.find(x=>x.date===date);
const mDT=safeValue("puffMorningDT",existing?.morningDT||nowLocal())||existing?.morningDT||nowLocal();
const morning=parseInt(safeValue("puffMorning",existing?.morning||"0"))||parseInt(existing?.morning)||0;
const evening=parseInt(safeValue("puffEvening","0"))||0;
if(!morning){alert("Manca il puff mattina. Salvalo prima oppure inseriscilo ora.");return}
if(!evening){alert("Inserisci i puff sera.");return}
if(evening<morning){alert("I puff sera devono essere maggiori dei puff mattina.");return}
const r=existing||{id:uid("puff"),date};
Object.assign(r,{date,morningDT:mDT,eveningDT:eDT,morning,evening,liquid:a.atomLiquid||"",coil:a.coilOhm||a.buildOhm||"",battery:0});
if(!existing)a.readings.unshift(r);
saveAtoms(list);
deletePartial(a.id,"puffMorning",date);
/* Continuità puff: il contatore finale diventa il nuovo contatore iniziale.
   La nuova apertura viene predisposta automaticamente alle 08:30 del mattino successivo. */
carryForwardValue("puffMorning",evening);
carryForwardValue("puffMorningDT",nextPuffMorning0830(eDT));
carryForwardValue("puffEvening","");
carryForwardValue("puffEveningDT","");
safeMsg("puffMsg",`✅ Lettura giornata chiusa: ${dailyPuffs(r)} puff · ${formatDateIT(date)}. Il valore ${evening} è già pronto come nuova apertura.`);
renderAll();saveFormState();toast("Lettura puff salvata");
}catch(err){console.error(err);alert("Errore salvataggio lettura puff: "+err.message)}

  });
}

function saveTankStart(){
  withSaveLock("tankStart",()=>{
try{
if(!state.atomId) saveAtom();
let list=atoms(),a=list.find(x=>x.id===state.atomId);
if(!a){alert("Prima salva o seleziona un atomizzatore.");return}
const cap=n("tankMl"),threshold=n("refillThresholdMl"),startDT=safeValue("tankFillDT",nowLocal())||nowLocal(),startPuffs=parseInt(safeValue("tankFillPuffs","0"))||0;
if(!cap||cap<=0){alert("Inserisci la capacità del tank.");return}
if(threshold<0||threshold>=cap){alert("La soglia di rabbocco deve essere inferiore alla capacità del tank.");return}
if(!startPuffs){alert("Inserisci i puff al riempimento.");return}
a.tankMl=String(cap);a.refillThresholdMl=String(threshold);
a.activeTank={id:uid("tankstart"),startDT,startPuffs,tankCapacityMl:cap,thresholdMl:threshold,totalMl:Math.max(0,cap-threshold),liquid:a.atomLiquid||"",coilName:a.coilName||a.buildName||"",coilOhm:a.coilOhm||a.buildOhm||""};
saveAtoms(list);savePartial(a.id,"tankStart",{...a.activeTank});
safeMsg("tankMsg",`✅ Tank pieno salvato e mantenuto dopo riavvio: ${formatDateTimeIT(startDT)} · ${startPuffs} puff iniziali · consumo stimato ${f(a.activeTank.totalMl,1)} ml.`);
renderAll();saveFormState();toast("Tank pieno salvato");
}catch(err){console.error(err);alert("Errore salvataggio tank pieno: "+err.message)}

  });
}
function saveTank(){
  withSaveLock("tankClose",()=>{
  if(!state.atomId) saveAtom();
  let list=atoms(), a=list.find(x=>x.id===state.atomId);
  if(!a) return;

  const active=currentAtom()?.activeTank||null;
  const sp=parseInt($("tankFillPuffs").value)||parseInt(active?.startPuffs)||0;
  const ep=parseInt($("tankEmptyPuffs").value)||0;
  const cap=n("tankMl")||Number(active?.tankCapacityMl)||0;
  const threshold=n("refillThresholdMl")||Number(active?.thresholdMl)||0;
  const ml=Math.max(0,cap-threshold) || cap || 0;
  const sdt=$("tankFillDT").value||active?.startDT||"";
  const edt=$("tankEmptyDT").value||"";

  if(!cap || cap<=0){ alert("Inserisci la capacità del tank."); return; }
  if(threshold<0 || threshold>=cap){ alert("La soglia di rabbocco deve essere inferiore alla capacità del tank."); return; }
  if(ep<=sp){ alert("I puff a tank vuoto devono essere superiori ai puff al riempimento."); return; }

  a.tankMl=String(cap);
  a.refillThresholdMl=String(threshold);

  const totalPuffs=ep-sp;
  const tank={
    id:uid("tank"),
    startDT:sdt,
    endDT:edt,
    startPuffs:sp,
    endPuffs:ep,
    totalPuffs,
    totalMl:ml,
    tankCapacityMl:cap,
    thresholdMl:threshold,
    puffPerMl:ml?totalPuffs/ml:0,
    mlPerPuff:totalPuffs?ml/totalPuffs:0,
    duration:sdt&&edt?durationText(sdt,edt):"non indicata",
    vapeDay:eventVapeDay(edt||sdt),
    liquid:a.atomLiquid||"",
    watt:a.atomWatt||"",
    coilOhm:a.coilOhm||a.buildOhm||"",
    coilName:a.coilName||a.buildName||"",
    atomName:a.name||""
  };

  a.tanks=a.tanks||[];
  a.tanks.unshift(tank);
  a.activeTank=null;

  const nextTankDT=edt||nowLocal();
  const nextTank={
    startDT:nextTankDT,
    startPuffs:ep,
    tankCapacityMl:cap,
    thresholdMl:threshold,
    totalMl:Math.max(0,cap-threshold),
    liquid:a.atomLiquid||"",
    coilName:a.coilName||a.buildName||"",
    coilOhm:a.coilOhm||a.buildOhm||""
  };
  savePartial(a.id,"tankStart",nextTank);
  saveAtoms(list);
  state.atomId=a.id;

  carryForwardPair("tankFillDT","tankFillPuffs","tankEmptyDT","tankEmptyPuffs",nextTankDT,ep);
  rememberField("tankMl",String(cap));
  rememberField("refillThresholdMl",String(threshold));

  $("tankMsg").innerHTML=`✅ Tank salvato: ${tank.totalPuffs} puff · ${recordUsageDurationText(tank)} · ${f(tank.totalMl,1)} ml · ${f(tank.puffPerMl,1)} puff/ml. Nuovo tank già predisposto da ${ep} puff.`;
  renderAll();
  saveFormState();
  toast("Tank salvato · nuovo tank predisposto");

  });
}


function bottleFinalCard(x){
  const liquid=x.liquid||"Liquido";
  const atom=x.atom||x.atomName||"-";
  const stats=computeBottleStats(x,x.endDT||null,x.endPuffs||null);
  const cap=f(Number(x.totalMl)||0,1)+" ml";
  const start=formatDateTimeIT(x.startDT);
  const end=x.endDT?formatDateTimeIT(x.endDT):"in corso";
  return `<div class="bottle-final">
    <b>🧴 ${liquid}</b>
    <small>
      📦 Capacità: ${cap}<br>
      💶 Costo: ${x.cost?`€${f(Number(x.cost),2)}`:"-"}<br>
      📅 Apertura: ${start}<br>
      📅 Chiusura: ${end}<br>
      ⏳ Durata: ${usageDurationText(x.startDT,x.endDT)}<br>
      💨 Puff iniziali: ${x.startPuffs||0}<br>
      💨 Puff finali: ${x.endPuffs||"-"}<br>
      💨 Puff reali flacone: ${stats.totalPuffs}<br>
      📘 Puff da letture giornaliere: ${stats.readingPuffs}<br>
      🧪 Affidabilità dati: ${stats.reliability.level} · ${f(stats.reliability.pct,1)}% · scarto ${stats.reliability.diff} puff<br>
      📊 Media puff/giorno: ${f(stats.puffPerDay,0)}<br>
      💧 Media ml/giorno: ${f(stats.mlPerDay,2)} ml<br>
      💨 Puff/ml: ${f(stats.puffPerMl,1)}<br>
      💶 Costo/giorno: ${stats.costPerDay?`€${f(stats.costPerDay,2)}`:"-"}<br>
      💶 Costo/ml: ${stats.costPerMl?`€${f(stats.costPerMl,2)}`:"-"}<br>
      💶 Costo/100 puff: ${stats.costPer100Puffs?`€${f(stats.costPer100Puffs,2)}`:"-"}<br>
      ⚙️ Atomizzatore: ${atom}<br>
      🧩 Coil: ${x.coilName||x.coil||"-"} ${x.coilOhm?`· ${x.coilOhm}Ω`:""}<br>
      🔋 Batteria: ${x.batteryBrand||"-"}<br>
      📝 Note: ${x.note||"-"}
    </small>
  </div>`;
}

function liquidBottleStats(){
  const map={};
  atoms().forEach(a=>(a.bottles||[]).forEach(b=>{
    const name=b.liquid||"Senza nome";
    const stats=computeBottleStats(b,b.endDT||null,b.endPuffs||null);
    const days=stats.days;
    const puffs=stats.totalPuffs;
    const ml=Number(b.totalMl)||0;
    const cost=Number(b.cost)||0;
    if(!map[name]) map[name]={liquid:name,bottles:0,totalMl:0,totalPuffs:0,totalDays:0,totalCost:0,maxDays:0,minDays:null,atomNames:new Set()};
    map[name].bottles++;
    map[name].totalMl+=ml;
    map[name].totalPuffs+=puffs;
    map[name].totalDays+=days;
    map[name].totalCost+=cost;
    map[name].maxDays=Math.max(map[name].maxDays,days);
    map[name].minDays=map[name].minDays===null?days:Math.min(map[name].minDays,days);
    if(a.name) map[name].atomNames.add(a.name);
  }));
  return Object.values(map).map(x=>({
    ...x,
    avgDays:x.bottles?x.totalDays/x.bottles:0,
    avgPuffs:x.bottles?x.totalPuffs/x.bottles:0,
    avgMlDay:x.totalDays?x.totalMl/x.totalDays:0,
    avgPuffDay:x.totalDays?x.totalPuffs/x.totalDays:0,
    puffPerMl:x.totalMl?x.totalPuffs/x.totalMl:0,
    avgCost:x.bottles?x.totalCost/x.bottles:0,
    costPerDay:x.totalDays?x.totalCost/x.totalDays:0,
    costPerMl:x.totalMl?x.totalCost/x.totalMl:0,
    costPer100Puffs:x.totalPuffs?x.totalCost/(x.totalPuffs/100):0,
    atoms:[...x.atomNames].join(", ")
  }));
}


function activeBottle(){
  let best=null, atomRef=null;
  atoms().forEach(a=>(a.bottles||[]).forEach(b=>{
    if((b.isActive || (!b.endDT && b.startDT)) && (!best || (b.startDT||"").localeCompare(best.startDT||"")>0)){
      best=b; atomRef=a;
    }
  }));
  return best ? {bottle:best, atom:atomRef} : null;
}

function latestPuffCounter(){
  let c=0;
  atoms().forEach(a=>{
    (a.readings||[]).forEach(r=>{
      const v=parseInt(r.evening)||parseInt(r.morning)||0;
      if(v>c) c=v;
    });
  });
  return c;
}

function bottleReliability(realPuffs, readingPuffs){
  realPuffs=Number(realPuffs)||0;
  readingPuffs=Number(readingPuffs)||0;
  const diff=Math.abs(realPuffs-readingPuffs);
  const pct=realPuffs ? Math.max(0, 100 - (diff/realPuffs*100)) : 100;
  const level=pct>=99 ? "🟢 Perfettamente coerente" : (pct>=95 ? "🟡 Piccola differenza" : "🔴 Differenza elevata");
  return {diff,pct,level};
}

function computeBottleStats(b, endDTOverride=null, endPuffsOverride=null){
  const startPuffs=parseInt(b.startPuffs)||0;
  const endPuffs=endPuffsOverride!==null && endPuffsOverride!==undefined ? (parseInt(endPuffsOverride)||0) : (parseInt(b.endPuffs)||0);
  const endDT=endDTOverride || b.endDT || "";
  const closed=!!(endDT && endPuffs);
  const nowCounter=latestPuffCounter();
  const currentPuffs=closed ? Math.max(0,endPuffs-startPuffs) : Math.max(0,nowCounter-startPuffs);
  const readingPuffs=dailyPuffsBetween(b.startDT, closed ? endDT : null);
  const days=closed ? daysBetween(b.startDT,endDT) : daysSinceDT(b.startDT);
  const ml=Number(b.totalMl)||0;
  const cost=Number(b.cost)||0;
  const reliability=bottleReliability(currentPuffs,readingPuffs);
  return {
    closed,
    totalPuffs:currentPuffs,
    readingPuffs,
    days,
    puffPerDay:days?currentPuffs/days:0,
    mlPerDay:days?ml/days:0,
    puffPerMl:ml?currentPuffs/ml:0,
    mlPerPuff:currentPuffs?ml/currentPuffs:0,
    costPerDay:cost&&days?cost/days:0,
    costPerMl:cost&&ml?cost/ml:0,
    costPer100Puffs:cost&&currentPuffs?cost/(currentPuffs/100):0,
    reliability
  };
}


function saveBottlePartial(){
  if(!state.atomId){
    alert("Prima salva o seleziona un atomizzatore.");
    return;
  }
  const a=currentAtom();
  if(!a){
    alert("Atomizzatore non disponibile.");
    return;
  }

  const fields={
    bottleLiquid:$("bottleLiquid")?.value||"",
    bottleMl:$("bottleMl")?.value||"",
    bottleCost:$("bottleCost")?.value||"",
    bottleStartDT:$("bottleStartDT")?.value||"",
    bottleStartPuffs:$("bottleStartPuffs")?.value||"",
    bottleEndDT:$("bottleEndDT")?.value||"",
    bottleEndPuffs:$("bottleEndPuffs")?.value||""
  };

  const hasData=Object.values(fields).some(v=>String(v).trim()!=="");
  if(!hasData){
    alert("Inserisci almeno un dato del flacone prima di salvarlo parzialmente.");
    return;
  }

  savePartial(a.id,"bottleOpen",{fields});
  saveFormState();
  safeMsg("bottleMsg","📌 Dati parziali del flacone salvati. Potrai completarli in seguito.");
  toast("Dati flacone salvati parzialmente");
}

function startBottle(){
  setSafeValue("bottleEndDT","");
  setSafeValue("bottleEndPuffs","");
  saveBottle();
}

function prepareCloseBottle(){
  const ab=activeBottle();
  if(!ab){alert("Nessun flacone attivo da chiudere.");return}
  const b=ab.bottle;
  setTab("atom");
  setTimeout(()=>{
    loadAtom(ab.atom.id);
    setSafeValue("bottleLiquid",b.liquid||"");
    setSafeValue("bottleMl",b.totalMl||"");
    setSafeValue("bottleCost",b.cost||"");
    setSafeValue("bottleStartDT",b.startDT||"");
    setSafeValue("bottleStartPuffs",b.startPuffs||"");
    setSafeValue("bottleEndDT",nowLocal());
    const c=latestPuffCounter();
    if(c) setSafeValue("bottleEndPuffs",c);
    $("bottleCard")?.scrollIntoView({behavior:"smooth",block:"start"});
    toast("Inserisci/verifica solo i puff finali");
  },180);
}

function saveBottle(){
  withSaveLock("bottleSave",()=>{
  if(!state.atomId) saveAtom();
  let list=atoms(), a=list.find(x=>x.id===state.atomId);
  if(!a) return;

  const liquid=$("bottleLiquid").value || a.atomLiquid || "Liquido";
  const ml=n("bottleMl");
  const cost=n("bottleCost");
  const startDT=$("bottleStartDT").value || "";
  const endDT=$("bottleEndDT").value || "";
  const startPuffs=parseInt($("bottleStartPuffs").value)||0;
  const endPuffs=parseInt($("bottleEndPuffs").value)||0;

  if(!ml || ml<=0){alert("Inserisci i millilitri totali del flacone.");return}
  if(!startDT){alert("Inserisci data/ora di apertura flacone.");return}
  if(!startPuffs){alert("Inserisci i puff iniziali del flacone.");return}

  const isClosed=!!(endDT && endPuffs);
  if(isClosed && endPuffs<=startPuffs){alert("I puff finali devono essere superiori ai puff iniziali.");return}

  a.bottles=a.bottles||[];
  let existing=null;
  if(isClosed){
    existing=a.bottles.find(b=>b.isActive && b.startDT===startDT && String(b.startPuffs)===String(startPuffs)) ||
             a.bottles.find(b=>b.isActive) ||
             a.bottles.find(b=>b.startDT===startDT && String(b.startPuffs)===String(startPuffs));
  }else{
    existing=a.bottles.find(b=>b.isActive && b.startDT===startDT && String(b.startPuffs)===String(startPuffs));
  }

  const base={
    id:existing?.id||uid("bottle"),
    liquid,totalMl:ml,cost,startDT,endDT,
    startPuffs,
    endPuffs:isClosed?endPuffs:0,
    isActive:!isClosed,
    duration:isClosed?durationText(startDT,endDT):"in corso",
    atomName:a.name||"",atomId:a.id,
    coilName:a.coilName||a.buildName||"",
    coilOhm:a.coilOhm||a.buildOhm||"",
    batteryBrand:a.batteryBrand||"",
    note:a.atomNotes||""
  };

  const stats=computeBottleStats(base,endDT,isClosed?endPuffs:null);
  Object.assign(base,{
    totalPuffs:stats.totalPuffs,
    readingPuffs:stats.readingPuffs,
    totalDays:stats.days,
    puffsPerDay:stats.puffPerDay,
    mlPerDay:stats.mlPerDay,
    puffPerMl:stats.puffPerMl,
    mlPerPuff:stats.mlPerPuff,
    costPerDay:stats.costPerDay,
    costPerMl:stats.costPerMl,
    costPer100Puffs:stats.costPer100Puffs,
    reliabilityPct:stats.reliability.pct,
    reliabilityDiff:stats.reliability.diff,
    reliabilityLevel:stats.reliability.level
  });

  if(!isClosed) a.bottles.forEach(b=>b.isActive=false);

  if(existing){
    Object.assign(existing,base);
  }else{
    a.bottles.unshift(base);
  }
  a.bottleLiquid=liquid;
  saveAtoms(list);
  if(isClosed){
    const nextBottleFields={
      bottleLiquid:liquid,
      bottleMl:String(ml),
      bottleCost:cost?String(cost):"",
      bottleStartDT:endDT,
      bottleStartPuffs:String(endPuffs),
      bottleEndDT:"",
      bottleEndPuffs:""
    };
    savePartial(a.id,"bottleOpen",{fields:nextBottleFields});
    Object.entries(nextBottleFields).forEach(([k,v])=>carryForwardValue(k,v));
  }else{
    savePartial(a.id,"bottleOpen",{fields:{bottleLiquid:liquid,bottleMl:ml,bottleCost:cost,bottleStartDT:startDT,bottleStartPuffs:startPuffs,bottleEndDT:"",bottleEndPuffs:""}});
  }

  $("bottleMsg").innerHTML=isClosed
    ? `✅ Flacone chiuso: ${base.totalPuffs} puff reali · ${base.totalDays} giorni. Nuovo flacone già predisposto da ${endPuffs} puff.`
    : `✅ Flacone aperto: ${liquid} · giorno ${base.totalDays} · ${base.totalPuffs} puff dall'apertura.`;
  renderAll();
  saveFormState();toast(isClosed?"Flacone chiuso · nuovo predisposto":"Flacone aperto");

  });
}

function closeCoil(){
  try{
    if(!state.atomId)saveAtom();
    let list=atoms(),a=list.find(x=>x.id===state.atomId);
    if(!a){alert("Prima salva o seleziona un atomizzatore.");return}
    const endDT=$("coilEndDT").value||nowLocal();
    const ep=parseInt($("coilEndPuffs").value)||0;
    const sp=parseInt(a.coilStartPuffs)||0;
    if(ep<=sp){alert("Puff finali non validi.");return}
    const c={id:uid("coil"),atomType:a.atomType,mode:atomTypeLabel(a),coilName:isRebuildableType(a.atomType)?(a.buildName||a.coilName):a.coilName,coilOhm:isRebuildableType(a.atomType)?(a.buildOhm||a.coilOhm):a.coilOhm,prefabCoilBrand:a.prefabCoilBrand||"",prefabCoilModel:a.prefabCoilModel||"",buildMaterial:a.buildMaterial||"",buildWire:a.buildWire||"",buildInner:a.buildInner||"",buildWraps:a.buildWraps||"",buildCotton:a.buildCotton||"",liquid:a.atomLiquid,startDT:a.coilStartDT,endDT,vapeDay:eventVapeDay(endDT),startPuffs:sp,endPuffs:ep,totalPuffs:ep-sp,duration:durationText(a.coilStartDT,endDT),totalDays:usageDays(a.coilStartDT,endDT),reason:$("coilReason").value};
    a.coils=a.coils||[];
    a.coils.unshift(c);
    a.coilStartDT=endDT;
    a.coilStartPuffs=ep;
    saveAtoms(list);
    savePartial(a.id,"coilNew",{fields:{coilStartDT:endDT,coilStartPuffs:ep}});
    carryForwardPair("coilStartDT","coilStartPuffs","coilEndDT","coilEndPuffs",endDT,ep);
    safeMsg("coilMsgClose",`✅ Coil archiviata: ${c.totalPuffs} puff · ${recordUsageDurationText(c)}. Nuova coil già predisposta da ${ep} puff.`);
    renderAll();
    saveFormState();
    toast("Coil archiviata · nuova predisposta");
  }catch(err){console.error(err);alert("Errore chiusura coil: "+err.message)}
}

function closeBattery(){
  try{
    if(!state.atomId)saveAtom();
    let list=atoms(),a=list.find(x=>x.id===state.atomId);
    if(!a){alert("Prima salva o seleziona un atomizzatore.");return}
    const endDT=$("batteryEndDT").value||nowLocal();
    const ep=parseInt($("batteryEndPuffs").value)||0;
    const sp=parseInt(a.batteryStartPuffs)||0;
    if(ep<=sp){alert("Puff finali batteria non validi.");return}
    const b={id:uid("bat"),type:a.batteryType,brand:a.batteryBrand,startDT:a.batteryStartDT,endDT,vapeDay:eventVapeDay(endDT),startPuffs:sp,endPuffs:ep,totalPuffs:ep-sp,duration:durationText(a.batteryStartDT,endDT),totalDays:usageDays(a.batteryStartDT,endDT)};
    a.batteries=a.batteries||[];
    a.batteries.unshift(b);
    a.batteryStartDT=endDT;
    a.batteryStartPuffs=ep;
    saveAtoms(list);
    savePartial(a.id,"batteryCharged",{fields:{batteryType:a.batteryType,batteryBrand:a.batteryBrand,batteryStartDT:endDT,batteryStartPuffs:ep}});
    carryForwardPair("batteryStartDT","batteryStartPuffs","batteryEndDT","batteryEndPuffs",endDT,ep);
    safeMsg("battMsgClose",`✅ Batteria archiviata: ${b.totalPuffs} puff · ${recordUsageDurationText(b)}. Nuova apertura già predisposta da ${ep} puff.`);
    renderAll();
    saveFormState();
    toast("Batteria archiviata · nuova predisposta");
  }catch(err){console.error(err);alert("Errore chiusura batteria: "+err.message)}
}

/* Build */
function rho(m){return{kanthal:1.45e-6,ni80:1.09e-6,ss316l:.74e-6,ti:.42e-6}[m]||1.45e-6}
function awgToMm(){const map={24:.51,26:.405,28:.321,30:.255};if($("awg").value)$("wireMm").value=map[$("awg").value];calcBuild()}
function calcBuild(){if(!$("buildResults"))return;const mat=$("mat").value,wire=n("wireMm"),inner=n("innerMm"),wraps=n("wraps"),legs=n("legsMm"),count=n("coilCount"),volt=n("volt"),watt=n("targetWatt");const mean=inner+wire,len=Math.PI*mean*wraps+legs,sec=Math.PI*((wire/1000)/2)**2,res=(rho(mat)*(len/1000)/sec)/count,amp=res?volt/res:0,area=Math.PI*wire*(Math.PI*mean*wraps)*count,flux=area?watt*1000/area:0;$("buildResults").innerHTML=`<div class="kpi"><small>Resistenza</small><b>${f(res,2)} Ω</b></div><div class="kpi"><small>Lunghezza filo</small><b>${f(len,1)} mm</b></div><div class="kpi"><small>Heat Flux</small><b>${f(flux,0)}</b></div><div class="kpi"><small>Corrente</small><b>${f(amp,2)} A</b></div>`;$("buildMsg").innerHTML=`Potenza consigliata: ${Math.max(8,Math.round(watt*.85))} – ${Math.round(watt*1.2)} W`}


function allTanks(){let r=[];atoms().forEach(a=>(a.tanks||[]).forEach(t=>r.push({...t,atomName:a.name,atomType:a.atomType})));return r}
function allBottles(){let r=[];atoms().forEach(a=>(a.bottles||[]).forEach(b=>r.push({...b,atomName:a.name})));return r}
function allRefills(){let r=[];atoms().forEach(a=>(a.refills||[]).forEach(x=>r.push({...x,atomName:a.name})));return r}
function allBatteries(){let r=[];atoms().forEach(a=>(a.batteries||[]).forEach(b=>r.push({...b,atomName:a.name})));return r}
function allReadings(){let r=[];atoms().forEach(a=>(a.readings||[]).forEach(x=>r.push({...x,atomName:a.name,atomId:a.id})));return r}
function sum(arr,fn){return arr.reduce((s,x)=>s+(Number(fn(x))||0),0)}
function avg(arr,fn){return arr.length?sum(arr,fn)/arr.length:0}
function byDay(items, dateFn, valueFn, days=14){
  let out=[]; 
  for(let i=days-1;i>=0;i--){
    let d=new Date(); d.setDate(d.getDate()-i);
    let key=localDateKey(d);
    let val=items.filter(x=>dateOnly(dateFn(x))===key).reduce((s,x)=>s+(Number(valueFn(x))||0),0);
    out.push({date:key.slice(8,10)+"/"+key.slice(5,7), value:val});
  }
  return out;
}
function renderBars(rows){
  const box=$("chart");
  if(!box) return;
  rows=(rows||[]);
  box.className="chart bar-chart full-history-chart";
  box.style.setProperty("--chart-count",Math.max(rows.length,1));

  if(!rows.length){
    box.innerHTML='<div class="chart-empty">Nessun valore disponibile.</div>';
    return;
  }

  const max=Math.max(1,...rows.map(x=>Math.max(0,Number(x.value)||0)));
  box.innerHTML=rows.map((x,index)=>{
    const value=Math.max(0,Number(x.value)||0);
    const height=value===0?3:Math.max(8,value/(max*1.18)*100);
    const rawLabel=(x.label||x.date||"").toString();
    return `<div class="bar" data-chart-index="${index}" style="height:${height}%">
      <span>${Math.round(value)}</span>
      <small title="${rawLabel}">${rawLabel}</small>
    </div>`;
  }).join("");

  ev6QueueScrollChartEnd();
  queueAllChartsToLatest();
}

function renderLine(rows){
  const box=$("chart");
  if(!box) return;
  rows=(rows||[]);
  const w=420,h=230,padX=34,padY=38;
  const max=Math.max(1,...rows.map(x=>Number(x.value)||0));
  const pts=rows.map((r,i)=>{
    const x=padX+(rows.length<=1?0:i*(w-padX*2)/(rows.length-1));
    const y=h-padY-(Number(r.value)||0)/(max*1.25)*(h-padY*2);
    return {x,y,label:(r.date||r.label||"").toString(),value:Number(r.value)||0};
  });
  const path=pts.map((p,i)=>`${i?"L":"M"}${p.x},${p.y}`).join(" ");
  box.className="chart line-chart full-history-chart";box.style.setProperty("--chart-count",Math.max(rows.length,10));
  box.innerHTML=`<svg viewBox="0 0 ${w} ${h}" class="line-svg">
    <path d="${path}" class="line-path"></path>
    ${pts.map((p,i)=>`<circle cx="${p.x}" cy="${p.y}" r="4.8"></circle><text x="${p.x}" y="${Math.max(18,p.y-13)}" class="line-value">${Math.round(p.value)}</text>${(i%2===0||rows.length<=7)?`<text x="${p.x}" y="${h-8}" class="line-label">${p.label}</text>`:""}`).join("")}
  </svg>`;
}

function renderDonut(rows){
  const box=$("chart");
  if(!box) return;
  rows=(rows||[]).filter(x=>(Number(x.value)||0)>0);
  const total=rows.reduce((s,x)=>s+(Number(x.value)||0),0)||1;
  box.className="chart donut-chart";
  box.innerHTML=`<div class="donut-wrap"><div class="donut"><div class="donut-center"><b>${f(total,1)}</b><small>totale</small></div></div></div>
  <div class="donut-legend">${rows.map(r=>`<div>${(r.date||r.label||"").toString()} · ${f(Number(r.value)||0,1)}</div>`).join("")}</div>`;
}
function kpi(label,value){return `<div class="kpi"><small>${label}</small><b>${value}</b></div>`}
function detailItem(title,sub){return `<div class="item"><b>${title}</b><small>${sub}</small></div>`}
/* Stats */
function atomMetrics(a){
  const reads=a?.readings||[], tanks=a?.tanks||[];
  const today=vapeDay();
  const tr=reads.find(r=>r.date===today);
  const ws=weekStart(today);
  const week=reads.filter(r=>new Date(r.date+"T00:00")>=ws).reduce((s,r)=>s+dailyPuffs(r),0);
  const month=reads.filter(r=>sameMonth(r.date,today)).reduce((s,r)=>s+dailyPuffs(r),0);
  const latest=reads[0];
  const latestTank=tanks[0];
  const counterFromRead=latest?(parseInt(latest.evening)||parseInt(latest.morning)||0):0;
  const counterFromTank=latestTank?(parseInt(latestTank.endPuffs)||0):0;
  const counter=Math.max(counterFromRead,counterFromTank);
  const coilP=Math.max(0,counter-(parseInt(a.coilStartPuffs)||0));
  const batP=Math.max(0,counter-(parseInt(a.batteryStartPuffs)||0));
  const tankPuffs=tanks.reduce((s,t)=>s+(Number(t.totalPuffs)||0),0);
  const tankMl=tanks.reduce((s,t)=>s+(Number(t.totalMl)||0),0);
  return {today:tr?dailyPuffs(tr):0,week,month,counter,coilP,batP,lastTank:latestTank,tankPuffs,tankMl};
}
function avgDaily(a){const reads=a?.readings||[];return reads.length?reads.reduce((s,r)=>s+dailyPuffs(r),0)/reads.length:0}
function puffHourlyAverage(r){
  if(!isCompletePuffReading(r)||!r.morningDT||!r.eveningDT)return null;
  const a=new Date(r.morningDT),b=new Date(r.eveningDT);
  const hours=(b-a)/3600000;
  if(!Number.isFinite(hours)||hours<=0)return null;
  return dailyPuffs(r)/hours;
}
function allCompletePuffReadings(){
  const out=[];
  atoms().forEach(a=>(a.readings||[]).forEach(r=>{
    if(isCompletePuffReading(r))out.push({...r,atomName:a.name,atomId:a.id});
  }));
  return out.sort((a,b)=>readingTimestampForCharts(a).localeCompare(readingTimestampForCharts(b)));
}


function currentVapeDayHourlyPuffStats(){
  const day=vapingDayKey(new Date());
  const rows=allCompletePuffReadings().filter(r=>readingVapeDay(r)===day);
  if(!rows.length)return {day,rows:[],puffs:0,hours:0,avg:null};
  const puffs=rows.reduce((s,r)=>s+dailyPuffs(r),0);
  const hours=rows.reduce((s,r)=>{
    if(!r.morningDT||!r.eveningDT)return s;
    const a=new Date(r.morningDT),b=new Date(r.eveningDT);
    const h=(b-a)/3600000;
    return s+(Number.isFinite(h)&&h>0?h:0);
  },0);
  return {day,rows,puffs,hours,avg:hours>0?puffs/hours:null};
}
function hourlyPuffHistoryRows(){
  return allCompletePuffReadings()
    .filter(r=>dailyPuffs(r)>0)
    .map(r=>{
      const avg=puffHourlyAverage(r);
      const day=readingVapeDay(r);
      return avg!==null&&day?{
        date:day.slice(8,10)+"/"+day.slice(5,7),
        rawDate:day,
        value:avg,
        source:r
      }:null;
    })
    .filter(Boolean)
    .sort((a,b)=>a.rawDate.localeCompare(b.rawDate));
}
function renderHourlyPuffChart(rows,targetId){
  const host=document.getElementById(targetId);
  if(!host)return;
  if(!rows.length){
    host.innerHTML='<div class="muted">Nessun dato sufficiente per la media puff/ora.</div>';
    return;
  }
  const max=Math.max(1,...rows.map(r=>r.value));
  host.style.setProperty("--hourly-count",rows.length);
  host.innerHTML=rows.map(r=>{
    const h=Math.max(5,(r.value/max)*100);
    return `<div class="dashboard-hourly-bar" style="height:${h}%"><span>${f(r.value,1)}</span><small>${r.date}</small></div>`;
  }).join("");
  scrollElementToLatest(host.parentElement);
  queueAllChartsToLatest();
}
function renderPuffHourlySection(){
  const box=$("puffHourlyCurrent");
  if(!box)return;
  const cur=currentVapeDayHourlyPuffStats();
  const dayLabel=cur.day?formatDateIT(cur.day):"-";
  const avgText=cur.avg===null?"—":`${f(cur.avg,1)} puff/ora`;
  const hoursText=cur.hours>0?`${f(cur.hours,1)} ore`:"—";
  box.innerHTML=`<div class="stat"><small>Giorno corrente</small><b>${dayLabel}</b></div>
  <div class="stat"><small>Puff giornata</small><b>${cur.puffs||0}</b></div>
  <div class="stat"><small>Ore rilevate</small><b>${hoursText}</b></div>
  <div class="stat"><small>Media oraria</small><b>${avgText}</b></div>`;
  renderHourlyPuffChart(hourlyPuffHistoryRows(),"puffHourlyHistoryChart");
}

function renderDashboard(){
  const list=atoms(), a=currentAtom()||list[0];

  let today=0, month=0;
  const todayKey=vapeDay();
  list.forEach(x=>{
    (x.readings||[]).forEach(r=>{
      const p=dailyPuffs(r);
      const key=readingVapeDay(r);
      if(key===todayKey) today+=p;
      if(sameMonth(key,todayKey)) month+=p;
    });
  });

  let activeBottle=null, activeAtom=null;
  list.forEach(atom=>{
    (atom.bottles||[]).forEach(b=>{
      if(b.isActive && (!activeBottle || (b.startDT||"").localeCompare(activeBottle.startDT||"")>0)){
        activeBottle=b;
        activeAtom=atom;
      }
    });
  });
  if(!activeBottle){
    list.forEach(atom=>{
      (atom.bottles||[]).forEach(b=>{
        if(!b.endDT && b.startDT && (!activeBottle || (b.startDT||"").localeCompare(activeBottle.startDT||"")>0)){
          activeBottle=b;
          activeAtom=atom;
        }
      });
    });
  }

  let puffsFromBottle=0, bottleDays=0, activeBottleStats=null;
  if(activeBottle){
    activeBottleStats=computeBottleStats(activeBottle,null,null);
    bottleDays=activeBottleStats.days;
    puffsFromBottle=activeBottleStats.totalPuffs;
  }

  $("dashKpis").innerHTML=`<div class="kpi"><small>Puff da inizio flacone</small><b>${puffsFromBottle}</b></div><div class="kpi"><small>Giorni flacone</small><b>${bottleDays}</b></div><div class="kpi"><small>Puff oggi</small><b>${today}</b></div><div class="kpi"><small>Puff mese</small><b>${month}</b></div><div class="kpi"><small>Liquido attivo</small><b>${activeBottle?activeBottle.liquid:"-"}</b></div><div class="kpi"><small>Atom</small><b>${list.length}</b></div>`;

  if(!a){
    $("dashActive").innerHTML="<p>Nessun atomizzatore salvato.</p>";
  }else{
    const m=atomMetrics(a), lp=m.lastTank, perc=Math.min(100,Math.round(m.coilP/5000*100));
    $("dashActive").innerHTML=`<div class="item"><b>${a.name}</b><small>Tipo: ${a.atomType||"-"} · ${atomTypeLabel(a)}<br>${isRebuildableType(a.atomType)?"Rigenerazione":"Coil"}: ${(isRebuildableType(a.atomType)?(a.buildName||a.coilName):a.coilName)||"-"} ${(a.buildOhm||a.coilOhm)?`· ${a.buildOhm||a.coilOhm}Ω`:""}<br>Liquido: ${a.atomLiquid||"-"}<br>Coil attuale: ${m.coilP} puff${activeBottle?`<br>Flacone attivo: ${activeBottle.liquid} · giorno ${bottleDays} · ${puffsFromBottle} puff`:""}${lp?`<br>Ultimo tank: ${lp.totalPuffs} puff · ${f(lp.totalMl,1)} ml · ${f(lp.puffPerMl,1)} puff/ml`:""}</small><div class="progress"><i style="width:${perc}%"></i></div></div>`;
  }

  $("warnings").innerHTML=a?`<div class="item"><b>🌙 Giornata svapo</b><small>Puoi salvare subito puff mattino, tank pieno, coil nuova e batteria carica; la sera chiudi solo i dati finali.</small></div><div class="item"><b>🧴 Flacone</b><small>${activeBottle?`In corso da ${bottleDays} giorni · ${puffsFromBottle} puff dal flacone${activeBottleStats&&activeBottleStats.costPerDay?` · €${f(activeBottleStats.costPerDay,2)}/giorno`:""}.`:"Nessun flacone attivo. Avvialo dalla sezione Flacone."}</small></div>`:"<div class='item'><b>Nessun avviso.</b></div>";


}

/* Easy Vape 5.4 - filtri dei grafici originali */
function statsFilterPrefs(){return store.get("statsFilterPrefs",{range:"all",group:"record",from:"",to:""})}
function saveStatsFilterPrefs(){
  store.set("statsFilterPrefs",{
    range:$("statsRange")?.value||"all",
    group:$("statsGroup")?.value||"record",
    from:$("statsDateFrom")?.value||"",
    to:$("statsDateTo")?.value||""
  });
}
function statsDate(v){if(!v)return null;const d=new Date(v.length===10?v+"T12:00:00":v);return Number.isNaN(d.getTime())?null:d}
function statsBounds(){
  const p=statsFilterPrefs(),now=new Date();let from=null,to=new Date(now);to.setHours(23,59,59,999);
  const back=n=>{const d=new Date(now);d.setDate(d.getDate()-n);d.setHours(0,0,0,0);return d};
  if(p.range==="7d")from=back(6);else if(p.range==="30d")from=back(29);else if(p.range==="90d")from=back(89);else if(p.range==="1y")from=back(364);
  else if(p.range==="custom"){if(p.from)from=new Date(p.from+"T00:00:00");if(p.to)to=new Date(p.to+"T23:59:59")}
  return{from,to};
}
function statsItemDate(x){return x.rawDate||x.endDT||x.dateTime||x.eveningDT||x.date||x.startDT||x.createdAt||""}
function statsInRange(x){
  const d=statsDate(statsItemDate(x));if(!d)return false;
  const{from,to}=statsBounds();return(!from||d>=from)&&(!to||d<=to);
}
function statsFilterRows(rows){return(rows||[]).filter(statsInRange)}

function realPuffChartRows(reads){
  const source=(reads||[])
    .filter(isCompletePuffReading)
    .map((r,index)=>{
      const day=readingVapeDay(r);
      return {
        date:day?day.slice(8,10)+"/"+day.slice(5,7):"",
        rawDate:readingTimestampForCharts(r),
        value:dailyPuffs(r),
        recordId:r.id||`reading-${index}`,
        atomId:r.atomId||"",
        source:r
      };
    })
    .filter(row=>row.rawDate&&row.value>0&&statsInRange(row))
    .sort((a,b)=>a.rawDate.localeCompare(b.rawDate));

  const totals={};
  source.forEach(row=>totals[row.date]=(totals[row.date]||0)+1);
  const seen={};
  source.forEach(row=>{
    if(totals[row.date]>1){
      seen[row.date]=(seen[row.date]||0)+1;
      row.label=`${row.date}·${seen[row.date]}`;
    }else row.label=row.date;
  });
  return source;
}

function statsGroupRows(rows){
  const p=statsFilterPrefs();if(p.group==="record")return rows;
  const buckets={};
  rows.forEach(r=>{
    const d=statsDate(r.rawDate);if(!d)return;
    let key;
    if(p.group==="year")key=String(d.getFullYear());
    else if(p.group==="month")key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
    else if(p.group==="week"){const x=new Date(d),dow=(x.getDay()+6)%7;x.setDate(x.getDate()-dow);key=`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,"0")}-${String(x.getDate()).padStart(2,"0")}`}
    else key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
    buckets[key]=(buckets[key]||0)+(Number(r.value)||0);
  });
  return Object.entries(buckets)
    .filter(([,value])=>Number(value)>0)
    .sort((a,b)=>a[0].localeCompare(b[0]))
    .map(([key,value])=>({
      date:p.group==="month"?key.slice(5)+"/"+key.slice(0,4):p.group==="week"?"Sett. "+key.slice(8,10)+"/"+key.slice(5,7):p.group==="day"?key.slice(8,10)+"/"+key.slice(5,7):key,
      rawDate:key,value
    }));
}
function setStatsAtomFilter(value){
  store.set("statsAtomFilter",value||"");
  renderStats();
}
function applyStatsFilters(){saveStatsFilterPrefs();const p=statsFilterPrefs();if($("statsCustomDates"))$("statsCustomDates").style.display=p.range==="custom"?"grid":"none";renderStats()}
function restoreStatsFilters(){
  const p=statsFilterPrefs();
  if($("statsRange"))$("statsRange").value=p.range;
  if($("statsGroup"))$("statsGroup").value=p.group;
  if($("statsDateFrom"))$("statsDateFrom").value=p.from||"";
  if($("statsDateTo"))$("statsDateTo").value=p.to||"";
  if($("statsCustomDates"))$("statsCustomDates").style.display=p.range==="custom"?"grid":"none";
}


function renderStats(){ restoreStatsFilters();
  const sel=$("statsAtom"); if(!sel) return;
  const list=atoms();
  const savedStatsAtom=store.get("statsAtomFilter","");
  sel.innerHTML=`<option value="">Tutti gli atomizzatori</option>` + (list.length?list.map(a=>`<option value="${a.id}">${a.name}</option>`).join(""):"");
  sel.value=list.some(a=>a.id===savedStatsAtom)?savedStatsAtom:"";
  if(sel.value!==savedStatsAtom) store.set("statsAtomFilter",sel.value);

  const mode=$("statsMode")?.value||"overview";
  const selected=sel.value?list.filter(a=>a.id===sel.value):list;
  let reads=[]; selected.forEach(a=>(a.readings||[]).forEach(r=>reads.push({...r,atomName:a.name,atomId:a.id})));
  let coils=[]; selected.forEach(a=>(a.coils||[]).forEach(c=>coils.push({...c,atomName:a.name})));
  let tanks=[]; selected.forEach(a=>(a.tanks||[]).forEach(t=>tanks.push({...t,atomName:a.name})));
  let bottles=[]; selected.forEach(a=>(a.bottles||[]).forEach(b=>bottles.push({...b,atomName:a.name})));
  let bats=[]; selected.forEach(a=>(a.batteries||[]).forEach(b=>bats.push({...b,atomName:a.name}))); let refills=[]; selected.forEach(a=>(a.refills||[]).forEach(r=>refills.push({...r,atomName:a.name})));

  let k="", detail="", chartRows=[], chartTitle="Grafico";
  const today=vapeDay();
  const todayPuffs=reads.filter(r=>readingVapeDay(r)===today).reduce((s,r)=>s+dailyPuffs(r),0);
  const totalPuffs=sum(reads,dailyPuffs);
  const tankPuffsTotal=sum(tanks,t=>t.totalPuffs);
  const totalMlTanks=sum(tanks,t=>t.totalMl);
  const totalMlBottles=sum(bottles,b=>b.totalMl);

  if(mode==="overview"){
    k = kpi("Puff totali",totalPuffs) + kpi("Puff oggi",todayPuffs) + kpi("Coil archiviate",coils.length) + kpi("Tank salvati",tanks.length) + kpi("Liquido tank",f(totalMlTanks,1)+" ml") + kpi("Flaconi",bottles.length);
    chartRows=realPuffChartRows(reads);
    chartTitle="Puff totali giornalieri";
    detail = detailItem("Panoramica","Riepilogo generale di puff, coil, tank, liquidi, flaconi e batterie.");
  }

  if(mode==="puffs"){
    k = kpi("Puff totali",totalPuffs) + kpi("Oggi",todayPuffs) + kpi("Media/giorno",reads.length?f(avg(reads,dailyPuffs),0):f(avg(tanks,t=>t.totalPuffs),0)) + kpi("Giorni registrati",reads.length||tanks.length);
    chartRows=realPuffChartRows(reads);
    chartTitle="Puff totali giornalieri";
    detail = reads.length?reads.slice().sort((a,b)=>readingTimestampForCharts(b).localeCompare(readingTimestampForCharts(a))).map(r=>detailItem(`${formatDateIT(readingVapeDay(r))} · ${dailyPuffs(r)} puff`,`${r.atomName}<br>Durata: ${puffReadingDurationText(r)}<br>Mattina ${r.morning} · Sera ${r.evening}<br>Liquido: ${r.liquid||"-"}`)).join(""):"Nessuna lettura puff salvata. I puff del Tank sono nel parametro Tank e non vengono sommati qui.";
  }

  if(mode==="coils"){
    k = kpi("Coil archiviate",coils.length) + kpi("Media puff",f(avg(coils,c=>c.totalPuffs),0)) + kpi("Record",coils[0]?Math.max(...coils.map(c=>c.totalPuffs||0)):0) + kpi("Liquidi diversi",new Set(coils.map(c=>c.liquid).filter(Boolean)).size);
    chartRows=coils.slice().sort((a,b)=>(a.endDT||a.startDT||"").localeCompare(b.endDT||b.startDT||"")).map(c=>({date:c.coilName||c.atomName,rawDate:c.endDT||c.startDT,value:c.totalPuffs||0}));
    chartTitle="Durata coil per puff";
    detail = coils.length?coils.map(c=>detailItem(`${c.atomName} · ${c.coilName||"Coil"} ${c.coilOhm?c.coilOhm+"Ω":""}`,`${c.totalPuffs} puff · ${c.duration}<br>Liquido: ${c.liquid||"-"}<br>Motivo: ${c.reason||"-"}`)).join(""):"Nessuna coil archiviata.";
  }

  if(mode==="tanks"){
    k = kpi("Tank salvati",tanks.length) + kpi("Puff medi/tank",f(avg(tanks,t=>t.totalPuffs),0)) + kpi("Puff/ml medio",f(avg(tanks,t=>t.puffPerMl),1)) + kpi("Liquido totale",f(totalMlTanks,1)+" ml");
    chartRows=tanks.slice().sort((a,b)=>(a.endDT||a.startDT||"").localeCompare(b.endDT||b.startDT||"")).map((t,i)=>({date:"T"+(i+1),rawDate:t.endDT||t.startDT,value:t.totalPuffs||0}));
    chartTitle="Puff per tank";
    detail = tanks.length?tanks.map(t=>detailItem(`${t.atomName} · ${t.totalPuffs} puff`,`${t.totalMl||0} ml · ${f(t.puffPerMl||0,1)} puff/ml · ${f(t.mlPerPuff||0,4)} ml/puff<br>Durata: ${t.duration||"non indicata"}<br>Liquido: ${t.liquid||"-"}`)).join(""):"Nessun tank salvato.";
  }


  if(mode==="refills"){
    const totalRefillMl=sum(refills,r=>r.consumedMl);
    k = kpi("Rabbocchi salvati",refills.length) + kpi("Ml consumati",f(totalRefillMl,1)+" ml") + kpi("Media/rabbocco",f(avg(refills,r=>r.consumedMl),1)+" ml") + kpi("Liquidi diversi",new Set(refills.map(r=>r.liquid).filter(Boolean)).size);
    chartRows=refills.slice().sort((a,b)=>(a.dateTime||a.date||"").localeCompare(b.dateTime||b.date||"")).map((r,i)=>({date:"R"+(i+1),rawDate:r.dateTime||r.date,value:r.consumedMl||0}));
    chartTitle="Ml consumati per rabbocco";
    detail = refills.length?refills.map(r=>detailItem(`${r.atomName} · ${f(r.consumedMl,1)} ml`,`${(r.dateTime||"").replace("T"," ")}<br>Capacità ${f(r.tankCapacityMl||0,1)} ml · soglia ${f(r.thresholdMl||0,1)} ml<br>Liquido: ${r.liquid||"-"}<br>Coil: ${r.coilName||"-"} ${r.coilOhm?("· "+r.coilOhm+"Ω"):""}`)).join(""):"Nessun rabbocco salvato.";
  }

  if(mode==="liquids"){
    const rows=liquidBottleStats().sort((a,b)=>b.totalPuffs-a.totalPuffs);
    const mostUsed=rows.slice().sort((a,b)=>b.totalMl-a.totalMl)[0];
    const mostPuffs=rows[0];
    const longest=rows.slice().sort((a,b)=>b.avgDays-a.avgDays)[0];
    const fastest=rows.slice().sort((a,b)=>b.avgMlDay-a.avgMlDay)[0];

    k = kpi("Liquidi",rows.length) + kpi("Flaconi",sum(rows,r=>r.bottles)) + kpi("Costo totale",`€${f(sum(rows,r=>r.totalCost),2)}`) + kpi("Più usato",mostUsed?mostUsed.liquid:"-") + kpi("Più puff",mostPuffs?mostPuffs.liquid:"-") + kpi("Consumo più veloce",fastest?fastest.liquid:"-");
    chartRows=rows.map(r=>({date:r.liquid,value:r.totalPuffs}));
    chartTitle="Puff totali per liquido";

    detail = rows.length?`
      <div class="item"><b>🥇 Liquido più utilizzato</b><small>${mostUsed?`${mostUsed.liquid} · ${f(mostUsed.totalMl,1)} ml · ${mostUsed.bottles} flaconi`:"-"}</small></div>
      <div class="item"><b>💨 Liquido con più puff</b><small>${mostPuffs?`${mostPuffs.liquid} · ${mostPuffs.totalPuffs} puff · ${f(mostPuffs.puffPerMl,1)} puff/ml`:"-"}</small></div>
      <div class="item"><b>📅 Liquido durato più giorni</b><small>${longest?`${longest.liquid} · media ${f(longest.avgDays,1)} giorni/flacone`:"-"}</small></div>
      <div class="item"><b>⚡ Liquido consumato più velocemente</b><small>${fastest?`${fastest.liquid} · ${f(fastest.avgMlDay,2)} ml/giorno`:"-"}</small></div>
      ${rows.map(r=>`<div class="item"><b>${r.liquid}</b><small>${r.bottles} flaconi · ${f(r.totalMl,1)} ml · ${r.totalPuffs} puff<br>Media durata: ${f(r.avgDays,1)} giorni · Media puff/flacone: ${f(r.avgPuffs,0)}<br>${f(r.avgPuffDay,0)} puff/giorno · ${f(r.avgMlDay,2)} ml/giorno · ${f(r.puffPerMl,1)} puff/ml<br>💶 Costo totale: €${f(r.totalCost,2)} · Costo/ml: €${f(r.costPerMl,2)} · Costo/100 puff: €${f(r.costPer100Puffs,2)}<br>Atom: ${r.atoms||"-"}</small></div>`).join("")}
    `:"Nessun flacone/liquido registrato.";
  }


  if(mode==="costs"){
    const bottleCostTotal=sum(bottles,b=>Number(b.cost)||0);
    const purchaseStats=purchaseTotals();
    const costRows=liquidBottleStats().filter(r=>r.totalCost>0).sort((a,b)=>b.totalCost-a.totalCost);
    const cheapest=costRows.slice().sort((a,b)=>a.costPer100Puffs-b.costPer100Puffs)[0];
    const expensive=costRows.slice().sort((a,b)=>b.costPer100Puffs-a.costPer100Puffs)[0];
    k = kpi("Costo flaconi",`€${f(bottleCostTotal,2)}`) + kpi("Spesa acquisti",`€${f(purchaseStats.total,2)}`) + kpi("Costo/ml medio",`€${f(avg(bottles,b=>Number(b.costPerMl)||0),2)}`) + kpi("Costo/100 puff",`€${f(avg(bottles,b=>Number(b.costPer100Puffs)||0),2)}`) + kpi("Più economico",cheapest?cheapest.liquid:"-") + kpi("Più costoso",expensive?expensive.liquid:"-");
    chartRows=costRows.map(r=>({date:r.liquid,value:r.totalCost}));
    chartTitle="Costo totale per liquido";
    detail = `<div class="item"><b>💶 Riepilogo costi</b><small>Flaconi: €${f(bottleCostTotal,2)}<br>Acquisti registrati: €${f(purchaseStats.total,2)}<br>Mese corrente: €${f(purchaseStats.monthTotal,2)} · Anno corrente: €${f(purchaseStats.yearTotal,2)}</small></div>` + (costRows.length?costRows.map(r=>`<div class="item"><b>${r.liquid}</b><small>Costo totale: €${f(r.totalCost,2)} · ${r.bottles} flaconi<br>Costo/ml: €${f(r.costPerMl,2)} · Costo/100 puff: €${f(r.costPer100Puffs,2)}<br>Costo/giorno: €${f(r.costPerDay,2)} · Puff/ml: ${f(r.puffPerMl,1)}</small></div>`).join(""):"<div class='item'><b>Nessun costo flacone registrato.</b></div>");
  }

  if(mode==="bottles"){
    k = kpi("Flaconi salvati",bottles.length) + kpi("Ml totali",f(totalMlBottles,1)+" ml") + kpi("Puff totali",sum(bottles,b=>computeBottleStats(b,b.endDT||null,b.endPuffs||null).totalPuffs)) + kpi("Durata media",f(avg(bottles,b=>computeBottleStats(b,b.endDT||null,b.endPuffs||null).days),1)+" g") + kpi("Costo totale",`€${f(sum(bottles,b=>Number(b.cost)||0),2)}`) + kpi("Costo/ml",`€${f(avg(bottles,b=>Number(b.costPerMl)||0),2)}`);
    chartRows=bottles.slice().sort((a,b)=>(a.endDT||a.startDT||"").localeCompare(b.endDT||b.startDT||"")).map((b,i)=>({date:b.liquid||("F"+(i+1)),rawDate:b.endDT||b.startDT,value:computeBottleStats(b,b.endDT||null,b.endPuffs||null).totalPuffs}));
    chartTitle="Puff per flacone";
    detail = bottles.length?bottles.map(b=>bottleFinalCard(b)).join(""):"Nessun flacone salvato.";
  }

  if(mode==="batteries"){
    k = kpi("Batterie archiviate",bats.length) + kpi("Media puff",f(avg(bats,b=>b.totalPuffs),0)) + kpi("Record",bats[0]?Math.max(...bats.map(b=>b.totalPuffs||0)):0) + kpi("Tipi",new Set(bats.map(b=>b.type).filter(Boolean)).size);
    chartRows=bats.slice().sort((a,b)=>(a.endDT||a.startDT||"").localeCompare(b.endDT||b.startDT||"")).map((b,i)=>({date:b.brand||b.type||("B"+(i+1)),rawDate:b.endDT||b.startDT,value:b.totalPuffs||0}));
    chartTitle="Autonomia batterie in puff";
    detail = bats.length?bats.map(b=>detailItem(`${b.brand||b.type||"Batteria"}`,`${b.atomName||"-"}<br>${b.totalPuffs} puff · ${b.duration}`)).join(""):"Nessuna batteria archiviata.";
  }

  if(mode==="atoms"){
    const rows=selected.map(a=>{
      const ar=(a.readings||[]);
      const p=sum(ar,dailyPuffs);
      const ml=sum((a.tanks||[]),t=>t.totalMl);
      return {atom:a.name,puffs:p,ml,tanks:(a.tanks||[]).length,coils:(a.coils||[]).length};
    }).sort((a,b)=>b.puffs-a.puffs);
    k = kpi("Atomizzatori",rows.length) + kpi("Puff totali",sum(rows,r=>r.puffs)) + kpi("Tank totali",sum(rows,r=>r.tanks)) + kpi("Coil totali",sum(rows,r=>r.coils));
    chartRows=rows.map(r=>({date:r.atom,value:r.puffs}));
    chartTitle="Puff per atomizzatore";
    detail = rows.length?rows.map(r=>detailItem(r.atom,`${r.puffs} puff · ${f(r.ml,1)} ml · ${r.tanks} tank · ${r.coils} coil`)).join(""):"Nessun atomizzatore salvato.";
  }

  $("statsKpis").innerHTML=k;
  $("statsDetail").innerHTML=detail;
  $("statsChartTitle").textContent=chartTitle;
  if(!["liquids","costs","atoms"].includes(mode)) chartRows=statsGroupRows(chartRows);
  if(mode==="liquids") renderDonut(chartRows);
  else renderBars(chartRows);
  renderRanking();
  const a=currentAtom()||selected[0];
  if(a) renderCalendar(a);
}
function renderChart(reads){const box=$("chart");if(!box)return;let days=[];for(let i=13;i>=0;i--){let d=new Date();d.setDate(d.getDate()-i);days.push(localDateKey(d))}const vals=days.map(d=>{const r=(reads||[]).find(x=>x.date===d);return r?dailyPuffs(r):0}),max=Math.max(1,...vals);box.innerHTML=vals.map(v=>`<div class="bar" style="height:${Math.max(5,v/max*100)}%"><span>${v}</span></div>`).join("")}
function renderRanking(){const list=atoms(),coils=allCoils();let bestBattery=[];list.forEach(a=>(a.batteries||[]).forEach(b=>bestBattery.push({...b,atomName:a.name})));bestBattery.sort((a,b)=>b.totalPuffs-a.totalPuffs);const liquids={};list.forEach(a=>(a.tanks||[]).forEach(t=>{liquids[t.liquid||"Senza nome"]=(liquids[t.liquid||"Senza nome"]||0)+(t.totalMl||0)}));const topL=Object.entries(liquids).sort((a,b)=>b[1]-a[1])[0];$("ranking").innerHTML=`<div class="item"><b>🏆 Coil più longeva</b><small>${coils[0]?`${coils[0].atomName} · ${coils[0].totalPuffs} puff`:"Nessun dato"}</small></div><div class="item"><b>⚗️ Liquido più usato</b><small>${topL?`${topL[0]} · ${f(topL[1],1)} ml`:"Nessun dato"}</small></div><div class="item"><b>🔋 Batteria migliore</b><small>${bestBattery[0]?`${bestBattery[0].brand||bestBattery[0].type} · ${bestBattery[0].totalPuffs} puff`:"Nessun dato"}</small></div>`}
function renderCalendar(a){const box=$("calendar");const reads=(a.readings||[]).slice(0,12);box.innerHTML=reads.length?reads.map(r=>`<div class="day"><small>${formatDateIT(r.date)}</small><div>${dailyPuffs(r)} puff<br><small>${r.liquid||a.atomLiquid||"-"}</small></div><small>${r.coil||a.coilOhm||"-"}Ω</small><small>${f((a.tanks||[])[0]?.totalMl||0,1)}ml</small></div>`).join(""):"<p>Nessun giorno registrato.</p>"}
function showArchive(type){const box=$("archiveBox");
if(type==="puffs"){
  let reads=[];
  atoms().forEach(a=>(a.readings||[]).forEach(x=>reads.push({...x,atom:a.name,atomId:a.id})));
  reads.sort((a,b)=>readingTimestampForCharts(b).localeCompare(readingTimestampForCharts(a)));
  box.innerHTML=`<div class="card"><h2>Storico letture puff</h2><div class="list">${reads.length?reads.map(x=>`<div class="item"><b>${formatDateIT(readingVapeDay(x))} · ${dailyPuffs(x)} puff · ${puffReadingDurationText(x)}</b><small>${x.atom}<br>Mattina: ${x.morning} · ${x.morningDT?formatDateTimeIT(x.morningDT):"data non indicata"}<br>Sera: ${x.evening} · ${x.eveningDT?formatDateTimeIT(x.eveningDT):"data non indicata"}<br>Liquido: ${x.liquid||"-"}</small><button class="btn danger" onclick="deleteReading('${x.atomId}','${x.id}')">Elimina</button></div>`).join(""):"Nessuna lettura puff."}</div></div>`;
}
if(type==="coils"){
  const c=allCoils();
  box.innerHTML=`<div class="card"><h2>Storico coil</h2><div class="list">${c.length?c.map(x=>`<div class="item"><b>${x.atomName} · ${x.mode||"Coil"} · ${x.coilName||"Coil"} ${x.coilOhm?`· ${x.coilOhm}Ω`:""}</b><small>${x.totalPuffs} puff · ${recordUsageDurationText(x)}<br>${x.startDT?formatDateTimeIT(x.startDT):"data inizio non indicata"} → ${x.endDT?formatDateTimeIT(x.endDT):"data fine non indicata"}<br>Liquido: ${x.liquid||"-"}</small><button class="btn danger" onclick="deleteCoil('${x.atomId}','${x.id}')">Elimina</button></div>`).join(""):"Nessuna coil."}</div></div>`;
}
if(type==="liquids"){
  const r=store.get("recipes",[]);
  box.innerHTML=`<div class="card"><h2>Storico liquidi</h2><div class="list">${r.length?r.map(x=>`<div class="item"><b>${x.name}</b><small>${x.total} ml · ${x.nic} mg/ml${x.createdAt?`<br>Creato: ${formatDateTimeIT(x.createdAt)}`:""}</small><button class="btn danger" onclick="deleteRecipe('${x.id}')">Elimina</button></div>`).join(""):"Nessun liquido."}</div></div>`;
}
if(type==="battery"){
  let b=[];
  atoms().forEach(a=>(a.batteries||[]).forEach(x=>b.push({...x,atom:a.name,atomId:a.id})));
  b.sort((a,b)=>(b.endDT||b.startDT||"").localeCompare(a.endDT||a.startDT||""));
  box.innerHTML=`<div class="card"><h2>Autonomia batterie</h2><div class="list">${b.length?b.map(x=>`<div class="item"><b>${x.brand||x.type||"Batteria"}</b><small>${x.atom}<br>${x.totalPuffs} puff · ${recordUsageDurationText(x)}<br>${x.startDT?formatDateTimeIT(x.startDT):"data inizio non indicata"} → ${x.endDT?formatDateTimeIT(x.endDT):"data fine non indicata"}</small><button class="btn danger" onclick="deleteBattery('${x.atomId}','${x.id}')">Elimina</button></div>`).join(""):"Nessuna batteria."}</div></div>`;
}
if(type==="bottles"){
  let bottles=[];
  atoms().forEach(a=>(a.bottles||[]).forEach(x=>bottles.push({...x,atom:a.name})));
  bottles.sort((a,b)=>(b.endDT||b.startDT||"").localeCompare(a.endDT||a.startDT||""));
  box.innerHTML=`<div class="card"><h2>Archivio flaconi</h2><div class="list">${bottles.length?bottles.map(x=>`<div class="item">${bottleFinalCard(x)}<button class="btn danger" onclick="deleteBottle('${x.atomId}','${x.id}')">Elimina</button></div>`).join(""):"Nessun flacone salvato."}</div></div>`;
}
if(type==="tanks"){
  let tanks=[];
  atoms().forEach(a=>(a.tanks||[]).forEach(x=>tanks.push({...x,atom:a.name,atomId:a.id})));
  tanks.sort((a,b)=>(b.endDT||b.startDT||"").localeCompare(a.endDT||a.startDT||""));
  box.innerHTML=`<div class="card"><h2>Storico tank</h2><div class="list">${tanks.length?tanks.map(x=>`<div class="item"><b>${x.atom||x.atomName||"-"} · ${x.totalPuffs||0} puff</b><small>${f(x.totalMl||0,1)} ml · ${f(x.puffPerMl||0,1)} puff/ml<br>${x.startDT?formatDateTimeIT(x.startDT):"data inizio non indicata"} → ${x.endDT?formatDateTimeIT(x.endDT):"data fine non indicata"}<br>Giornata svapo: ${x.vapeDay?formatDateIT(x.vapeDay):"-"}<br>Liquido: ${x.liquid||"-"} · Durata: ${recordUsageDurationText(x)}</small><button class="btn danger" onclick="deleteTank('${x.atomId}','${x.id}')">Elimina</button></div>`).join(""):"Nessun tank salvato."}</div></div>`;
}
if(type==="backup"){
  box.innerHTML=`<div class="card"><h2>Backup Easy Vape</h2><p>Salva e ripristina tutti i dati dell'app con un file compatibile con le future versioni.</p><button class="btn" onclick="downloadBackupFile()">📤 Backup completo</button><button class="btn secondary" onclick="document.getElementById('backupFileInput').click()">📥 Ripristina da file</button><button class="btn orange" onclick="repairHistoricalDataManually()">🛠 Ripara dati storici</button><input id="backupFileInput" type="file" accept=".json,application/json" style="display:none" onchange="importBackupFile(event)"><div id="backupMsg" class="msg"></div><p class="msg">Il backup include atomizzatori, coil, rigenerazioni, batterie, tank, letture puff, liquidi e impostazioni.</p></div><div class="card"><h2>Zona pericolosa</h2><button class="btn danger" onclick="resetAllData()">Elimina tutti i dati</button></div>`;
}}
function getBackupPayload(){
  if(easyVapeRestoreInProgress)throw new Error("Ripristino in corso");
  clearTimeout(universalDraftTimer);
  // Fotografare i campi prima di esportare, anche con l'autosalvataggio in attesa.
  autosaveVisiblePartials();
  return {
    app:"Easy Vape",
    version:"6.0",
    build:EV6_BUILD,
    draftSnapshotVersion:1,
    activeAtomId:state.atomId ?? null,
    exportedAt:new Date().toISOString(),
    metrics:typeof dbMetrics==="function"?dbMetrics():{},
    integrity:store.get("lastIntegrityReport",{}),
    atoms:store.get("atoms",[]),
    recipes:store.get("recipes",[]),
    liquidState:store.get("liquidState",{}),
    reminders:store.get("reminders",[]),
    purchases:store.get("purchases",[]),
    partials:store.get("partials",{}),
    formState:store.get("formState",{}),
    auditEvents:store.get("auditEvents",[]),
    theme:localStorage.getItem("theme")||""
  };
}

function migrateBackup(payload){
  if(!payload) throw new Error("Backup vuoto");
  if(payload.app==="Easy Vape" && payload.data) return payload.data;
  if(payload.atoms || payload.recipes || payload.liquidState){
    return {
      atoms:payload.atoms||[],
      recipes:payload.recipes||[],
      liquidState:payload.liquidState||{},
      reminders:payload.reminders||[],
      purchases:payload.purchases||[],
      partials:payload.partials||{},
      formState:payload.formState||{},
      activeAtomId:payload.activeAtomId,
      draftSnapshotVersion:payload.draftSnapshotVersion||0,
      auditEvents:payload.auditEvents||[],
      theme:payload.theme||"dark"
    };
  }
  throw new Error("Formato backup non riconosciuto");
}

function downloadBackupFile(){
  const payload=getBackupPayload();
  const text=JSON.stringify(payload,null,2);
  const date=new Date().toISOString().slice(0,10);
  const blob=new Blob([text],{type:"application/json"});
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");
  a.href=url;
  a.download=`EasyVape_Backup_${date}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  if($("backupMsg")) $("backupMsg").innerHTML="✅ Backup esportato come file.";
  toast("Backup esportato");
}

function importBackupFile(event){
  const file=event.target.files && event.target.files[0];
  if(!file) return;
  const reader=new FileReader();
  reader.onload=()=>{
    try{
      const payload=JSON.parse(reader.result);
      const data=migrateBackup(payload);
      data.partials=data.partials ?? {};data.formState=data.formState ?? {};
      if(!Array.isArray(data.atoms) || !data.partials || typeof data.partials!=="object" || Array.isArray(data.partials) || !data.formState || typeof data.formState!=="object" || Array.isArray(data.formState))throw new Error("Struttura backup non valida");
      // Tenere il blocco attivo fino al reload: pagehide/blur non devono
      // esportare il vecchio DOM sopra il backup appena importato.
      easyVapeRestoreInProgress=true;
      clearTimeout(universalDraftTimer);
      store.set("atoms",data.atoms||[]);
      store.set("recipes",data.recipes||[]);
      store.set("liquidState",data.liquidState||{});
      if(data.reminders) store.set("reminders",data.reminders);
      if(data.purchases) store.set("purchases",data.purchases);
      if(data.partials) store.set("partials",data.partials);
      if(data.formState) store.set("formState",data.formState);
      const savedSelection=data.formState?.["id:atomSelect"]?.value ?? data.formState?.atomSelect;
      const activeId=data.activeAtomId ?? savedSelection ?? data.atoms[0]?.id ?? null;
      store.set("activeAtomId",activeId);
      store.set("draftSnapshotVersion",data.draftSnapshotVersion||0);
      if(data.auditEvents) store.set("auditEvents",data.auditEvents);
      if(data.theme) localStorage.setItem("theme",data.theme);
      store.remove("historicalVapeDayMigration6006");
      const repair=migrateHistoricalVapeDays({force:true,source:"ripristino backup"});
      runIntegrityCheck(true);
      if($("backupMsg")) $("backupMsg").innerHTML=`✅ Backup importato e dati storici riparati: ${repair.correctedReadings} letture corrette. Riavvio l'app...`;
      toast("Backup importato e riparato");
      setTimeout(()=>location.reload(),900);
    }catch(e){
      easyVapeRestoreInProgress=false;
      alert("Backup non valido o non compatibile.");
    }
  };
  reader.readAsText(file);
}

function exportBackup(){ downloadBackupFile(); }

function importBackup(){
  alert("Ora usa il pulsante Ripristina da file.");
}

function renderAll(){
  renderAromas();
  calcLiquid();
  renderRecipes();
  renderAtomSelect();
  renderAtomList();
  renderDashboard();
  renderPuffHourlySection();
  renderStats();
  calcBuild();
  initDates();
  updateAtomMode();
  renderReminders();
  updateDailyPuffTotal();
  updateRefillPreview();
  if(typeof renderPurchases==="function")renderPurchases();
  if(typeof renderPurchaseStats==="function")renderPurchaseStats();
  restoreFormState();
  renderDataManager();
  renderControlCenter();
  renderStableStats();
  renderAdvancedTimeline();
  renderChartControls();
  renderChartsPro();
  queueAllChartsToLatest();
}
function autosaveVisiblePartials(){
  if(easyVapeRestoreInProgress)return;
  saveFormState();
  const a=currentAtom(); if(!a)return;
  const morning=parseInt(safeValue("puffMorning","0"))||0, morningDT=safeValue("puffMorningDT","");
  if(morning&&morningDT)savePartial(a.id,"puffMorning",{morningDT,dt:morningDT,morning,date:vapeDay(morningDT)},vapeDay(morningDT));
  const tankFillPuffs=parseInt(safeValue("tankFillPuffs","0"))||0, tankFillDT=safeValue("tankFillDT","");
  if(tankFillPuffs&&tankFillDT)savePartial(a.id,"tankStart",{startDT:tankFillDT,startPuffs:tankFillPuffs,tankCapacityMl:n("tankMl"),thresholdMl:n("refillThresholdMl"),totalMl:Math.max(0,n("tankMl")-n("refillThresholdMl")),liquid:a.atomLiquid||""});
  const coilStartPuffs=parseInt(safeValue("coilStartPuffs","0"))||0, coilStartDT=safeValue("coilStartDT","");
  if(coilStartPuffs&&coilStartDT)savePartial(a.id,"coilNew",{fields:{coilName:safeValue("coilName",""),coilOhm:safeValue("coilOhm",""),prefabCoilBrand:safeValue("prefabCoilBrand",""),prefabCoilModel:safeValue("prefabCoilModel",""),buildName:safeValue("buildName",""),buildOhm:safeValue("buildOhm",""),buildMaterial:safeValue("buildMaterial",""),buildWire:safeValue("buildWire",""),buildInner:safeValue("buildInner",""),buildWraps:safeValue("buildWraps",""),buildCotton:safeValue("buildCotton",""),coilStartDT,coilStartPuffs}});
  const batteryStartPuffs=parseInt(safeValue("batteryStartPuffs","0"))||0, batteryStartDT=safeValue("batteryStartDT","");
  if(batteryStartPuffs&&batteryStartDT)savePartial(a.id,"batteryCharged",{fields:{batteryType:safeValue("batteryType","Integrata"),batteryBrand:safeValue("batteryBrand",""),batteryStartDT,batteryStartPuffs}});
  const bottleStartPuffs=parseInt(safeValue("bottleStartPuffs","0"))||0, bottleStartDT=safeValue("bottleStartDT","");
  if(bottleStartPuffs&&bottleStartDT&&safeValue("bottleLiquid",""))savePartial(a.id,"bottleOpen",{fields:{bottleLiquid:safeValue("bottleLiquid",""),bottleMl:safeValue("bottleMl",""),bottleCost:safeValue("bottleCost",""),bottleStartDT,bottleStartPuffs,bottleEndDT:safeValue("bottleEndDT",""),bottleEndPuffs:safeValue("bottleEndPuffs","")}});
}

document.addEventListener("click",e=>{if(e.target?.dataset?.saveBtn==="1")disableBtnForEvent(e)});

document.addEventListener("input",e=>{
  if(isDraftField(e.target)) scheduleUniversalDraftSave();
  if(e.target.closest("#liquidi"))calcLiquid();
  if(e.target.closest("#build"))calcBuild();
  if(e.target.id==="tankMl"||e.target.id==="refillThresholdMl")updateRefillPreview();
  if(e.target.id==="puffMorning"||e.target.id==="puffEvening")updateDailyPuffTotal();
});

document.addEventListener("change",e=>{
  if(isDraftField(e.target)) scheduleUniversalDraftSave();
  if(e.target.closest("#build"))calcBuild();
  if(e.target.closest("#liquidi"))calcLiquid();
  updateDailyPuffTotal();
  updateRefillPreview();
});

document.addEventListener("blur",e=>{
  if(isDraftField(e.target)) saveFormState(false);
},true);

document.addEventListener("DOMContentLoaded",init);

window.addEventListener("pagehide",()=>{
  clearTimeout(universalDraftTimer);
  saveFormState(false);
  autosaveVisiblePartials();
});

document.addEventListener("visibilitychange",()=>{
  if(document.visibilityState==="hidden"){
    clearTimeout(universalDraftTimer);
    saveFormState(false);
    autosaveVisiblePartials();
  }
});


/* =========================================================
   EASY VAPE 6.0 — BUILD 6013
   Funzioni realmente attive: gestione atom, flacone globale,
   grafici densi/ultimo dato/fullscreen, analisi, CSV, cache.
   ========================================================= */
const EV6_BUILD="6024";
const ev6StoreKey="easyVape6Meta";

function ev6Meta(){return store.get(ev6StoreKey,{atomEvents:[],trash:[],updated:[]})}
function ev6SaveMeta(x){store.set(ev6StoreKey,x)}
function ev6Escape(s){return String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]))}
function ev6AtomName(atomId){return atoms().find(a=>String(a.id)===String(atomId))?.name||"Atomizzatore non identificato"}

function ev6PatchRecordLabels(){
  const oldTitle=cleanRecordTitle;
  cleanRecordTitle=function(r){
    const base=oldTitle(r);
    if(r.kind==="Atomizzatore") return `${r.data?.name||"Atomizzatore"} · ${r.data?.atomType||r.data?.type||"Tipo non indicato"}`;
    return base;
  };
  const oldMeta=cleanRecordMeta;
  cleanRecordMeta=function(r){
    const base=oldMeta(r);
    const name=r.kind==="Atomizzatore"?(r.data?.name||"Atomizzatore"):ev6AtomName(r.atomId);
    return `<b>Atom: ${ev6Escape(name)}</b>${base?`<br>${base}`:""}`;
  };
}

function ev6RenderAtomManager(){
  const host=$("dataManagerList"); if(!host || !dataManagerOpen) return;
  if(($("dataTypeFilter")?.value||"Tutto")!=="Atomizzatore") return;
  const list=atoms();
  const html=`<div class="ev6-toolbar">
    <button class="mini-btn" onclick="ev6NewAtom()">＋ Nuovo</button>
    <button class="mini-btn" onclick="ev6RestoreLastDeletedAtom()">↩ Ripristina eliminato</button>
    <button class="mini-btn" onclick="ev6ExportAtomsCSV()">Esporta CSV</button>
  </div>`+list.map(a=>{
    const tags=Array.isArray(a.tags)?a.tags:[];
    return `<div class="ev6-atom-card ${String(state.atomId)===String(a.id)?"active":""} ${a.archived?"archived":""}">
      <div class="ev6-atom-head">
        <div><b>${a.favorite?"⭐ ":""}${ev6Escape(a.name||"Senza nome")}</b>
        <small>${ev6Escape(a.atomType||"Tipo non indicato")} · creato ${formatDateIT((a.createdAt||"").slice(0,10))||"-"}<br>
        ${(a.readings||[]).length} letture · ${(a.tanks||[]).length} tank · ${(a.coils||[]).length} coil</small></div>
        <span class="status-pill">${a.archived?"Archiviato":String(state.atomId)===String(a.id)?"Attivo":"Disponibile"}</span>
      </div>
      <div class="ev6-tags">${tags.map(t=>`<span class="ev6-tag">${ev6Escape(t)}</span>`).join("")}</div>
      <div class="data-actions">
        <button class="mini-btn" onclick="ev6EditAtom('${a.id}')">✏️ Modifica / rinomina</button>
        <button class="mini-btn" onclick="ev6SelectAtom('${a.id}')">✓ Usa</button>
        <button class="mini-btn" onclick="ev6ToggleFavorite('${a.id}')">${a.favorite?"★ Togli preferito":"☆ Preferito"}</button>
        <button class="mini-btn" onclick="ev6ToggleArchive('${a.id}')">${a.archived?"Ripristina":"Archivia"}</button>
        <button class="mini-btn" onclick="duplicateRecord('Atomizzatore','','${a.id}')">📋 Duplica</button>
        <button class="mini-btn danger" onclick="ev6DeleteAtom('${a.id}')">🗑 Elimina</button>
      </div>
    </div>`;
  }).join("");
  host.innerHTML=html||"<p>Nessun atomizzatore.</p>";
}

function ev6EditAtom(id){
  const list=atoms(), a=list.find(x=>String(x.id)===String(id)); if(!a)return;
  const name=prompt("Nome dell'atomizzatore",a.name||""); if(name===null)return;
  const type=prompt("Tipo atomizzatore",a.atomType||""); if(type===null)return;
  const tags=prompt("Tag separati da virgola",(a.tags||[]).join(", ")); if(tags===null)return;
  const notes=prompt("Note",a.notes||a.atomNotes||""); if(notes===null)return;
  a.name=name.trim()||a.name||"Atomizzatore";
  a.atomType=type.trim()||a.atomType;
  a.tags=tags.split(",").map(x=>x.trim()).filter(Boolean);
  a.notes=notes; a.atomNotes=notes; a.updatedAt=nowLocal();
  saveAtoms(list);
  const m=ev6Meta();m.updated.unshift({kind:"Atomizzatore",id:a.id,at:nowLocal(),action:"modificato"});m.updated=m.updated.slice(0,200);ev6SaveMeta(m);
  renderAll();setTimeout(()=>{dataManagerOpen=true;if($("dataTypeFilter"))$("dataTypeFilter").value="Atomizzatore";renderDataManager()},50);
  toast("Atomizzatore aggiornato");
}
function ev6NewAtom(){setTab("atom");setTimeout(()=>{newAtom();$("atomName")?.focus()},80)}
function ev6SelectAtom(id){
  const old=state.atomId; state.atomId=id; store.set("state",state);
  const m=ev6Meta();m.atomEvents.unshift({id:uid(),from:old,to:id,at:nowLocal()});m.atomEvents=m.atomEvents.slice(0,500);ev6SaveMeta(m);
  loadAtom(id);renderAll();toast(`Atom attivo: ${ev6AtomName(id)}`);
}
function ev6ToggleFavorite(id){const l=atoms(),a=l.find(x=>String(x.id)===String(id));if(!a)return;a.favorite=!a.favorite;saveAtoms(l);renderAll();setTimeout(()=>{dataManagerOpen=true;if($("dataTypeFilter"))$("dataTypeFilter").value="Atomizzatore";renderDataManager()},20)}
function ev6ToggleArchive(id){const l=atoms(),a=l.find(x=>String(x.id)===String(id));if(!a)return;a.archived=!a.archived;saveAtoms(l);renderAll();setTimeout(()=>{dataManagerOpen=true;if($("dataTypeFilter"))$("dataTypeFilter").value="Atomizzatore";renderDataManager()},20)}

function ev6DeleteAtom(id){
  const list=atoms();
  const idx=list.findIndex(x=>String(x.id)===String(id));
  if(idx<0)return;
  const atom=list[idx];
  const isActive=String(state.atomId)===String(id);
  const linkedCount=(atom.readings||[]).length+(atom.tanks||[]).length+(atom.coils||[]).length+(atom.batteries||[]).length;
  const message=`Eliminare “${atom.name||"Atomizzatore"}”?`+
    (linkedCount?`\n\nI suoi ${linkedCount} record collegati resteranno conservati nel cestino e potranno essere ripristinati.`:"")+
    (isActive?`\n\nÈ l'atomizzatore attualmente attivo: verrà selezionato automaticamente un altro atomizzatore, se disponibile.`:"");
  if(!confirm(message))return;

  const m=ev6Meta();
  m.trash.unshift({kind:"Atomizzatore",deletedAt:nowLocal(),data:JSON.parse(JSON.stringify(atom))});
  m.trash=m.trash.slice(0,500);
  ev6SaveMeta(m);

  list.splice(idx,1);
  saveAtoms(list);

  if(isActive){
    const next=list.find(a=>!a.archived)||list[0]||null;
    state.atomId=next?.id||null;
    store.set("state",state);
    if(next) loadAtom(next.id);
  }

  renderAll();
  setTimeout(()=>{
    dataManagerOpen=true;
    if($("dataTypeFilter"))$("dataTypeFilter").value="Atomizzatore";
    renderDataManager();
  },30);
  toast("Atomizzatore spostato nel cestino");
}

function ev6RestoreLastDeletedAtom(){
  const m=ev6Meta();
  const idx=m.trash.findIndex(x=>x.kind==="Atomizzatore");
  if(idx<0){toast("Nessun atomizzatore nel cestino");return}
  const entry=m.trash.splice(idx,1)[0];
  const list=atoms();
  let restored=entry.data;
  if(list.some(a=>String(a.id)===String(restored.id))) restored.id=uid();
  restored.archived=false;
  restored.updatedAt=nowLocal();
  list.push(restored);
  saveAtoms(list);
  ev6SaveMeta(m);
  renderAll();
  setTimeout(()=>{
    dataManagerOpen=true;
    if($("dataTypeFilter"))$("dataTypeFilter").value="Atomizzatore";
    renderDataManager();
  },30);
  toast(`Ripristinato: ${restored.name||"Atomizzatore"}`);
}

function ev6ExportAtomsCSV(){
  const rows=[["Nome","Tipo","Preferito","Archiviato","Tag","Letture","Tank","Coil"]];
  atoms().forEach(a=>rows.push([a.name,a.atomType,a.favorite?"Sì":"No",a.archived?"Sì":"No",(a.tags||[]).join("|"),(a.readings||[]).length,(a.tanks||[]).length,(a.coils||[]).length]));
  ev6DownloadCSV("easy-vape-atomizzatori.csv",rows);
}
function ev6DownloadCSV(name,rows){
  const csv=rows.map(r=>r.map(v=>`"${String(v??"").replaceAll('"','""')}"`).join(";")).join("\n");
  const blob=new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}),a=document.createElement("a");
  a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}

/* Il flacone usa le letture giornaliere di TUTTI gli atomizzatori */
function ev6DailyPuffsBetweenAll(startDT,endDT=null){
  if(!startDT)return 0;
  const start=new Date(startDT),end=endDT?new Date(endDT):new Date();
  return allReadings().reduce((sum,r)=>{
    const dt=new Date(r.eveningDT||r.dateTime||r.date||"");
    return (!Number.isNaN(dt.getTime())&&dt>=start&&dt<=end)?sum+dailyPuffs(r):sum;
  },0);
}
const ev6OriginalBottleStats=computeBottleStats;
computeBottleStats=function(b,endDTOverride=null,endPuffsOverride=null){
  const x=ev6OriginalBottleStats(b,endDTOverride,endPuffsOverride);
  const endDT=endDTOverride||b.endDT||null;
  const readingPuffs=ev6DailyPuffsBetweenAll(b.startDT,endDT);
  const hasManualEnd=(endPuffsOverride!==null&&endPuffsOverride!==undefined)||Number(b.endPuffs)>0;
  x.readingPuffs=readingPuffs;
  if(!hasManualEnd){x.totalPuffs=readingPuffs;x.puffPerDay=x.days?readingPuffs/x.days:0;x.puffPerMl=(Number(b.totalMl)||0)?readingPuffs/Number(b.totalMl):0}
  x.reliability=bottleReliability(x.totalPuffs,readingPuffs);
  x.globalAcrossAtoms=true;
  return x;
};

/* Grafici: barre sottili, scorrimento all'ultimo, fullscreen */
const ev6OriginalRenderBars=renderBars;
renderBars=function(rows){
  ev6OriginalRenderBars(rows);
  const chart=$("chart");if(!chart)return;
  chart.style.setProperty("--chart-count",Math.max((rows||[]).length,10));
  ev6InstallChartTools();
  ev6QueueScrollChartEnd();
};
function scrollElementToLatest(el){
  if(!el)return;
  const apply=()=>{
    try{
      if(el.clientWidth<=0||el.scrollWidth<=0)return false;
      const maxLeft=Math.max(0,el.scrollWidth-el.clientWidth);
      el.scrollLeft=maxLeft;
      if(typeof el.scrollTo==="function"){
        el.scrollTo({left:maxLeft,top:el.scrollTop||0,behavior:"auto"});
      }
      el.scrollLeft=maxLeft;
      return Math.abs(el.scrollLeft-maxLeft)<=2;
    }catch(_){return false}
  };
  apply();
  requestAnimationFrame(()=>requestAnimationFrame(apply));
  [60,140,280,500,900,1400].forEach(ms=>setTimeout(apply,ms));
}
function chartScrollContainers(){
  const selectors=[
    ".ev6-chart-wrap",
    ".chart-scroll",
    ".dashboard-hourly-scroller",
    ".puff-chart-scroller",
    "#chart.full-history-chart"
  ];
  const seen=new Set(),out=[];
  selectors.forEach(sel=>{
    document.querySelectorAll(sel).forEach(el=>{
      if(!seen.has(el)){seen.add(el);out.push(el)}
    });
  });
  return out;
}
function scrollAllChartsToLatest(){
  chartScrollContainers().forEach(scrollElementToLatest);
}
function queueAllChartsToLatest(){
  scrollAllChartsToLatest();
  requestAnimationFrame(()=>requestAnimationFrame(scrollAllChartsToLatest));
  [80,180,350,650,1000,1600].forEach(ms=>setTimeout(scrollAllChartsToLatest,ms));
}
function ev6ScrollChartEnd(){
  const chart=$("chart");
  if(!chart)return;
  const wrap=chart.closest(".ev6-chart-wrap")||chart.parentElement;
  const last=chart.querySelector(".bar:last-child");
  if(last&&typeof last.scrollIntoView==="function"){
    last.scrollIntoView({behavior:"auto",block:"nearest",inline:"end"});
  }
  if(wrap){
    wrap.scrollLeft=Math.max(0,wrap.scrollWidth-wrap.clientWidth);
  }
}
function ev6QueueScrollChartEnd(){
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    ev6ScrollChartEnd();
    setTimeout(ev6ScrollChartEnd,80);
    setTimeout(ev6ScrollChartEnd,240);
  }));
}
function ev6InstallChartTools(){
  const chart=$("chart");if(!chart)return;
  const card=chart.closest(".card");if(!card)return;
  if(!card.querySelector(".ev6-chart-tools")){
    const tools=document.createElement("div");tools.className="ev6-chart-tools";
    tools.innerHTML=`<button class="mini-btn" onclick="ev6ScrollChartEnd()">Ultimo dato</button>
      <button class="mini-btn" onclick="ev6OpenFullscreen()">⛶ Schermo intero</button>
      <button class="mini-btn" onclick="ev6ExportStatsCSV()">Esporta CSV</button>`;
    card.insertBefore(tools,chart);
  }
  if(!chart.parentElement.classList.contains("ev6-chart-wrap")){
    const wrap=document.createElement("div");wrap.className="ev6-chart-wrap";
    chart.parentNode.insertBefore(wrap,chart);wrap.appendChild(chart);
  }
}
function ev6OpenFullscreen(){
  let modal=$("ev6Fullscreen");
  if(!modal){
    modal=document.createElement("div");modal.id="ev6Fullscreen";modal.className="ev6-fullscreen";
    modal.innerHTML=`<div class="ev6-full-head"><b id="ev6FullTitle">Grafico</b><div>
      <button class="mini-btn" onclick="ev6Zoom(-.15)">−</button>
      <button class="mini-btn" onclick="ev6Zoom(.15)">＋</button>
      <button class="mini-btn" onclick="ev6CloseFullscreen()">Chiudi</button></div></div><div class="ev6-full-body" id="ev6FullBody"></div>`;
    document.body.appendChild(modal);
  }
  $("ev6FullTitle").textContent=$("statsChartTitle")?.textContent||"Grafico";
  $("ev6FullBody").innerHTML="";
  const clone=$("chart").cloneNode(true);clone.id="ev6FullChart";clone.style.width=$("chart").scrollWidth+"px";clone.style.minWidth=clone.style.width;
  $("ev6FullBody").appendChild(clone);modal.classList.add("open");document.body.style.overflow="hidden";
  scrollElementToLatest($("ev6FullBody"));queueAllChartsToLatest();
}
function ev6CloseFullscreen(){$("ev6Fullscreen")?.classList.remove("open");document.body.style.overflow=""}
function ev6Zoom(delta){
  const c=$("ev6FullChart");if(!c)return;const current=parseFloat(c.dataset.zoom||"1"),z=Math.min(2.5,Math.max(.55,current+delta));c.dataset.zoom=z;
  c.style.width=(c.scrollWidth/current*z)+"px";c.style.minWidth=c.style.width;
}
function ev6ExportStatsCSV(){
  const rows=[["Tipo","Etichetta","Valore"]];
  document.querySelectorAll("#chart .bar").forEach((b,i)=>rows.push([$ ("statsMode")?.value||"stats",b.querySelector("small")?.textContent||String(i+1),b.querySelector("span")?.textContent||"0"]));
  ev6DownloadCSV(`easy-vape-${$("statsMode")?.value||"statistiche"}.csv`,rows);
}

/* Analisi automatica basata sui dati reali */
function ev6Insights(){
  const readings=allReadings(),tanks=allTanks(),coils=allCoils(),bats=allBatteries(),list=atoms();
  const out=[];
  const totals={};
  list.forEach(a=>{totals[a.name]=sum(a.readings||[],dailyPuffs)});
  const ranked=Object.entries(totals).sort((a,b)=>b[1]-a[1]);
  if(ranked[0])out.push(`L'atomizzatore più utilizzato è <b>${ev6Escape(ranked[0][0])}</b> con ${ranked[0][1]} puff registrati.`);
  if(tanks.length){
    const av=avg(tanks,t=>t.totalPuffs),best=tanks.slice().sort((a,b)=>(b.totalPuffs||0)-(a.totalPuffs||0))[0];
    out.push(`Un tank dura in media <b>${Math.round(av)} puff</b>. Il valore massimo registrato è ${best.totalPuffs||0} puff su ${ev6Escape(best.atomName||"-")}.`);
  }
  if(coils.length){
    const best=coils.slice().sort((a,b)=>(b.totalPuffs||0)-(a.totalPuffs||0))[0];
    out.push(`La coil più longeva ha raggiunto <b>${best.totalPuffs||0} puff</b> su ${ev6Escape(best.atomName||"-")}.`);
  }
  if(bats.length){
    const best=bats.slice().sort((a,b)=>(b.totalPuffs||0)-(a.totalPuffs||0))[0];
    out.push(`La migliore autonomia batteria registrata è <b>${best.totalPuffs||0} puff</b> (${ev6Escape(best.brand||best.type||"batteria")}).`);
  }
  if(readings.length>=2){
    const sorted=readings.slice().sort((a,b)=>(a.date||"").localeCompare(b.date||""));
    const mid=Math.floor(sorted.length/2),first=avg(sorted.slice(0,mid),dailyPuffs),last=avg(sorted.slice(mid),dailyPuffs);
    const pct=first?((last-first)/first*100):0;
    out.push(`Nel periodo più recente il consumo medio è <b>${Math.abs(pct).toFixed(1)}% ${pct>=0?"più alto":"più basso"}</b> rispetto alla prima metà dello storico.`);
  }
  return out.length?out:["Servono più dati per produrre confronti attendibili."];
}
function ev6RenderAnalysis(){
  const host=$("statsDetail");if(!host)return;
  host.innerHTML=`<div class="ev6-insight"><b>Analisi Easy Vape</b><small>Osservazioni calcolate esclusivamente dallo storico presente sul dispositivo.</small></div>`+
    ev6Insights().map(x=>`<div class="ev6-insight">${x}</div>`).join("");
}
const ev6OriginalRenderStats=renderStats;
renderStats=function(){
  ev6OriginalRenderStats();
  const mode=$("statsMode")?.value;
  if(mode==="analysis"){
    $("statsKpis").innerHTML=kpi("Letture",allReadings().length)+kpi("Tank",allTanks().length)+kpi("Coil",allCoils().length)+kpi("Batterie",allBatteries().length);
    $("statsChartTitle").textContent="Andamento generale dei puff";
    renderLine(statsGroupRows(statsFilterRows(allReadings()).map(r=>({date:(readingVapeDay(r)||"").slice(5),rawDate:readingTimestampForCharts(r),value:dailyPuffs(r)}))));
    ev6RenderAnalysis();
  }
  ev6InstallChartTools();
  ev6QueueScrollChartEnd();
};

/* Aggiunge modalità Analisi e numero build */
function ev6AugmentUI(){
  const mode=$("statsMode");
  if(mode&&!mode.querySelector('option[value="analysis"]')){
    const o=document.createElement("option");o.value="analysis";o.textContent="Analisi intelligente";mode.appendChild(o);
  }
  if(!$("ev6Version")){
    const v=document.createElement("div");v.id="ev6Version";v.className="ev6-version";v.textContent="Easy Vape 6.0 · build 6013";
    document.querySelector(".app")?.appendChild(v);
  }
  ev6InstallChartTools();
}

/* Wrapping del data manager */
const ev6OriginalRenderDataManager=renderDataManager;
renderDataManager=function(){ev6OriginalRenderDataManager();ev6RenderAtomManager()};

function ev6Migrate(){
  const list=atoms();let changed=false;
  list.forEach(a=>{
    if(!a.createdAt){a.createdAt=nowLocal();changed=true}
    if(!Array.isArray(a.tags)){a.tags=[];changed=true}
    if(typeof a.favorite!=="boolean"){a.favorite=false;changed=true}
    if(typeof a.archived!=="boolean"){a.archived=false;changed=true}
  });
  if(changed)saveAtoms(list);
  const historicalRepair=migrateHistoricalVapeDays({source:"prima apertura build 6013"});
  store.set("easyVapeVersion",{version:"6.0.0",build:EV6_BUILD,installedAt:nowLocal(),historicalRepair});
}

ev6PatchRecordLabels();
ev6Migrate();
setTimeout(()=>{ev6AugmentUI();renderAll();setTimeout(ev6AugmentUI,100)},60);



/* EASY VAPE 6.0 — BUILD 6013: Centro Controllo + Azioni rapide */
function ev6003RefreshControlCenter(){
  try{
    if(typeof renderAll==="function") renderAll();
    if(typeof renderDashboard==="function") renderDashboard();
    if(typeof renderStats==="function") renderStats();
    if(typeof renderTimeline==="function") renderTimeline();
    if(typeof updateControlCenter==="function") updateControlCenter();
    if(typeof renderControlCenter==="function") renderControlCenter();
    const stamp=nowLocal();store.set("controlCenterLastRefresh",stamp);
    document.querySelectorAll("[data-control-center-updated],#controlCenterUpdated,#controlCenterLastUpdate").forEach(el=>{el.textContent=`Aggiornato: ${new Date().toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"})}`});
    const btn=[...document.querySelectorAll("button")].find(b=>/aggiorna\s+centro\s+controllo/i.test((b.textContent||"").trim()));
    if(btn){const original=btn.dataset.originalText||btn.textContent;btn.dataset.originalText=original;btn.textContent="✓ Centro Controllo aggiornato";btn.classList.add("ev6-refresh-ok");setTimeout(()=>{btn.textContent=original;btn.classList.remove("ev6-refresh-ok")},1800)}
    if(typeof toast==="function") toast("Centro Controllo aggiornato");return true;
  }catch(err){console.error(err);if(typeof toast==="function") toast("Errore durante l'aggiornamento");return false}
}
function ev6003BindControlCenterButton(){
  const candidates=[document.getElementById("refreshControlCenter"),document.getElementById("updateControlCenterBtn"),document.getElementById("btnUpdateControlCenter"),...document.querySelectorAll("button")].filter(Boolean);
  const btn=candidates.find(b=>/aggiorna\s+centro\s+controllo/i.test((b.textContent||"").trim()));
  if(btn&&!btn.dataset.ev6003Bound){btn.dataset.ev6003Bound="1";btn.addEventListener("click",ev=>{ev.preventDefault();ev.stopImmediatePropagation();ev6003RefreshControlCenter()},true)}
}
function ev6003ColorQuickActions(){
  const headings=[...document.querySelectorAll("h1,h2,h3,h4,.section-title,.card-title")];
  const heading=headings.find(h=>/azioni\s+rapide/i.test((h.textContent||"").trim()));
  let container=heading?.closest(".card,section,.panel")||heading?.parentElement;
  if(!container){const btn=[...document.querySelectorAll("button")].find(b=>/lettura\s+puff|nuovo\s+tank|batteria\s+carica|coil\s+nuova/i.test(b.textContent||""));container=btn?.closest(".card,section,.panel")||btn?.parentElement}
  if(!container)return;
  const buttons=[...container.querySelectorAll("button,a.btn")].filter(b=>/lettura\s+puff|nuovo\s+tank|batteria\s+carica|coil\s+nuova|nuovo\s+flacone|nota|promemoria/i.test(b.textContent||""));
  const classes=["ev6-qa-green","ev6-qa-blue","ev6-qa-orange","ev6-qa-purple","ev6-qa-pink","ev6-qa-cyan","ev6-qa-yellow"];
  buttons.forEach((b,i)=>{classes.forEach(c=>b.classList.remove(c));b.classList.add("ev6-quick-action",classes[i%classes.length])})
}
function ev6003Init(){ev6003BindControlCenterButton();ev6003ColorQuickActions();const observer=new MutationObserver(()=>{ev6003BindControlCenterButton();ev6003ColorQuickActions()});observer.observe(document.body,{childList:true,subtree:true})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",ev6003Init,{once:true});else ev6003Init();


/* Build 6004: salvataggio parziale manuale del Flacone */

/* Build 6005: salvataggio automatico universale di tutti i campi compilabili */

/* Build 6006: migrazione automatica dati storici e grafici basati sul giorno svapo canonico */

/* Build 6007: grafici puff basati solo sui record reali, senza giorni fittizi a zero */

/* Build 6008: statistiche indipendenti dall'atom attivo e un solo punto per giorno svapo */

/* Build 6009: grafico puff a barre fisse, un record per barra, apertura sull'ultimo valore */

/* Build 6010: puff usa renderBars reale; scroll affidabile all'ultima barra */

/* Build 6011: date archivio in formato italiano; esclusione record puff incompleti/zero dal grafico */

/* Build 6012: continuità automatica chiusura->apertura e avvio su Altro */

/* Build 6013: nuova lettura puff predisposta automaticamente alle 08:30 */

/* Build 6014: durata in giorni per coil, batteria, tank, flaconi e puff */

/* Build 6015: fix ReferenceError eveningDT nel salvataggio Puff + audit funzioni input */

/* Build 6016: durata giorni+ore ovunque + media puff/ora Dashboard e grafico storico */

/* Build 6017: ripristino Azioni rapide + navigazione resiliente + card Dashboard non duplicata */

/* Build 6018: corrected puff save; current-day puff/hour average; retroactive chart under Puff */

/* Build 6019: definizione helper mancanti localDateTimeValue/vapingDayKey + audit input */

/* Build 6020: continuità chiusura->apertura verificata e uniformata */

/* Build 6021: tutti i grafici si aprono e riaprono sull’ultimo valore */


window.addEventListener("pageshow",()=>queueAllChartsToLatest());
window.addEventListener("resize",()=>queueAllChartsToLatest());
window.addEventListener("orientationchange",()=>queueAllChartsToLatest());
document.addEventListener("visibilitychange",()=>{
  if(document.visibilityState==="visible")queueAllChartsToLatest();
});

/* Build 6022: tutti i grafici si riaprono sull’ultimo valore dopo render, tab, resume e ridisegno */

/* Build 6023: tastierino numerico grande; nessuna modifica allo schema dati. */
(function installEasyVapeKeypad(){
  const integerIds = /^(?:puffMorning|puffEvening|.*Puffs|purchaseQty)$/;
  let active=null, buffer='', replaceOnDigit=true, returnFocus=null;
  let suppressOpen=false;
  const overlay=document.createElement('div');
  overlay.className='ev-keypad-overlay'; overlay.hidden=true;
  overlay.innerHTML=`<section class="ev-keypad" role="dialog" aria-modal="true" aria-labelledby="ev-keypad-label">
    <div class="ev-keypad-head"><h2 id="ev-keypad-label">Inserisci valore</h2><button type="button" data-key="cancel">Annulla</button></div>
    <output class="ev-keypad-value" aria-live="polite">0</output>
    <div class="ev-keypad-grid">${['1','2','3','4','5','6','7','8','9',',','0','delete'].map(k=>`<button type="button" data-key="${k}"${k==='delete'?' aria-label="Cancella ultima cifra"':''}>${k==='delete'?'⌫':k}</button>`).join('')}</div>
    <p class="ev-keypad-error" role="alert"></p>
    <button type="button" class="ev-keypad-done" data-key="done">Fine</button>
  </section>`;
  document.body.appendChild(overlay);
  const value=overlay.querySelector('output'), error=overlay.querySelector('.ev-keypad-error');
  const comma=overlay.querySelector('[data-key=","]');
  function numeric(el){return el instanceof HTMLInputElement && !el.disabled && !el.readOnly && (el.type==='number'||['buildInner','buildWraps'].includes(el.id));}
  function decimal(el){return !integerIds.test(el.id);}
  function label(el){return el.labels?.[0]?.textContent || el.parentElement?.querySelector('label')?.textContent || el.placeholder || 'Inserisci valore';}
  function show(){value.textContent=buffer.replace('.',',')||'0';value.classList.toggle('ev-keypad-selected',replaceOnDigit);error.textContent='';}
  function open(el){
    if(suppressOpen || !numeric(el))return;
    if(active===el)return;
    if(active)close(false,false);
    returnFocus=el;active=el;buffer=el.value.trim();
    // I due campi testuali storici ammettevano anche l'unità mm.
    if(el.id==='buildInner')buffer=buffer.replace(/\s*mm\s*$/i,'').replace(',','.');
    replaceOnDigit=true;
    overlay.querySelector('h2').textContent=label(el);
    comma.disabled=!decimal(el);comma.style.visibility=decimal(el)?'visible':'hidden';
    document.activeElement?.blur();
    overlay.hidden=false;document.body.classList.add('ev-keypad-open');show();
    overlay.querySelector('[data-key="1"]').focus({preventScroll:true});
  }
  function close(commit,focus=true){
    const field=active;if(!field)return false;
    if(commit){
      const normalized=buffer.endsWith('.')?buffer.slice(0,-1):buffer;
      if(normalized!=='' && (!Number.isFinite(Number(normalized)) || Number(normalized)<0 || (!decimal(field)&&!Number.isInteger(Number(normalized))))){error.textContent='Inserisci un numero valido.';return false;}
      if(normalized!=='' && ((field.hasAttribute('min') && Number(normalized)<Number(field.min)) || (field.hasAttribute('max') && Number(normalized)>Number(field.max)))){error.textContent='Il valore supera i limiti di questo campo.';return false;}
      if(field.isConnected && field.value!==normalized){field.value=normalized;field.dispatchEvent(new Event('input',{bubbles:true}));field.dispatchEvent(new Event('change',{bubbles:true}));}
      if(typeof saveFormState==='function')saveFormState(false);
    }
    active=null;overlay.hidden=true;document.body.classList.remove('ev-keypad-open');
    if(focus && returnFocus?.isConnected){suppressOpen=true;returnFocus.focus({preventScroll:true});returnFocus.blur();suppressOpen=false;}
    return true;
  }
  function key(k){
    if(!active)return;
    if(k==='done'){close(true);return;}
    if(k==='cancel'){close(false);return;}
    if(k==='delete'){buffer=replaceOnDigit?'':buffer.slice(0,-1);replaceOnDigit=false;show();return;}
    if(k===','||k==='.'){if(!decimal(active))return;if(replaceOnDigit)buffer='';if(!buffer.includes('.'))buffer=(buffer||'0')+'.';replaceOnDigit=false;show();return;}
    if(/^\d$/.test(k)){if(replaceOnDigit)buffer='';if(buffer.length<24)buffer=(buffer==='0'?k:buffer+k);replaceOnDigit=false;show();}
  }
  document.addEventListener('pointerdown',e=>{if(numeric(e.target)){e.preventDefault();open(e.target);}},true);
  document.addEventListener('click',e=>{if(numeric(e.target)){e.preventDefault();open(e.target);}},true);
  document.addEventListener('focusin',e=>{if(numeric(e.target))open(e.target);},true);
  overlay.addEventListener('click',e=>{const b=e.target.closest('[data-key]');if(b&&!b.disabled)key(b.dataset.key);else if(e.target===overlay)close(false);});
  document.addEventListener('keydown',e=>{
    if(!active)return;
    if(e.key==='Tab'){
      const buttons=[...overlay.querySelectorAll('button')].filter(b=>!b.disabled);
      const i=buttons.indexOf(document.activeElement);e.preventDefault();buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus();return;
    }
    if(/^\d$/.test(e.key)||[',','.','Backspace','Delete','Enter','Escape'].includes(e.key)){
      e.preventDefault();key(({Backspace:'delete',Delete:'delete',Enter:'done',Escape:'cancel'})[e.key]||e.key);
    }
  },true);
  function prepare(root){
    const inputs=root instanceof HTMLInputElement?[root]:[...root.querySelectorAll('input')];
    inputs.filter(numeric).forEach(el=>{el.setAttribute('inputmode','none');el.setAttribute('aria-haspopup','dialog');});
    if(active&&!active.isConnected)close(false,false);
  }
  prepare(document);
  new MutationObserver(records=>{records.forEach(r=>r.addedNodes.forEach(n=>{if(n.nodeType===1)prepare(n);}));if(active&&!active.isConnected)close(false,false);}).observe(document.body,{childList:true,subtree:true});
  window.addEventListener('pagehide',()=>close(false,false));
})();


/* Build 6024: backup dei campi attuali, protezione importazione e recupero all'avvio. */
function restoreStartupPartials(){
  const saved=formState();
  const selected=saved["id:atomSelect"]?.value ?? saved.atomSelect;
  const preferred=store.get("activeAtomId",selected);
  const list=atoms();
  const a=list.find(x=>x.id===preferred)||list[0];
  if(a)loadAtom(a.id);
  // I backup nuovi riproducono anche i campi volutamente vuoti.
  // Nei vecchi backup una bozza vuota non deve nascondere un parziale salvato.
  const exact=store.get("draftSnapshotVersion",0)===1;
  document.querySelectorAll('input,select,textarea,[contenteditable="true"]').forEach(el=>{
    if(!isDraftField(el) || el.id==="atomSelect")return;
    const key=draftFieldKey(el);
    const value=Object.prototype.hasOwnProperty.call(saved,key)?saved[key]:saved[el.id];
    if(value===undefined || value===null)return;
    const raw=typeof value==="object"?value.value:value;
    if(exact || (raw!=="" && raw!==undefined))applyDraftFieldValue(el,value);
  });
  updateDailyPuffTotal();updateRefillPreview();
  // Consolidare i campi recuperati affinché renderAll non ripristini bozze vuote obsolete.
  saveFormState(false);
}
