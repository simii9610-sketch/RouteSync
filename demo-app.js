const STOPS=[{n:'Stop 1 · Sunrise Colony',t:0},{n:'Stop 2 · Green Park',t:.27},{n:'Stop 3 · Lake View',t:.52},{n:'Stop 4 · Model Town',t:.76},{n:'Greenfield School (demo)',t:1}];
const ST=[
{id:'s1',name:'Ayesha Khan',cls:'5-B',stop:0,bus:1},
{id:'s2',name:'Bilal Ahmed',cls:'4-A',stop:1,bus:1},
{id:'s3',name:'Sana Malik',cls:'6-C',stop:1,bus:1},
{id:'s4',name:'Omar Raza',cls:'3-A',stop:2,bus:1},
{id:'s5',name:'Mariam Noor',cls:'5-A',stop:3,bus:1},
{id:'s6',name:'Hamza Siddiqui',cls:'7-B',stop:2,bus:2}];
const PATH='M40 310 C90 290 120 240 170 205 S260 250 300 232 S390 150 430 120 S500 70 550 48';
const NS='http://www.w3.org/2000/svg';
const mp=document.createElementNS(NS,'path');mp.setAttribute('d',PATH);
const L=mp.getTotalLength();
const pos=t=>mp.getPointAtLength(Math.max(0,Math.min(1,t))*L);
const LABEL={waiting:'Waiting for bus',boarded:'Boarded – on the way to school',at_school:'Arrived at school',returning:'Returning home',dropped:'Dropped off'};
const BADGE={waiting:'w',boarded:'',at_school:'',returning:'',dropped:''};
const KEY='routesync-demo-records-v1';
const BUS0=[{id:1,name:'Bus 1',reg:'KHI-1001',cap:40,driver:'Imran (demo)',route:'Route A',gps:'GPS-001'},{id:2,name:'Bus 2',reg:'KHI-1002',cap:40,driver:'Kamran (demo)',route:'Route B',gps:'GPS-002'}];
function loadRecs(){try{const r=JSON.parse(localStorage.getItem(KEY)||'null');if(r&&Array.isArray(r.students)&&Array.isArray(r.buses)&&r.students.length&&r.buses.length)return r}catch(e){}return null}
function saveRecs(){try{localStorage.setItem(KEY,JSON.stringify({students:S.students.map(s=>({id:s.id,name:s.name,cls:s.cls,stop:s.stop,bus:s.bus})),buses:S.buses}))}catch(e){}}
let role='parent',S,lastRes=null,fmsg={};
const now=()=>new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',second:'2-digit'});
function fresh(sample){const r=sample?null:(loadRecs()||(S?{students:S.students,buses:S.buses}:null));S={phase:'idle',t:0,dir:1,run:false,speed:1,gps:true,delay:false,students:(r?r.students:ST).map(s=>({...s,status:'waiting'})),buses:(r?r.buses:BUS0).map(b=>({...b})),log:[],notes:[],alerts:[],seen:{}};lastRes=null;fmsg={}}
fresh();
function note(key,text,kind){if(S.seen[key])return;S.seen[key]=1;S.notes.unshift({t:now(),text,kind:kind||''})}
function alertA(text,kind){S.alerts.unshift({t:now(),text,kind:kind||''})}
function ev(stu,e){S.log.unshift({t:now(),name:stu.name,e,bus:busName(stu.bus),drv:'Imran (demo)'})}
const kid=()=>S.students[0];
function startMorning(){if(S.phase!=='idle')return;S.phase='to_school';S.t=0;S.dir=1;S.run=true;alertA('Bus 1 morning trip started by driver.');note('start','Bus 1 has started its morning route.');render()}
function startReturn(){if(S.phase!=='at_school')return;S.phase='to_home';S.t=1;S.dir=-1;S.run=true;S.students.forEach(s=>{if(s.status==='at_school'){s.status='returning'}});alertA('Bus 1 return trip started.');note('ret',kid().name.split(' ')[0]+'’s bus has started the return journey.');render()}
function arrive(){S.run=false;S.phase='at_school';S.students.forEach(s=>{if(s.status==='boarded'){s.status='at_school';ev(s,'Arrived at school')}});note('arr','Bus 1 arrived at school. '+(kid().status==='at_school'?kid().name.split(' ')[0]+' is at school.':''));alertA('Bus 1 arrived at school.');render()}
function home(){S.run=false;S.phase='done';alertA('Return trip complete.');note('done','Bus 1 has finished the return trip.');render()}
function scan(id){
 const s=S.students.find(x=>x.id===id);let ok=false,msg='';
 if(S.phase!=='to_school'&&S.phase!=='to_home'){msg='Rejected: no active trip.'}
 else if(s.bus!==1){msg='Rejected: '+s.name+' is not assigned to Bus 1.';alertA('Unauthorized scan attempt: '+s.name+' (assigned to '+busName(s.bus)+').','b')}
 else if(S.phase==='to_school'){
  if(s.status==='waiting'){s.status='boarded';ok=true;msg='Boarded: '+s.name+' ('+s.cls+') at '+now();ev(s,'Boarded');if(s.id==='s1')note('board','Ayesha boarded Bus 1 at '+now()+'.')}
  else msg='Duplicate scan blocked: '+s.name+' is already on board.'}
 else{
  if(s.status==='returning'){s.status='dropped';ok=true;msg='Dropped off: '+s.name+' at '+now();ev(s,'Dropped off');if(s.id==='s1')note('drop','Ayesha was dropped off at '+now()+'.')}
  else if(s.status==='dropped')msg='Duplicate scan blocked: '+s.name+' is already dropped off.';
  else msg='Rejected: '+s.name+' is not on board.'}
 lastRes={ok,msg};render()}
