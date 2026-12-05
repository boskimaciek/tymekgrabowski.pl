// ── DEFAULT DATA ──────────────────────────────────────────
const DEFAULT_APPS = [
  {icon:'🎰',name:'Totolotek',desc:'Losuje liczby jak prawdziwe lotto. Można wygrać, można nie. Zwykle nie.',url:'https://scratch.mit.edu/projects/example1',tech:['Scratch'],wip:false},
  {icon:'✈️',name:'Radar Lotniska',desc:'Symulacja radaru z animowanymi samolotami. Wygląda profesjonalnie.',url:'https://scratch.mit.edu/projects/example2',tech:['Scratch'],wip:false},
  {icon:'💣',name:'Minesweeper',desc:'Klasyczny saper. W trakcie — miny jeszcze nie zachowują się jak miny.',url:'https://scratch.mit.edu/projects/example3',tech:['Scratch'],wip:true},
];

const DEFAULT_SCHEDULE = [
  {time:'1.', days:["Muzyka","Religia","Godzina z wychowawcą","WF","Matematyka","",""], rooms:['','','','','','','']},
  {time:'2.', days:["Technika","Język polski","Matematyka","Język polski","Plastyka","",""], rooms:['','','','','','','']},
  {time:'3.', days:["Technika","WF","Język angielski","Język angielski","WF","",""], rooms:['','','','','','','']},
  {time:'4.', days:["Matematyka","Matematyka","Język polski","Przyroda","Język angielski","",""], rooms:['','','','','','','']},
  {time:'5.', days:["Historia","Informatyka","WF","Przyroda","Język polski","",""], rooms:['','','','','','','']},
  {time:'6.', days:["Język polski","Przyroda","E.Z.","","","",""], rooms:['','','','','','','']},
];

const DEFAULT_EXTRA = [
  {name:'Programowanie', day:'Poniedziałek', from:'18:25', to:'20:00'},
  {name:'Angielski',     day:'Wtorek',       from:'15:30', to:'17:00'},
  {name:'Karate',        day:'Wtorek',       from:'18:30', to:'19:30'},
  {name:'Basen',         day:'Środa',        from:'19:00', to:'20:00'},
  {name:'Angielski',     day:'Czwartek',     from:'15:30', to:'17:00'},
  {name:'Karate',        day:'Czwartek',     from:'18:30', to:'19:30'},
  {name:'Matematyka Dodatkowa', day:'Sobota', from:'09:00', to:'10:00'},
];

const DAY_NAMES=['Poniedziałek','Wtorek','Środa','Czwartek','Piątek','Sobota','Niedziela'];
const DAY_SHORT=['Pon','Wt','Śr','Czw','Pt','Sb','Nd'];

function dayIndex(dayName){
  const n=dayName.trim().toLowerCase();
  const map={
    'poniedziałek':0,'poniedzialek':0,'pon':0,'pn':0,
    'wtorek':1,'wt':1,
    'środa':2,'sroda':2,'sr':2,'śr':2,
    'czwartek':3,'czw':3,
    'piątek':4,'piatek':4,'pt':4,'pi':4,
    'sobota':5,'sb':5,'so':5,
    'niedziela':6,'nd':6,'ni':6
  };
  return map[n]??-1;
}

// Build extra lookup: dayIdx -> [{name,from,to,extraIdx}]
function buildExtraMap(){
  const map={};
  extra.forEach((e,i)=>{
    const d=dayIndex(e.day);
    if(d>=0){
      if(!map[d]) map[d]=[];
      map[d].push({...e,extraIdx:i});
    }
  });
  return map;
}

const IDEA_COLORS = ['idea-card-1','idea-card-2','idea-card-3','idea-card-4'];
const DEFAULT_IDEAS = [
  {title:'Gra Miejska z GPS i Autobusami',status:'📐 W planach',desc:'Interaktywna gra terenowa korzystająca z GPS i live danych o autobusach. Misje w różnych punktach Warszawy. Grasz w realu, nie na kanapie.',tags:'GPS, API MPK, Gra terenowa, Warszawa'},
  {title:'Tracker Książek',status:'⚡ Wkrótce',desc:'Wpisujesz co czytasz, oceniasz, dodajesz notatki. Ranking z kolegami kto więcej przeczytał.',tags:'Baza danych, Ranking, Czytanie'},
  {title:'Generator Treningów Karate',status:'🥋 Może',desc:'Losuje techniki i kata na trening. Sensei pewnie by wolał żebym po prostu ćwiczył, ale co tam.',tags:'Karate, Trening, Random'},
  {title:'Własna Przeglądarka',status:'💭 Dalekie plany',desc:'Szybsza od Chrome, bez reklam, z sensownymi zakładkami. Zajmie z 10 lat — ale ktoś musi.',tags:'Ambitne, Bardzo ambitne, 2035?'},
];

