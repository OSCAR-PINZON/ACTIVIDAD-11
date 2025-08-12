/* app.js - funcionalidad del prototipo */
const $ = sel => document.querySelector(sel);
const $$ = sel => document.querySelectorAll(sel);

/* Datos de usuario (puedes cambiar) */
const user = { name: "Oscar Pinzón, señor", age: 35 };
$('#userName').textContent = user.name;
$('#userAge').textContent = user.age;

/* Contactos útiles (tomados de fuentes oficiales) */
const usefulContacts = [
  { title: "Registro Civil - Sede Quito", phone: "+593 2 3731 110", url: "https://www.registrocivil.gob.ec/", note: "Turnos y cédulas."},
  { title: "IESS - Call Center", phone: "140", url: "https://www.iess.gob.ec/", note: "Agendamiento citas médicas."},
  { title: "Hospital Eugenio Espejo", phone: "2507927 / 2230212", url: "https://hee.gob.ec/", note: "Hospital público central."},
  { title: "Hospital Carlos Andrade Marín (HCAM)", phone: "(02) 2944-200", url: "https://hcam.iess.gob.ec/", note: "Hospital IESS, Quito."},
  { title: "Agua de Quito (EPMAPS)", phone: "1800-24-24-24", url: "https://www.aguaquito.gob.ec/", note: "Reporte fugas y atención."},
  { title: "Empresa Eléctrica Quito (EEQ)", phone: "+593 2 3964-700", url: "https://www.eeq.com.ec/", note: "Reparaciones 136."}
];
function renderContacts(){
  const ul = $('#contactsList');
  ul.innerHTML = '';
  usefulContacts.forEach(c=>{
    const li = document.createElement('li');
    li.innerHTML = `<strong>${c.title}</strong><div>${c.phone}</div><div><a href="${c.url}" target="_blank" rel="noopener">${c.url.replace(/^https?:\/\//,'')}</a></div><small>${c.note}</small>`;
    ul.appendChild(li);
  });
}
renderContacts();

/* MENU CONTROL */
const btnMenu = $('#btnMenu');
const menu = $('#menu');
const closeMenu = $('#closeMenu');

btnMenu.addEventListener('click', () => {
  const expanded = btnMenu.getAttribute('aria-expanded') === 'true';
  btnMenu.setAttribute('aria-expanded', String(!expanded));
  menu.hidden = expanded;
  menu.style.display = expanded ? 'none' : 'block';
  menu.querySelector('a')?.focus();
});
closeMenu?.addEventListener('click', ()=> {
  menu.hidden = true;
  btnMenu.setAttribute('aria-expanded','false');
  btnMenu.focus();
});

/* Calendar simple */
let current = new Date();
const monthLabel = $('#monthLabel');
const calendarGrid = $('#calendarGrid');
const eventsKey = 'cal_events_v1';

function loadEvents(){
  const raw = localStorage.getItem(eventsKey);
  return raw ? JSON.parse(raw) : [];
}
function saveEvents(events){
  localStorage.setItem(eventsKey, JSON.stringify(events));
}
let events = loadEvents();

function renderCalendar(date){
  calendarGrid.innerHTML = '';
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const days = new Date(year, month+1, 0).getDate();
  monthLabel.textContent = date.toLocaleString('es-EC',{month:'long',year:'numeric'});
  // fill blanks
  for(let i=0;i<firstDay;i++){
    const empty = document.createElement('div'); empty.className='calendar-cell'; calendarGrid.appendChild(empty);
  }
  for(let d=1; d<=days; d++){
    const cell = document.createElement('div'); cell.className='calendar-cell';
    const daySpan = document.createElement('div'); daySpan.className='date'; daySpan.textContent = d;
    cell.appendChild(daySpan);
    const dateStr = new Date(year,month,d).toISOString().slice(0,10);
    const dayEvents = events.filter(ev => ev.date === dateStr);
    dayEvents.forEach(ev=>{
      const badge = document.createElement('div');
      badge.className = 'event-badge '+ (ev.type==='salud'?'ev-salud': ev.type==='tramite' ? 'ev-tramite' : 'ev-familiar');
      badge.textContent = `${ev.time} ${ev.note||''}`;
      cell.appendChild(badge);
    });
    cell.addEventListener('click', ()=> {
      openAddEvent(dateStr);
    });
    calendarGrid.appendChild(cell);
  }
}
renderCalendar(current);