function scanBad(){lastRes={ok:false,msg:'Rejected: QR code not found or revoked.'};alertA('Invalid QR code scanned on Bus 1.','w');render()}
function delay(){if(!S.run&&S.phase==='idle')return;S.delay=true;note('delay','Bus 1 is running about 10 minutes late (reported by driver).','w');alertA('Delay reported by driver: about 10 minutes.','w');render()}
function emergency(){note('emerg','EMERGENCY ALERT from Bus 1. The school has been notified.','b');alertA('EMERGENCY ALERT from Bus 1 driver.','b');render()}
function toggleGps(){S.gps=!S.gps;alertA(S.gps?'GPS device GPS-001 back online.':'GPS device GPS-001 offline (simulated).',S.gps?'':'w');render()}
function setSpeed(v){S.speed=+v;render()}
function resetDemo(){fresh();render()}
const clean=v=>String(v).replace(/[<>&"]/g,'').trim();
function msg(k,ok,text){fmsg[k]={ok,text};const e=document.getElementById('fm-'+k);if(e){e.className='res '+(ok?'ok':'no');e.textContent=text;e.style.display='block'}}
function busName(id){const b=S.buses.find(x=>x.id===id);return b?b.name:'Unassigned'}
function busOpts(sel){return S.buses.map(b=>'<option value="'+b.id+'"'+(b.id===sel?' selected':'')+'>'+b.name+'</option>').join('')}
function fmHTML(k){const m=fmsg[k];return '<div id="fm-'+k+'" class="res '+(m&&m.ok?'ok':'no')+'" role="status" style="'+(m?'':'display:none')+'">'+(m?m.text:'')+'</div>'}
function recordsHTML(){
 const st='width:100%;min-height:44px;border-radius:10px;border:1px solid var(--line);padding:0 12px;background:var(--bg);color:var(--tx);font:inherit';
 const fld=(id,l,ph,t)=>'<label for="'+id+'" class="mut" style="display:block;margin-top:8px">'+l+'</label><input id="'+id+'" type="'+(t||'text')+'" placeholder="'+ph+'" style="'+st+'">';
 const sel=(id,l,o)=>'<label for="'+id+'" class="mut" style="display:block;margin-top:8px">'+l+'</label><select id="'+id+'" style="'+st+'">'+o+'</select>';
 const stopOpts=STOPS.slice(0,4).map((s,i)=>'<option value="'+i+'">'+s.n+'</option>').join('');
 return '<div class="grid"><div class="card"><h3>Add a student</h3>'+fld('a-name','Full name','e.g. Zainab Ali')+fld('a-cls','Class','e.g. 4-B')+sel('a-bus','Assigned bus',busOpts(1))+sel('a-stop','Pickup stop',stopOpts)+'<div class="row" style="margin-top:12px"><button class="btn pri" onclick="addStudent()">Add student</button></div>'+fmHTML('s')+'<p class="mut">Records are saved in this browser.</p></div><div class="card"><h3>Add a bus</h3>'+fld('b-name','Bus name','e.g. Bus 3')+fld('b-reg','Registration number','e.g. KHI-1003')+fld('b-cap','Capacity (seats)','40','number')+fld('b-driver','Driver name','e.g. Farhan (demo)')+fld('b-route','Route','e.g. Route C')+'<div class="row" style="margin-top:12px"><button class="btn pri" onclick="addBus()">Add bus</button></div>'+fmHTML('b')+'</div></div><div class="card scroll"><h3>Buses ('+S.buses.length+')</h3><table><tr><th>Bus</th><th>Registration</th><th>Capacity</th><th>Students</th><th>Driver</th><th>Route</th><th>GPS device</th><th>Action</th></tr>'+S.buses.map(b=>{const n=S.students.filter(s=>s.bus===b.id).length;return '<tr><td>'+b.name+'</td><td>'+b.reg+'</td><td>'+b.cap+'</td><td>'+n+'</td><td>'+b.driver+'</td><td>'+b.route+'</td><td>'+b.gps+(b.id===1?(S.gps?' · online (simulated)':' · OFFLINE'):' · not running')+'</td><td>'+(b.id===1?'<span class="mut">Demo bus</span>':'<button class="btn" onclick="delBus('+b.id+')">Remove</button>')+'</td></tr>'}).join('')+'</table><div class="row" style="margin-top:12px"><button class="btn" onclick="resetRecords()">Reset records to sample data</button></div></div>'}
function addStudent(){const g=id=>clean(document.getElementById(id).value);const name=g('a-name'),cls=g('a-cls'),bus=+document.getElementById('a-bus').value,stop=+document.getElementById('a-stop').value;
 if(!name||!cls){msg('s',false,'Enter the student’s name and class.');return}
 if(S.students.some(s=>s.name.toLowerCase()===name.toLowerCase()&&s.cls.toLowerCase()===cls.toLowerCase())){msg('s',false,'This student is already registered in that class.');return}
 const b=S.buses.find(x=>x.id===bus);if(!b){msg('s',false,'Choose a bus.');return}
 if(S.students.filter(s=>s.bus===bus).length>=b.cap){msg('s',false,b.name+' is full ('+b.cap+' seats).');return}
 S.students.push({id:'s'+Date.now(),name,cls,stop,bus,status:'waiting'});saveRecs();msg('s',true,'Student added: '+name+' ('+cls+') on '+b.name+'.');render()}
function delStudent(id){if(id==='s1')return;const s=S.students.find(x=>x.id===id);if(!s)return;S.students=S.students.filter(x=>x.id!==id);saveRecs();msg('s',true,'Removed '+s.name+'.');render()}
function moveStudent(id,v){const bus=+v,s=S.students.find(x=>x.id===id),b=S.buses.find(x=>x.id===bus);if(!s||!b)return;
 if(id==='s1'&&bus!==1){msg('s',false,'Ayesha is the demo child and must stay on Bus 1.');render();return}
 if(bus!==s.bus&&S.students.filter(x=>x.bus===bus).length>=b.cap){msg('s',false,b.name+' is full ('+b.cap+' seats).');render();return}
 s.bus=bus;saveRecs();msg('s',true,s.name+' assigned to '+b.name+'.');render()}
function addBus(){const g=id=>clean(document.getElementById(id).value);const name=g('b-name'),reg=g('b-reg'),driver=g('b-driver')||'Unassigned',route=g('b-route')||'Unassigned',cap=parseInt(g('b-cap'),10);
 if(!name||!reg){msg('b',false,'Enter the bus name and registration number.');return}
 if(!(cap>=1&&cap<=100)){msg('b',false,'Capacity must be a number from 1 to 100.');return}
 if(S.buses.some(b=>b.name.toLowerCase()===name.toLowerCase())){msg('b',false,'A bus with this name already exists.');return}
 if(S.buses.some(b=>b.reg.toLowerCase()===reg.toLowerCase())){msg('b',false,'This registration number is already used.');return}
 const id=Math.max(...S.buses.map(b=>b.id))+1;S.buses.push({id,name,reg,cap,driver,route,gps:'GPS-'+String(id).padStart(3,'0')});saveRecs();msg('b',true,'Bus added: '+name+' ('+reg+').');render()}
function delBus(id){if(id===1)return;const b=S.buses.find(x=>x.id===id);if(!b)return;const n=S.students.filter(s=>s.bus===id).length;if(n){msg('b',false,b.name+' still has '+n+' student(s). Reassign them first.');return}S.buses=S.buses.filter(x=>x.id!==id);saveRecs();msg('b',true,'Removed '+b.name+'.');render()}
function resetRecords(){try{localStorage.removeItem(KEY)}catch(e){}fresh(true);render()}
function setRole(r){role=r;render()}
setInterval(()=>{if(S.run&&S.gps){S.t+=S.dir*0.1*S.speed/40;if(S.dir>0&&S.t>=1){S.t=1;arrive()}else if(S.dir<0&&S.t<=0){S.t=0;home()}}upd()},100);
function upd(){const p=pos(S.t);document.querySelectorAll('.bus').forEach(b=>b.setAttribute('transform','translate('+p.x+' '+p.y+')'));
 const rem=S.dir>0?1-S.t:S.t;const e=document.getElementById('eta');if(e)e.textContent=S.run?Math.round(rem*40/S.speed)+' s (demo time)':(S.phase==='idle'?'Trip not started':(S.gps?'Stopped':'Paused'));}
function mapSVG(){const p=pos(S.t);
 const stops=STOPS.map((s,i)=>{const q=pos(s.t);const school=i===4;return school?'<rect x="'+(q.x-14)+'" y="'+(q.y-14)+'" width="28" height="28" rx="6" fill="#143525"/><text x="'+(q.x-70)+'" y="'+(q.y+34)+'" font-size="12" fill="var(--tx)">'+s.n+'</text>':'<circle cx="'+q.x+'" cy="'+q.y+'" r="8" fill="var(--card)" stroke="#1F4D36" stroke-width="3"/><text x="'+(q.x+12)+'" y="'+(q.y+5)+'" font-size="12" fill="var(--tx)">'+s.n.split(' · ')[0]+'</text>'}).join('');
 return '<svg class="map" viewBox="0 0 600 360" role="img" aria-label="Simulated route map with the bus position"><path d="'+PATH+'" fill="none" stroke="#9fb5a9" stroke-width="10" stroke-linecap="round"/><path d="'+PATH+'" fill="none" stroke="#1F4D36" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/>'+stops+'<g class="bus" transform="translate('+p.x+' '+p.y+')"><circle r="16" fill="#D9A066" stroke="#143525" stroke-width="3"/><rect x="-9" y="-6" width="18" height="12" rx="3" fill="#143525"/></g><text x="12" y="350" font-size="11" fill="var(--mut)">Schematic map · simulated GPS</text></svg>'}
function status(){const m={idle:'Not started',to_school:'On the way to school',at_school:'At school',to_home:'Returning home',done:'Trip complete'};return m[S.phase]}
function notesHTML(n){return n.length?n.map(x=>'<div class="note '+x.kind+'">'+x.text+'<small>'+x.t+'</small></div>').join(''):'<p class="mut">No notifications yet. Start a trip from the Driver tab.</p>'}
const VIEW={
parent(){const k=kid();const idx={waiting:0,boarded:2,at_school:3,returning:4,dropped:5}[k.status];
 const steps=['Waiting for bus','Boarded bus','On the way to school','Arrived at school','Returning home','Dropped off'];
 return '<h2>Parent dashboard</h2><div class="grid"><div class="card"><h3>'+k.name+'</h3><p class="mut">Class '+k.cls+' · Bus 1 · Route A · Driver: Imran (demo)</p><span class="badge '+BADGE[k.status]+'">'+LABEL[k.status]+'</span><h3 style="margin-top:16px">Today’s journey</h3><ul class="tl">'+steps.map((s,i)=>'<li class="'+(i<idx?'d':i===idx?'c':'')+'"><i></i>'+s+'</li>').join('')+'</ul></div><div class="card"><h3>Live bus location</h3>'+mapSVG()+'<div class="row" style="margin-top:10px"><span class="badge">'+status()+'</span><span>ETA: <b id="eta"></b></span>'+(S.delay?'<span class="badge w">Delayed</span>':'')+(S.gps?'':'<span class="badge b">GPS offline – location paused</span>')+'</div></div></div><div class="card"><h3>Notifications</h3>'+notesHTML(S.notes)+'<p class="mut">Contact school: [school phone] · Emergency contact: [number]</p></div>'},
admin(){const b1=S.students.filter(s=>s.bus===1);const on=b1.filter(s=>['boarded','returning'].includes(s.status)).length;const att=b1.filter(s=>s.status!=='waiting').length;
 return '<h2>School admin dashboard</h2><div class="stats"><div class="stat"><b>'+S.students.length+'</b><span>Students</span></div><div class="stat"><b>'+S.buses.length+'</b><span>Buses</span></div><div class="stat"><b>'+(S.run?1:0)+'</b><span>Running now</span></div><div class="stat"><b>'+on+'</b><span>Onboard Bus 1</span></div><div class="stat"><b>'+att+'/'+b1.length+'</b><span>Attendance today</span></div><div class="stat"><b>'+S.alerts.length+'</b><span>Alerts</span></div></div>'+
 '<div class="grid"><div class="card"><h3>Bus 1 live location</h3>'+mapSVG()+'<div class="row" style="margin-top:10px"><span class="badge">'+status()+'</span><span>GPS-001: <b>'+(S.gps?'online (simulated)':'OFFLINE')+'</b></span><button class="btn" onclick="toggleGps()">'+(S.gps?'Simulate GPS offline':'Restore GPS')+'</button></div></div><div class="card"><h3>Alerts</h3>'+(S.alerts.length?S.alerts.map(a=>'<div class="note '+a.kind+'">'+a.text+'<small>'+a.t+'</small></div>').join(''):'<p class="mut">No alerts.</p>')+'</div></div>'+
 '<div class="grid"><div class="card scroll"><h3>Students ('+S.students.length+')</h3><table><tr><th>ID</th><th>Name</th><th>Class</th><th>Bus</th><th>Stop</th><th>Status</th><th>Action</th></tr>'+S.students.map(s=>'<tr><td>RS-'+s.id.replace(/\D/g,'').slice(-4).padStart(3,'0')+'</td><td>'+s.name+'</td><td>'+s.cls+'</td><td><select aria-label="Bus for '+s.name+'" onchange="moveStudent(\''+s.id+'\',this.value)">'+busOpts(s.bus)+'</select></td><td>'+(s.stop+1)+'</td><td>'+LABEL[s.status]+'</td><td>'+(s.id==='s1'?'<span class="mut">Demo child</span>':'<button class="btn" onclick="delStudent(\''+s.id+'\')">Remove</button>')+'</td></tr>').join('')+'</table></div><div class="card scroll"><h3>Attendance log</h3>'+(S.log.length?'<table><tr><th>Time</th><th>Student</th><th>Event</th><th>Bus</th><th>Driver</th></tr>'+S.log.map(l=>'<tr><td>'+l.t+'</td><td>'+l.name+'</td><td>'+l.e+'</td><td>'+l.bus+'</td><td>'+l.drv+'</td></tr>').join('')+'</table>':'<p class="mut">No records yet.</p>')+'</div></div>'+recordsHTML()},
driver(){const ph=S.phase;
 return '<h2>Driver dashboard</h2><div class="grid"><div class="card"><h3>Bus 1 · Route A</h3><p class="mut">Driver: Imran (demo) · Status: <b>'+status()+'</b></p><div class="row"><button class="btn pri" onclick="startMorning()" '+(ph==='idle'?'':'disabled')+'>Start morning trip</button><button class="btn pri" onclick="startReturn()" '+(ph==='at_school'?'':'disabled')+'>Start return trip</button></div><div class="row" style="margin-top:10px"><button class="btn" onclick="delay()" '+(ph==='idle'?'disabled':'')+'>Report delay</button><button class="btn bad" onclick="emergency()">Emergency alert</button></div><p class="mut" style="margin-top:12px">Demo speed <select onchange="setSpeed(this.value)" aria-label="Demo speed"><option value="1"'+(S.speed===1?' selected':'')+'>1×</option><option value="2"'+(S.speed===2?' selected':'')+'>2×</option><option value="4"'+(S.speed===4?' selected':'')+'>4×</option></select> · <button class="btn" onclick="resetDemo()">Reset demo</button></p>'+mapSVG()+'<p>ETA: <b id="eta"></b></p></div><div class="card"><h3>Scan student QR ID</h3><p class="mut">In the real app the camera scans the card. Here, tap a student to simulate a scan. The server rule is the same: validate the student, bus and active trip, and block duplicates.</p>'+S.students.map(s=>'<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0"><span>'+s.name+' <span class="mut">· '+busName(s.bus)+' · '+LABEL[s.status]+'</span></span><button class="btn" onclick="scan(\''+s.id+'\')">Scan</button></div>').join('')+'<div class="row" style="margin-top:10px"><button class="btn" onclick="scanBad()">Scan unknown QR</button></div>'+(lastRes?'<div class="res '+(lastRes.ok?'ok':'no')+'" role="status">'+lastRes.msg+'</div>':'')+'</div></div>'}
};
function render(){document.getElementById('tabs').innerHTML=[['parent','Parent'],['admin','School admin'],['driver','Driver']].map(r=>'<button class="'+(role===r[0]?'on':'')+'" onclick="setRole(\''+r[0]+'\')">'+r[1]+'</button>').join('');
 document.getElementById('app').innerHTML=VIEW[role]();upd()}
render();