// ── STATE ─────────────────────────────────────────────────
const DATA_VERSION = 'v6';
if(localStorage.getItem('tg_version') !== DATA_VERSION){
  localStorage.removeItem('tg_apps');
  localStorage.removeItem('tg_schedule');
  localStorage.removeItem('tg_extra');
  localStorage.removeItem('tg_ideas');
  localStorage.setItem('tg_version', DATA_VERSION);
}
let isAdmin = false;
let apps = JSON.parse(localStorage.getItem('tg_apps') || 'null') || JSON.parse(JSON.stringify(DEFAULT_APPS));
let schedule = JSON.parse(localStorage.getItem('tg_schedule') || 'null') || JSON.parse(JSON.stringify(DEFAULT_SCHEDULE));
let extra = JSON.parse(localStorage.getItem('tg_extra') || 'null') || JSON.parse(JSON.stringify(DEFAULT_EXTRA));
let ideas = JSON.parse(localStorage.getItem('tg_ideas') || 'null') || JSON.parse(JSON.stringify(DEFAULT_IDEAS));
let radarAnim=null, radarPlanes=[], radarRunways=[], radarLanded=0, radarCrashed=0, radarSelected=null, radarSpawnTimer=0, radarGameOver=false, radarSweepAngle=0;

function save(){
  localStorage.setItem('tg_apps', JSON.stringify(apps));
  localStorage.setItem('tg_schedule', JSON.stringify(schedule));
  localStorage.setItem('tg_extra', JSON.stringify(extra));
  localStorage.setItem('tg_ideas', JSON.stringify(ideas));
  showToast();
}

function showToast(){
  const t = document.getElementById('toast');
  t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),2000);
}