/* month controls */
$('#prevMonth').addEventListener('click', ()=> {
  current.setMonth(current.getMonth()-1);
  renderCalendar(current);
});
$('#nextMonth').addEventListener('click', ()=> {
  current.setMonth(current.getMonth()+1);
  renderCalendar(current);
});

/* modal add event */
const modal = $('#modal');
const eventForm = $('#eventForm');
function openAddEvent(dateStr){
  $('#evDate').value = dateStr || new Date().toISOString().slice(0,10);
  modal.setAttribute('aria-hidden','false'); modal.style.display = 'flex';
  $('#evType').focus();
}
$('#addEventBtn').addEventListener('click', ()=> openAddEvent());
$('#cancelModal').addEventListener('click', ()=> { modal.setAttribute('aria-hidden','true'); modal.style.display='none'; });
eventForm.addEventListener('submit', (e)=> {
  e.preventDefault();
  const type = $('#evType').value, date = $('#evDate').value, time = $('#evTime').value, note = $('#evNote').value;
  events.push({ type, date, time, note, id: Date.now() });
  saveEvents(events);
  renderCalendar(current);
  renderTasks();
  modal.setAttribute('aria-hidden','true'); modal.style.display='none';
});

/* tasks list */
function renderTasks(){
  const ul = $('#tasksList'); ul.innerHTML = '';
  const upcoming = events.sort((a,b)=> a.date.localeCompare(b.date)).slice(0,12);
  upcoming.forEach(ev=>{
    const li = document.createElement('li');
    li.innerHTML = `<strong>${ev.date} ${ev.time}</strong> — <span>${ev.note}</span> <em>(${ev.type})</em>`;
    ul.appendChild(li);
  });
}
renderTasks();

/* meds: simplified scheduler */
const medsKey = 'meds_v1';
function loadMeds(){ const raw = localStorage.getItem(medsKey); return raw?JSON.parse(raw):[]; }
function saveMeds(m){ localStorage.setItem(medsKey, JSON.stringify(m)); }
let meds = loadMeds();

function renderMeds(){
  const ul = $('#medsList'); ul.innerHTML = '';
  meds.forEach((m,idx)=>{
    const li = document.createElement('li');
    li.innerHTML = `<strong>${m.name}</strong> frecuencia cada ${m.freq} hrs - hasta ${m.end} <button data-i="${idx}" class="btn-ghost">Eliminar</button>`;
    ul.appendChild(li);
  });
  $$('#medsList .btn-ghost').forEach(b => b.addEventListener('click', ev => {
    const i = +ev.target.dataset.i; meds.splice(i,1); saveMeds(meds); renderMeds();
  }));
}
renderMeds();

$('#medForm').addEventListener('submit', (e)=> {
  e.preventDefault();
  const name = $('#medName').value.trim();
  const freq = Number($('#medFreq').value);
  const end = $('#medEnd').value;
  if(!name || !freq || !end) return alert('Rellena todos los campos');
  meds.push({ name, freq, end, last: null, id: Date.now() });
  saveMeds(meds); renderMeds();
  $('#medForm').reset();
});

/* Simple reminder checker (cada minuto) */
setInterval(()=> {
  const now = new Date();
  meds.forEach(m=>{
    const until = new Date(m.end);
    if(now <= until){
      // if never or more than freq hours since last
      if(!m.last || (now - new Date(m.last)) / (1000*60*60) >= m.freq){
        // trigger reminder in UI
        const note = `Recordatorio: tomar ${m.name} ahora (${now.toLocaleTimeString()})`;
        // create a temporary visible alert
        const div = document.createElement('div'); div.className='card'; div.style.borderLeft='4px solid var(--accent)';
        div.textContent = note;
        document.body.appendChild(div);
        setTimeout(()=> div.remove(), 8000);
        // update last
        m.last = now.toISOString();
        saveMeds(meds);
      }
    }
  });
}, 60*1000);

/* quick navigation circles */
$('#goToCalendar').addEventListener('click', ()=> window.scrollTo({top:0,behavior:'smooth'}));
$('#goToPending').addEventListener('click', ()=> $('#tasksList').scrollIntoView({behavior:'smooth'}));
$('#goToMeds').addEventListener('click', ()=> $('#medsList').scrollIntoView({behavior:'smooth'}));

/* initial focus handling and accessibility helpers */
document.addEventListener('keydown', (e)=>{
  if(e.key === 'Escape'){ modal.setAttribute('aria-hidden','true'); modal.style.display='none'; menu.hidden=true; btnMenu.setAttribute('aria-expanded','false'); }
});
