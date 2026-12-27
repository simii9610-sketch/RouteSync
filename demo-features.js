const XK='routesync-demo-extra-v1';
let X={parents:[['Mrs. Khan (demo)','Ayesha Khan']],drivers:[['Imran (demo)','Bus 1'],['Kamran (demo)','Bus 2']],routes:[['Route A','Stops 1 to 4, then school'],['Route B','Stop 3, then school']],audit:[],trips:[],users:[]};
try{Object.assign(X,JSON.parse(localStorage.getItem(XK)||'{}'))}catch(e){}
const keep=()=>{try{localStorage.setItem(XK,JSON.stringify(X))}catch(e){}};
const audit=t=>{X.audit.unshift([new Date().toLocaleString(),user?user.name+' ('+user.role+')':'Guest',t]);X.audit.length=Math.min(X.audit.length,100);keep()};
let user=null,page='';
const MENU={parent:[['parent','Dashboard'],['profile','My profile']],driver:[['driver','My trip']],admin:[['admin','Overview'],['parents','Parents'],['drivers','Drivers'],['routes','Routes'],['qr','QR cards'],['reports','Reports'],['activity','Activity & security']]};
const card=(h,b)=>'<div class="card scroll" style="margin-bottom:16px"><h3>'+h+'</h3>'+b+'</div>';
const table=(head,rows)=>rows.length?'<table><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</table>':'<p class="mut">No records yet.</p>';
function find(el){const q=el.value.toLowerCase();el.parentNode.querySelectorAll('tr').forEach((r,i)=>{if(i)r.style.display=r.textContent.toLowerCase().includes(q)?'':'none'})}
const search='<input placeholder="Search or filter" aria-label="Search" oninput="find(this)">';
function crud(k,a,b){return '<h2>'+k[0].toUpperCase()+k.slice(1)+'</h2>'+card('Add or edit','<div class="row"><input id="c1" placeholder="'+a+'"><input id="c2" placeholder="'+b+'"><input id="ci" type="hidden"><button class="btn pri" onclick="save(\''+k+'\')">Save</button></div>')+card('All records',search+table([a,b,'Actions'],X[k].map((r,i)=>[r[0],r[1],'<button class="btn" onclick="edit(\''+k+'\','+i+')">Edit</button> <button class="btn" onclick="del(\''+k+'\','+i+')">Delete</button>'])))}
function save(k){const a=clean(c1.value),b=clean(c2.value);if(!a||!b){alert('Fill in both fields.');return}if(ci.value==='')X[k].push([a,b]);else X[k][+ci.value]=[a,b];audit('Saved '+k+' record: '+a);render()}
function edit(k,i){c1.value=X[k][i][0];c2.value=X[k][i][1];ci.value=i;c1.focus()}
function del(k,i){const r=X[k].splice(i,1)[0];audit('Deleted '+k+' record: '+r[0]);render()}
Object.assign(VIEW,{
parents:()=>crud('parents','Parent name','Linked child'),
drivers:()=>crud('drivers','Driver name','Assigned bus'),
routes:()=>crud('routes','Route name','Stops'),
qr:()=>'<h2>Student QR cards</h2><p class="mut">Each code holds only a demo ID, never personal details.</p><div class="grid">'+S.students.map(s=>'<div class="card"><h3>'+s.name+'</h3><div class="q" data-id="RS-DEMO-'+s.id+'"></div></div>').join('')+'</div>',
reports:()=>'<h2>Reports and analytics</h2>'+card('Attendance today by bus',S.buses.map(b=>{const l=S.students.filter(s=>s.bus===b.id),n=l.filter(s=>s.status!=='waiting').length,p=l.length?Math.round(n/l.length*100):0;return '<p>'+b.name+': '+n+' of '+l.length+'<span style="display:block;height:12px;width:'+p+'%;background:#B87333;border-radius:6px"></span></p>'}).join(''))+card('Trip history',table(['Finished','Bus','Trip'],X.trips))+card('Export','<button class="btn pri" onclick="csv()">Download attendance CSV</button>'),
activity:()=>'<h2>Activity and security</h2>'+card('Audit log',search+table(['Time','User','Action'],X.audit)),
profile:()=>'<h2>My profile</h2>'+card(user.name,'<p>'+user.email+'</p><p>Linked child: Ayesha Khan (demo link)</p><input id="pn" value="'+user.name+'" aria-label="Name"><button class="btn pri" onclick="user.name=clean(pn.value)||user.name;audit(\'Updated profile\');render()">Save name</button>')+card('Trip history',table(['Finished','Bus','Trip'],X.trips))
});
function csv(){const t=['Time,Student,Event,Bus'].concat(S.log.map(l=>[l.t,l.name,l.e,l.bus].join(','))).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download='attendance.csv';a.click();audit('Exported attendance CSV')}
function announce(){const t=clean(an.value);if(!t)return;note('a'+Date.now(),'School notice: '+t);audit('Sent notice: '+t);render()}
function enter(r,name,email){user={role:r,name,email};role=page=r;audit('Signed in');render()}
function signOut(){audit('Signed out');user=null;render()}
function register(){const n=clean(rn.value),e=clean(re.value),r=rr.value;if(!n||!/^\S+@\S+\.\S+$/.test(e)){rm.textContent='Enter your name and a valid email.';return}if(X.users.some(u=>u.email===e)){rm.textContent='This email is already registered. Use Sign in.';return}X.users.push({name:n,email:e,role:r});keep();enter(r,n,e)}
function login(){const u=X.users.find(u=>u.email===clean(le.value));if(u)enter(u.role,u.name,u.email);else rm.textContent='No demo account with that email. Register first.'}
function go(p){page=p;render()}
render=function(){const side=document.getElementById('tabs'),app=document.getElementById('app');
 if(!user){side.innerHTML='';app.innerHTML='<h2>Sign in to Route Sync</h2><p class="mut">Demo accounts only. No password is asked or stored, and this is not real security.</p><div class="grid">'+card('Try a demo role',['parent','admin','driver'].map(r=>'<button class="btn pri" style="margin:4px" onclick="enter(\''+r+'\',\'Demo '+r+'\',\''+r+'@example.com\')">'+r[0].toUpperCase()+r.slice(1)+'</button>').join(''))+card('Sign in','<input id="le" placeholder="Email"><button class="btn" onclick="login()">Sign in</button>')+card('Register','<input id="rn" placeholder="Full name"><input id="re" placeholder="Email"><select id="rr"><option value="parent">Parent</option><option value="driver">Driver</option></select><button class="btn" onclick="register()">Create demo account</button>')+'</div><p id="rm" role="status"></p>';return}
 if(!MENU[user.role].some(m=>m[0]===page))page=user.role;
 side.innerHTML=MENU[user.role].map(m=>'<button class="'+(page===m[0]?'on':'')+'" onclick="go(\''+m[0]+'\')">'+m[1]+'</button>').join('')+'<button onclick="signOut()">Sign out</button>';
 app.innerHTML=VIEW[page]()+(page==='admin'?card('Send a notice to parents','<input id="an" placeholder="Message"><button class="btn pri" onclick="announce()">Send in-app notice</button>'):'');
 if(window.QRCode)app.querySelectorAll('.q').forEach(e=>new QRCode(e,{text:e.dataset.id,width:130,height:130}));upd()};
const wrap=(f,after)=>{const o=window[f];window[f]=function(){const p=S.phase;o.apply(this,arguments);after(p,arguments)}};
wrap('scan',()=>audit('QR scan. '+lastRes.msg));wrap('scanBad',()=>audit('Rejected unknown QR'));
['addStudent','delStudent','moveStudent','addBus','delBus','resetRecords'].forEach(f=>wrap(f,()=>audit('Record action: '+f)));
wrap('arrive',()=>{X.trips.unshift([now(),'Bus 1','Morning']);keep();render()});wrap('home',()=>{X.trips.unshift([now(),'Bus 1','Return']);keep();render()});
setInterval(()=>{if(S.run&&S.dir>0&&S.t>.6&&!S.seen.near){note('near','Bus 1 is approaching Model Town stop.');if(user&&page==='parent')render()}},500);
render();