// ── NAV ───────────────────────────────────────────────────
function goTo(id, btn){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('nav button').forEach(b=>b.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  btn.classList.add('active');
  const fr=document.querySelector('#'+id+' > .section-wrap > iframe[data-src]');
  if(fr&&!fr.getAttribute('src'))fr.setAttribute('src',fr.dataset.src);
  window.scrollTo(0,0);
}


// ── ADMIN ─────────────────────────────────────────────────
function toggleAdmin(){
  if(isAdmin){ lockAdmin(); return; }
  document.getElementById('pwModal').classList.add('open');
  setTimeout(()=>document.getElementById('pwInput').focus(),50);
}

function checkPw(){
  const v = document.getElementById('pwInput').value;
  if(v === 'Tymek2016$'){
    document.getElementById('pwModal').classList.remove('open');
    document.getElementById('pwInput').value='';
    document.getElementById('pwErr').classList.remove('show');
    isAdmin=true;
    document.getElementById('adminBtn').textContent='🔓';
    document.getElementById('adminBtn').classList.add('unlocked');
    activateEditMode();
  } else {
    document.getElementById('pwErr').classList.add('show');
    document.getElementById('pwInput').value='';
    document.getElementById('pwInput').focus();
  }
}

function closePwModal(){
  document.getElementById('pwModal').classList.remove('open');
  document.getElementById('pwInput').value='';
  document.getElementById('pwErr').classList.remove('show');
}

function lockAdmin(){
  isAdmin=false;
  document.getElementById('adminBtn').textContent='🔒';
  document.getElementById('adminBtn').classList.remove('unlocked');
  deactivateEditMode();
  save();
}

function activateEditMode(){
  document.body.classList.add('edit-active');
  renderApps(); renderSchedule(); renderIdeas();
}

function deactivateEditMode(){
  document.body.classList.remove('edit-active');
  apps = collectApps();
  schedule = collectSchedule();
  extra = collectExtra();
  ideas = collectIdeas();
  renderSchedule(); renderIdeas();
}

// ── LESSON COLOR ─────────────────────────────────────────
function lessonClass(name){
  if(!name) return '';
  const n = name.toLowerCase();
  if(n.includes('informatyk')) return 'lesson-cs';
  if(n==='wf'||n.includes('wychow')) return 'lesson-pe';
  return '';
}

// ── APPS RENDER ───────────────────────────────────────────
function renderApps(){
  const grid = document.getElementById('appsGrid');
  if(!grid) return;
  grid.innerHTML='';
  apps.forEach((app,i)=>{
    const el = document.createElement('div');
    el.className='app-card'+(isAdmin?' edit-mode':'');
    el.dataset.i=i;
    if(isAdmin){
      el.innerHTML=`
        <button class="delete-btn" onclick="deleteApp(${i})">✕</button>
        <input class="edit-field icon-field" value="${app.icon}" onchange="apps[${i}].icon=this.value">
        <input class="edit-field name-field" value="${app.name}" onchange="apps[${i}].name=this.value">
        <input class="edit-field url-field" value="${app.url||''}" placeholder="https://scratch.mit.edu/projects/..." onchange="apps[${i}].url=this.value">
        <textarea class="edit-field desc-field" onchange="apps[${i}].desc=this.value">${app.desc}</textarea>
        <div class="app-footer">
          <div class="tech-pills">${app.tech.map(t=>`<span class="pill">${t}</span>`).join('')}${app.wip?'<span class="pill">WIP</span>':''}</div>
        </div>`;
    } else {
      const hasUrl = app.url && app.url.startsWith('http');
      el.innerHTML=`
        <span class="app-icon">${app.icon}</span>
        <div class="app-name">${app.name}</div>
        <div class="app-desc">${app.desc}</div>
        <div class="app-footer">
          <div class="tech-pills">${app.tech.map(t=>`<span class="pill">${t}</span>`).join('')}${app.wip?'<span class="pill">WIP</span>':''}</div>
          <div class="app-arrow">→</div>
        </div>`;
      if(hasUrl){
        el.href=app.url; el.target='_blank'; el.rel='noopener';
        const wrapper=document.createElement('a');
        wrapper.href=app.url; wrapper.target='_blank'; wrapper.rel='noopener';
        wrapper.className='app-card'; wrapper.innerHTML=el.innerHTML;
        grid.appendChild(wrapper);
        updateCounts();
        return;
      }
    }
    grid.appendChild(el);
  });

  // Add placeholder
  const ph=document.createElement('div');
  ph.className='app-placeholder';
  ph.innerHTML=`<span class="plus">+</span><span>Tu pojawi się<br>kolejne dzieło</span>`;
  if(isAdmin) ph.onclick=addApp;
  grid.appendChild(ph);
  updateCounts();
}

function addApp(){
  apps.push({icon:'🚀',name:'Nowa Appka',desc:'Opisz co robi...',url:'',tech:['Scratch'],wip:true});
  renderApps();
}

function deleteApp(i){
  if(confirm('Usunąć tę aplikację?')){ apps.splice(i,1); renderApps(); }
}

function collectApps(){
  const cards = document.querySelectorAll('#appsGrid .app-card.edit-mode');
  return Array.from(cards).map((c,i)=>{
    return {
      icon: c.querySelector('.icon-field')?.value || apps[i]?.icon || '🚀',
      name: c.querySelector('.name-field')?.value || apps[i]?.name || '',
      desc: c.querySelector('.desc-field')?.value || apps[i]?.desc || '',
      url:  c.querySelector('.url-field')?.value  || apps[i]?.url  || '',
      tech: apps[i]?.tech || ['Scratch'],
      wip:  apps[i]?.wip  || false
    };
  });
}

// ── SCHEDULE RENDER ───────────────────────────────────────
function timeToMin(t){
  if(!t) return 9999;
  // lesson rows like "1." "2." etc — sort them first, by number
  const lessonMatch = t.match(/^(\d+)\./);
  if(lessonMatch) return -1000 + parseInt(lessonMatch[1]);
  // real time like "15:30"
  if(t.includes(':')){ const [h,m]=t.split(':').map(Number); return h*60+(m||0); }
  return 9999;
}

function renderSchedule(){
  const tbody = document.getElementById('schedBody');
  if(!tbody) return; // plan lekcji jest teraz w zakładce Alma
  tbody.innerHTML='';

  // Build unified list of all time-slot rows sorted by time
  // Each row: {type:'lesson'|'extra', time, sortMin, ...data}
  const allRows=[];

  schedule.forEach((row,ri)=>{
    allRows.push({type:'lesson', time:row.time, sortMin:timeToMin(row.time), ri, row});
  });

  // Group extras by from-time
  const extraSlots={};
  extra.forEach((e,ei)=>{
    if(!extraSlots[e.from]) extraSlots[e.from]=[];
    extraSlots[e.from].push({...e, ei});
  });
  Object.entries(extraSlots).forEach(([from, entries])=>{
    allRows.push({type:'extra', time:from, sortMin:timeToMin(from), entries});
  });

  allRows.sort((a,b)=>a.sortMin-b.sortMin);

  allRows.forEach(item=>{
    const tr=document.createElement('tr');

    if(item.type==='lesson'){
      const {ri,row}=item;
      tr.dataset.ri=ri;
      let cells=`<td>
        <span class="cell-view">${row.time}</span>
        <input class="cell-edit time-edit" value="${row.time}" onchange="schedule[${ri}].time=this.value;renderSchedule()">
      </td>`;
      for(let d=0;d<7;d++){
        const name=row.days[d]||'';
        const room=row.rooms[d]||'';
        const cls=lessonClass(name);
        cells+=`<td>
          <div class="cell-view">
            ${name?`<div class="lesson ${cls}">${name}</div><div class="room">${room}</div>`:'<span class="empty-cell">—</span>'}
          </div>
          <div class="cell-edit">
            <input value="${name}" placeholder="${d>=5?'—':'Lekcja'}" onchange="schedule[${ri}].days[${d}]=this.value">
            <input class="room-inp" value="${room}" placeholder="Sala" onchange="schedule[${ri}].rooms[${d}]=this.value">
          </div>
        </td>`;
      }
      cells+=`<td><button class="delete-row-btn" onclick="deleteScheduleRow(${ri})" title="Usuń">✕</button></td>`;
      tr.innerHTML=cells;

    } else {
      // EXTRA row — same table, different background
      tr.className='extra-row';
      const {time, entries}=item;
      const byDay=Array(7).fill(null);
      entries.forEach(e=>{ const d=dayIndex(e.day); if(d>=0) byDay[d]=e; });

      let cells=`<td><span class="cell-view extra-time-badge">${time}</span></td>`;
      for(let d=0;d<7;d++){
        const e=byDay[d];
        if(e){
          const ei=e.ei;
          cells+=`<td class="extra-cell">
            <div class="cell-view">
              <div class="lesson lesson-extra">${e.name}</div>
              <div class="room">${e.from}–${e.to}</div>
            </div>
            <div class="cell-edit" style="gap:3px">
              <input value="${e.name}" placeholder="Zajęcia" style="font-weight:600;font-size:.78rem;border:none;border-bottom:1.5px dashed var(--border);background:transparent;outline:none;width:100%" onchange="extra[${ei}].name=this.value">
              <div style="display:flex;gap:4px;align-items:center">
                <input value="${e.from}" style="width:44px;font-family:'JetBrains Mono',monospace;font-size:.6rem;color:var(--muted);border:none;border-bottom:1px dashed var(--border);background:transparent;outline:none" onchange="extra[${ei}].from=this.value;renderSchedule()">
                <span style="font-size:.6rem;color:var(--muted)">–</span>
                <input value="${e.to}" style="width:44px;font-family:'JetBrains Mono',monospace;font-size:.6rem;color:var(--muted);border:none;border-bottom:1px dashed var(--border);background:transparent;outline:none" onchange="extra[${ei}].to=this.value">
              </div>
              <button class="delete-row-btn" style="${isAdmin?'display:block':'display:none'}" onclick="deleteExtra(${ei})">✕</button>
            </div>
          </td>`;
        } else {
          cells+=`<td>${isAdmin?`<span class="extra-add-cell" onclick="addExtraOnDay(${d},'${time}')" title="Dodaj">+</span>`:'<span class="empty-cell">—</span>'}</td>`;
        }
      }
      cells+=`<td></td>`;
      tr.innerHTML=cells;
    }

    tbody.appendChild(tr);
  });

  // Show/hide add-extra wrap
  const ew=document.getElementById('extraAddWrap');
  if(ew) ew.style.display=isAdmin?'block':'none';
}

function addScheduleRow(){
  schedule.push({time:'__:__',days:['','','','',''],rooms:['','','','','']});
  renderSchedule();
}

function deleteScheduleRow(ri){
  schedule.splice(ri,1); renderSchedule();
}

function collectSchedule(){
  if(!document.getElementById('schedBody')) return schedule;
  const rows=document.querySelectorAll('#schedBody tr');
  return Array.from(rows).map(tr=>{
    const tds=tr.querySelectorAll('td');
    const time=tds[0].querySelector('.time-edit')?.value||tds[0].querySelector('.cell-view')?.textContent.trim()||'';
    const days=[],rooms=[];
    for(let d=1;d<=5;d++){
      const inps=tds[d].querySelectorAll('input');
      days.push(inps[0]?.value||'');
      rooms.push(inps[1]?.value||'');
    }
    return {time,days,rooms};
  });
}

// ── EXTRA RENDER ─────────────────────────────────────────
function renderExtra(){
  // Extras are now rendered inside renderSchedule unified table
  renderSchedule();
}

function addExtra(){
  const day=prompt('Dzień tygodnia (np. Wtorek, Sobota):','Poniedziałek');
  if(!day) return;
  const from=prompt('Godzina od (np. 15:00):','15:00');
  if(!from) return;
  const to=prompt('Godzina do (np. 16:00):','16:00');
  if(!to) return;
  extra.push({name:'Nowe zajęcia',day:day,from,to});
  renderSchedule();
}

function addExtraOnDay(dayIdx, timeHint){
  const dayName=DAY_NAMES[dayIdx];
  const from=prompt(`Godzina od (${dayName}):`, timeHint||'15:00');
  if(!from) return;
  const to=prompt('Godzina do:', '16:00');
  if(!to) return;
  extra.push({name:'Nowe zajęcia',day:dayName,from,to});
  renderSchedule();
}

function deleteExtra(i){
  extra.splice(i,1); renderSchedule();
}

function collectExtra(){
  // Extras are stored directly via onchange handlers in the table cells
  // Just return the current extra array (already updated via onchange)
  return extra.map(e=>({...e}));
}

// ── IDEAS RENDER ─────────────────────────────────────────
function renderIdeas(){
  const grid=document.getElementById('ideasGrid');
  grid.innerHTML='';
  ideas.forEach((idea,i)=>{
    const colorClass=IDEA_COLORS[i%IDEA_COLORS.length];
    const card=document.createElement('div');
    card.className=`idea-card ${colorClass}${isAdmin?' edit-active':''}`;
    const tags=(idea.tags||'').split(',').map(t=>t.trim()).filter(Boolean);
    card.innerHTML=`
      <div class="idea-num">${String(i+1).padStart(2,'0')}</div>
      <button class="delete-btn" onclick="deleteIdea(${i})" style="display:${isAdmin?'flex':'none'}">✕</button>
      <div class="idea-status idea-static">${idea.status}</div>
      <input class="idea-edit-field status-f" value="${idea.status}" onchange="ideas[${i}].status=this.value" placeholder="Status">
      <div class="idea-title idea-static">${idea.title}</div>
      <input class="idea-edit-field title-f" value="${idea.title}" onchange="ideas[${i}].title=this.value" placeholder="Tytuł">
      <div class="idea-desc idea-static">${idea.desc}</div>
      <textarea class="idea-edit-field desc-f" onchange="ideas[${i}].desc=this.value" placeholder="Opis">${idea.desc}</textarea>
      <div class="idea-tags-wrap idea-static">${tags.map(t=>`<span class="idea-pill">${t}</span>`).join('')}</div>
      <input class="idea-edit-field tags-f" value="${idea.tags||''}" onchange="ideas[${i}].tags=this.value" placeholder="Tagi (oddziel przecinkami)">`;
    if(!isAdmin) card.classList.remove('edit-active');
    grid.appendChild(card);
  });

  // Add button (only visible in edit mode via CSS)
  const addBtn=document.createElement('button');
  addBtn.className='add-idea-btn';
  addBtn.style.display=isAdmin?'flex':'none';
  addBtn.innerHTML=`<span class="plus">+</span><span>Dodaj pomysł</span>`;
  addBtn.onclick=addIdea;
  grid.appendChild(addBtn);
  updateCounts();
}

function addIdea(){
  ideas.push({title:'Nowy Pomysł',status:'💡 Świeży',desc:'Opisz swój pomysł...',tags:'pomysł'});
  renderIdeas();
}

function deleteIdea(i){
  if(confirm('Usunąć ten pomysł?')){ ideas.splice(i,1); renderIdeas(); }
}

function collectIdeas(){
  const cards=document.querySelectorAll('#ideasGrid .idea-card');
  return Array.from(cards).map((c,i)=>{
    return {
      title: c.querySelector('.title-f')?.value  || ideas[i]?.title  || '',
      status:c.querySelector('.status-f')?.value || ideas[i]?.status || '',
      desc:  c.querySelector('.desc-f')?.value   || ideas[i]?.desc   || '',
      tags:  c.querySelector('.tags-f')?.value   || ideas[i]?.tags   || '',
    };
  });
}

// ── COUNTS ───────────────────────────────────────────────
function updateCounts(){
  const ac=document.getElementById('appCount'); if(ac) ac.textContent=apps.length;
  const ic=document.getElementById('ideaCount'); if(ic) ic.textContent=ideas.length;
}

// ── KEYBOARD ─────────────────────────────────────────────
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(document.getElementById('pwModal').classList.contains('open')) closePwModal();
    else if(isAdmin) lockAdmin();
  }
});

// ── INIT ─────────────────────────────────────────────────
renderSchedule();
renderIdeas();


// ── MINESWEEPER ───────────────────────────────────────────
const MS_DIFFS = {
  easy:   {rows:9,  cols:9,  mines:10},
  medium: {rows:16, cols:16, mines:40},
  hard:   {rows:16, cols:30, mines:99},
};
let msDiff='easy', msBoard=[], msRevealed=[], msFlagged=[], msGameOver=false, msFirstClick=true, msTimer=0, msTimerInt=null, msMinesLeft=10;

function setDiff(d,btn){
  msDiff=d;
  document.querySelectorAll('.ms-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  initGame();
}

function initGame(){
  clearInterval(msTimerInt);
  msTimer=0; msGameOver=false; msFirstClick=true;
  const {rows,cols,mines}=MS_DIFFS[msDiff];
  msMinesLeft=mines;
  msBoard=Array.from({length:rows},()=>Array(cols).fill(0));
  msRevealed=Array.from({length:rows},()=>Array(cols).fill(false));
  msFlagged=Array.from({length:rows},()=>Array(cols).fill(false));
  document.getElementById('ms-mines').textContent=mines;
  document.getElementById('ms-timer').textContent='0';
  document.getElementById('ms-status').textContent='';
  renderBoard();
}

function placeMines(firstR,firstC){
  const {rows,cols,mines}=MS_DIFFS[msDiff];
  let placed=0;
  while(placed<mines){
    const r=Math.floor(Math.random()*rows);
    const c=Math.floor(Math.random()*cols);
    if(msBoard[r][c]===-1) continue;
    if(Math.abs(r-firstR)<=1&&Math.abs(c-firstC)<=1) continue;
    msBoard[r][c]=-1; placed++;
  }
  for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){
    if(msBoard[r][c]===-1) continue;
    let n=0;
    for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){
      const nr=r+dr, nc=c+dc;
      if(nr>=0&&nr<rows&&nc>=0&&nc<cols&&msBoard[nr][nc]===-1) n++;
    }
    msBoard[r][c]=n;
  }
}

function renderBoard(){
  const {rows,cols}=MS_DIFFS[msDiff];
  const board=document.getElementById('ms-board');
  board.innerHTML='';
  for(let r=0;r<rows;r++){
    const row=document.createElement('div');
    row.className='ms-row';
    for(let c=0;c<cols;c++){
      const cell=document.createElement('div');
      cell.className='ms-cell';
      cell.dataset.r=r; cell.dataset.c=c;
      if(msRevealed[r][c]){
        cell.classList.add('revealed');
        if(msBoard[r][c]===-1){
          cell.textContent='💣';
          if(cell.dataset.hit) cell.classList.add('mine-hit');
        } else if(msBoard[r][c]>0){
          cell.textContent=msBoard[r][c];
          cell.classList.add('ms-n'+msBoard[r][c]);
        }
      } else if(msFlagged[r][c]){
        cell.classList.add('flagged');
        cell.textContent='🚩';
      } else {
        cell.addEventListener('click',()=>cellClick(r,c));
        cell.addEventListener('contextmenu',e=>{e.preventDefault();cellFlag(r,c);});
      }
      row.appendChild(cell);
    }
    board.appendChild(row);
  }
}

function cellClick(r,c){
  if(msGameOver||msRevealed[r][c]||msFlagged[r][c]) return;
  if(msFirstClick){
    msFirstClick=false;
    placeMines(r,c);
    msTimerInt=setInterval(()=>{
      msTimer++;
      document.getElementById('ms-timer').textContent=msTimer;
    },1000);
  }
  if(msBoard[r][c]===-1){
    msRevealed[r][c]=true;
    msGameOver=true;
    clearInterval(msTimerInt);
    revealAllMines(r,c);
    document.getElementById('ms-status').textContent='💥 Boooom! Game over.';
    return;
  }
  flood(r,c);
  renderBoard();
  checkWin();
}

function flood(r,c){
  const {rows,cols}=MS_DIFFS[msDiff];
  if(r<0||r>=rows||c<0||c>=cols||msRevealed[r][c]||msFlagged[r][c]) return;
  msRevealed[r][c]=true;
  if(msBoard[r][c]===0){
    for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++) flood(r+dr,c+dc);
  }
}

function cellFlag(r,c){
  if(msGameOver||msRevealed[r][c]) return;
  msFlagged[r][c]=!msFlagged[r][c];
  msMinesLeft+=msFlagged[r][c]?-1:1;
  document.getElementById('ms-mines').textContent=msMinesLeft;
  renderBoard();
}

function revealAllMines(hitR,hitC){
  const {rows,cols}=MS_DIFFS[msDiff];
  for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){
    if(msBoard[r][c]===-1) msRevealed[r][c]=true;
  }
  renderBoard();
  // mark the hit cell
  const cells=document.querySelectorAll('.ms-cell.revealed');
  cells.forEach(cell=>{
    if(+cell.dataset.r===hitR&&+cell.dataset.c===hitC) cell.classList.add('mine-hit');
  });
}

function checkWin(){
  const {rows,cols,mines}=MS_DIFFS[msDiff];
  let unrevealed=0;
  for(let r=0;r<rows;r++) for(let c=0;c<cols;c++) if(!msRevealed[r][c]) unrevealed++;
  if(unrevealed===mines){
    msGameOver=true;
    clearInterval(msTimerInt);
    document.getElementById('ms-status').textContent=`🎉 Wygrałeś! Czas: ${msTimer}s`;
  }
}

// Init on first load if play tab is active
document.addEventListener('DOMContentLoaded', ()=>{ if(document.getElementById('play').classList.contains('active')) initGame(); });


// ── TOTOLOTEK ─────────────────────────────────────────────
let totoHistory = JSON.parse(localStorage.getItem('tg_toto') || '[]');

function totoLos(){
  const btn = document.getElementById('toto-btn');
  const ballsEl = document.getElementById('toto-balls');
  btn.disabled = true;
  ballsEl.innerHTML = '';

  // Pick 6 unique numbers from 1-49
  const pool = Array.from({length:49},(_,i)=>i+1);
  const picked = [];
  while(picked.length < 6){
    const idx = Math.floor(Math.random()*pool.length);
    picked.push(pool.splice(idx,1)[0]);
  }
  picked.sort((a,b)=>a-b);

  // Animate balls popping in one by one
  picked.forEach((num, i) => {
    const ball = document.createElement('div');
    ball.className = 'toto-ball';
    ball.textContent = num;
    ballsEl.appendChild(ball);
    setTimeout(()=>{
      ball.classList.add('popped','gold');
    }, 150 + i * 280);
  });

  // Save to history after animation
  setTimeout(()=>{
    btn.disabled = false;
    const now = new Date();
    const dateStr = now.toLocaleDateString('pl-PL',{day:'2-digit',month:'2-digit',year:'numeric'}) +
                    ' ' + now.toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'});
    totoHistory.unshift({nums: picked, date: dateStr});
    if(totoHistory.length > 10) totoHistory.pop();
    localStorage.setItem('tg_toto', JSON.stringify(totoHistory));
    renderTotoHistory();
  }, 150 + 5*280 + 500);
}

function renderTotoHistory(){
  if(totoHistory.length === 0) return;
  const hist = document.getElementById('toto-history');
  const list = document.getElementById('toto-history-list');
  if(!hist||!list) return;
  hist.style.display = 'block';
  list.innerHTML = totoHistory.map(entry =>
    `<div class="toto-history-row">
      ${entry.nums.map(n=>`<div class="toto-mini-ball gold">${n}</div>`).join('')}
      <span class="toto-history-date">${entry.date}</span>
    </div>`
  ).join('');
}

// Init history on page load
document.addEventListener('DOMContentLoaded', renderTotoHistory);



// ── GAME PICKER ───────────────────────────────────────────
function openGame(id){
  document.getElementById('game-picker').classList.add('hidden');
  document.querySelectorAll('.game-panel').forEach(p=>p.classList.remove('open'));
  document.getElementById('panel-'+id).classList.add('open');
  if(id==='minesweeper') initGame();
  if(id==='radar') radarStart();
  if(id==='lotto') renderTotoHistory();
  const fr=document.querySelector('#panel-'+id+' iframe[data-src]');
  if(fr && !fr.getAttribute('src')) fr.setAttribute('src',fr.dataset.src);
  window.scrollTo(0,0);
}
function closeGame(){
  document.querySelectorAll('.game-panel').forEach(p=>p.classList.remove('open'));
  document.getElementById('game-picker').classList.remove('hidden');
  document.querySelectorAll('.game-embed iframe').forEach(f=>f.removeAttribute('src'));
  radarStop();
}

// ── RADAR ─────────────────────────────────────────────────
const R_W=680, R_H=480;
const RUNWAY_DEFS=[
  {x:90, y:R_H/2-30, w:14, h:90,  angle:Math.PI/2, label:'27L'},
  {x:R_W-90, y:R_H/2-30, w:14, h:90, angle:-Math.PI/2, label:'09R'},
  {x:R_W/2-45, y:50, w:90, h:14, angle:0, label:'36'},
];

function radarRestart(){ radarStop(); radarStart(); }

function radarStart(){
  const cv=document.getElementById('radar-canvas');
  if(!cv) return;
  radarPlanes=[]; radarLanded=0; radarCrashed=0; radarSelected=null; radarSpawnTimer=0; radarGameOver=false;
  radarRunways=RUNWAY_DEFS.map((r,i)=>({...r,id:i}));
  document.getElementById('radar-landed').textContent='0';
  document.getElementById('radar-crashed').textContent='0';
  document.getElementById('radar-active').textContent='0';
  const msg=document.getElementById('radar-msg');
  if(msg) msg.style.display='none';
  cv.onclick=radarClick;
  cv.ontouchstart=e=>{e.preventDefault(); const t=e.touches[0]; const r=cv.getBoundingClientRect(); radarClick({clientX:t.clientX,clientY:t.clientY,_rect:r});};
  radarSpawnPlane();
  radarAnim=requestAnimationFrame(radarLoop);
}

function radarStop(){
  if(radarAnim){ cancelAnimationFrame(radarAnim); radarAnim=null; }
}

const AIRLINE_NAMES=['LOT','RYR','WZZ','AUA','BAW','DLH','KLM','UAE'];
function randName(){ return AIRLINE_NAMES[Math.floor(Math.random()*AIRLINE_NAMES.length)]+(100+Math.floor(Math.random()*900)); }

function radarSpawnPlane(){
  const sides=['top','bottom','left','right'];
  const side=sides[Math.floor(Math.random()*sides.length)];
  let x,y,angle;
  if(side==='top'){ x=80+Math.random()*(R_W-160); y=0; angle=Math.PI/2+(.4-.8*Math.random()); }
  else if(side==='bottom'){ x=80+Math.random()*(R_W-160); y=R_H; angle=-Math.PI/2+(.4-.8*Math.random()); }
  else if(side==='left'){ x=0; y=80+Math.random()*(R_H-160); angle=.4-.8*Math.random(); }
  else { x=R_W; y=80+Math.random()*(R_H-160); angle=Math.PI+(.4-.8*Math.random()); }
  radarPlanes.push({
    id:Date.now()+Math.random(), x, y, angle, speed:1.1+Math.random()*.6,
    name:randName(), target:null, fuel:400+Math.random()*200,
    trail:[], landed:false, crashed:false, size:10
  });
}

function radarLoop(){
  const cv=document.getElementById('radar-canvas');
  if(!cv||radarGameOver){ radarAnim=null; return; }
  const ctx=cv.getContext('2d');
  radarSweepAngle=(radarSweepAngle+.012)%(Math.PI*2);

  // Update planes
  radarPlanes.forEach(p=>{
    if(p.landed||p.crashed) return;
    p.fuel--;
    // steer toward target runway
    if(p.target!==null){
      const rw=radarRunways[p.target];
      const tx=rw.x+(rw.w/2), ty=rw.y+(rw.h/2);
      const desired=Math.atan2(ty-p.y, tx-p.x);
      let diff=desired-p.angle;
      while(diff>Math.PI) diff-=Math.PI*2;
      while(diff<-Math.PI) diff+=Math.PI*2;
      p.angle+=Math.sign(diff)*Math.min(Math.abs(diff),.03);
      // land check
      const dist=Math.hypot(tx-p.x,ty-p.y);
      if(dist<18){ p.landed=true; radarLanded++; document.getElementById('radar-landed').textContent=radarLanded; return; }
    }
    p.x+=Math.cos(p.angle)*p.speed;
    p.y+=Math.sin(p.angle)*p.speed;
    p.trail.push({x:p.x,y:p.y});
    if(p.trail.length>30) p.trail.shift();
    // crash if out of bounds or no fuel
    if(p.x<-40||p.x>R_W+40||p.y<-40||p.y>R_H+40||p.fuel<=0){
      p.crashed=true; radarCrashed++;
      document.getElementById('radar-crashed').textContent=radarCrashed;
      if(radarCrashed>=3){
        radarGameOver=true;
        const msg=document.getElementById('radar-msg');
        if(msg){ msg.textContent='Game over! Wylądowało: '+radarLanded; msg.style.display='block'; }
      }
    }
    // collision
    radarPlanes.forEach(q=>{
      if(q===p||q.landed||q.crashed) return;
      if(Math.hypot(q.x-p.x,q.y-p.y)<14){ p.crashed=q.crashed=true; radarCrashed+=2; document.getElementById('radar-crashed').textContent=radarCrashed; }
    });
  });
  radarPlanes=radarPlanes.filter(p=>!(p.landed||p.crashed)||p.trail.length>0);
  document.getElementById('radar-active').textContent=radarPlanes.filter(p=>!p.landed&&!p.crashed).length;

  // Spawn
  radarSpawnTimer++;
  if(radarSpawnTimer>200 && radarPlanes.filter(p=>!p.landed&&!p.crashed).length<8){
    radarSpawnTimer=0; radarSpawnPlane();
  }

  // DRAW
  ctx.clearRect(0,0,R_W,R_H);
  // BG
  ctx.fillStyle='#061206'; ctx.fillRect(0,0,R_W,R_H);
  // Grid rings
  ctx.strokeStyle='rgba(0,80,0,.25)'; ctx.lineWidth=1;
  [80,160,240].forEach(r=>{ ctx.beginPath(); ctx.arc(R_W/2,R_H/2,r,0,Math.PI*2); ctx.stroke(); });
  ctx.beginPath(); ctx.moveTo(0,R_H/2); ctx.lineTo(R_W,R_H/2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(R_W/2,0); ctx.lineTo(R_W/2,R_H); ctx.stroke();
  // Sweep
  const grad=ctx.createConicalGradient?null:null;
  ctx.save();
  ctx.translate(R_W/2,R_H/2);
  for(let i=0;i<30;i++){
    const a=radarSweepAngle-i*.05;
    ctx.fillStyle=`rgba(0,180,0,${.018*(30-i)})`;
    ctx.beginPath(); ctx.moveTo(0,0); ctx.arc(0,0,340,a-.05,a); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // Sweep line
  ctx.strokeStyle='rgba(0,255,0,.6)'; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.moveTo(R_W/2,R_H/2);
  ctx.lineTo(R_W/2+Math.cos(radarSweepAngle)*340, R_H/2+Math.sin(radarSweepAngle)*340);
  ctx.stroke();

  // Runways
  radarRunways.forEach((rw,i)=>{
    ctx.fillStyle='rgba(255,220,100,.7)';
    ctx.fillRect(rw.x,rw.y,rw.w,rw.h);
    ctx.fillStyle='rgba(255,220,100,.5)';
    ctx.font='bold 10px JetBrains Mono,monospace';
    ctx.fillText(rw.label, rw.x+(rw.w>rw.h?10:-18), rw.y+(rw.h>rw.w?rw.h+14:8));
  });

  // Trails
  radarPlanes.forEach(p=>{
    if(p.trail.length<2) return;
    ctx.strokeStyle='rgba(0,220,0,.18)'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(p.trail[0].x,p.trail[0].y);
    p.trail.forEach(pt=>ctx.lineTo(pt.x,pt.y)); ctx.stroke();
  });

  // Planes
  radarPlanes.forEach(p=>{
    if(p.landed) return;
    if(p.crashed){ ctx.fillStyle='#ff4400'; ctx.beginPath(); ctx.arc(p.x,p.y,6,0,Math.PI*2); ctx.fill(); return; }
    const sel=(radarSelected===p.id);
    // body
    ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.angle);
    ctx.fillStyle=sel?'#ffdd44':'#00ee44';
    // simple plane shape
    ctx.beginPath(); ctx.moveTo(10,0); ctx.lineTo(-6,5); ctx.lineTo(-3,0); ctx.lineTo(-6,-5); ctx.closePath(); ctx.fill();
    ctx.restore();
    // label
    ctx.fillStyle=sel?'#ffdd44':'rgba(0,220,0,.8)';
    ctx.font=(sel?'bold ':'')+' 9px JetBrains Mono,monospace';
    ctx.fillText(p.name, p.x+12, p.y-6);
    // fuel bar
    const fuelPct=p.fuel/600;
    ctx.fillStyle=fuelPct>.4?'rgba(0,200,0,.5)':'rgba(255,80,0,.7)';
    ctx.fillRect(p.x-12,p.y+10, 24*fuelPct, 3);
    // target line
    if(p.target!==null){
      const rw=radarRunways[p.target];
      ctx.strokeStyle='rgba(255,220,100,.25)'; ctx.setLineDash([3,4]); ctx.lineWidth=1;
      ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(rw.x+rw.w/2,rw.y+rw.h/2); ctx.stroke();
      ctx.setLineDash([]);
    }
  });

  if(!radarGameOver) radarAnim=requestAnimationFrame(radarLoop);
}

function radarClick(e){
  const cv=document.getElementById('radar-canvas');
  const rect=e._rect||cv.getBoundingClientRect();
  const scaleX=R_W/rect.width, scaleY=R_H/rect.height;
  const mx=(e.clientX-rect.left)*scaleX, my=(e.clientY-rect.top)*scaleY;

  // Check runway click first (if plane selected)
  if(radarSelected!==null){
    for(let i=0;i<radarRunways.length;i++){
      const rw=radarRunways[i];
      if(mx>=rw.x&&mx<=rw.x+rw.w&&my>=rw.y&&my<=rw.y+rw.h){
        const p=radarPlanes.find(p=>p.id===radarSelected);
        if(p){ p.target=i; }
        radarSelected=null; return;
      }
    }
  }

  // Check plane click
  let hit=null, bestDist=999;
  radarPlanes.forEach(p=>{
    if(p.landed||p.crashed) return;
    const d=Math.hypot(p.x-mx,p.y-my);
    if(d<24&&d<bestDist){ bestDist=d; hit=p; }
  });
  if(hit){ radarSelected=(radarSelected===hit.id)?null:hit.id; return; }
  radarSelected=null;
}
