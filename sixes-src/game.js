import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const $=id=>document.getElementById(id), scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.2,200),touchDevice=matchMedia("(pointer:coarse)").matches,renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.toneMapping=T.NeutralToneMapping;renderer.toneMappingExposure=1;
document.body.prepend(renderer.domElement);
const V=T.Vector3,pi=Math.PI,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),mix=(a,b,f)=>a+(b-a)*f;
scene.background=new T.Color(0x07172c);
scene.add(new T.HemisphereLight(0xffffff,0xcad7ec,1.85));
const sun=new T.DirectionalLight(0xfff5dd,2.1);sun.position.set(12,20,-8);scene.add(sun);
const mats=new Map(),cube=new T.BoxGeometry(),orb=new T.SphereGeometry(1,12,9);
function mesh(parent,geo,c,x,y,z,w,h,d){
 if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
 const o=new T.Mesh(geo,mats.get(c));o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o
}
const box=(p,...a)=>mesh(p,cube,...a),sphere=(p,...a)=>mesh(p,orb,...a);
// 選手用: 角を丸めた部品（寸法ごとに形を作り回す）となめらかな球
const roundGeo=new Map(),smoothOrb=new T.SphereGeometry(1,20,14);
function rbox(p,c,x,y,z,w,h,d){if(Math.min(w,h,d)<.1)return box(p,c,x,y,z,w,h,d);const k=[w,h,d].join();if(!roundGeo.has(k))roundGeo.set(k,new RoundedBoxGeometry(w,h,d,1,Math.min(w,h,d)*.3));return mesh(p,roundGeo.get(k),c,x,y,z,1,1,1)}
const rsphere=(p,...a)=>mesh(p,smoothOrb,...a);
function group(p){let g=new T.Group();p.add(g);return g}
function bake(g){
 const parts=[];let offset=0;g.userData.fabric=[];const loose=g.children.some(m=>!m.geometry.index);
 for(let m of g.children){m.updateMatrix();let geo=m.geometry.clone().applyMatrix4(m.matrix),data=[];if(loose&&geo.index)geo=geo.toNonIndexed();for(let i=0;i<geo.attributes.position.count;i++)data.push(...m.material.color.toArray());if(m.userData.fabric)g.userData.fabric.push([offset,offset+geo.attributes.position.count,m.userData.fabric]);offset+=geo.attributes.position.count;geo.setAttribute('color',new T.Float32BufferAttribute(data,3));parts.push(geo)}
 g.clear();g.add(new T.Mesh(mergeGeometries(parts),new T.MeshLambertMaterial({vertexColors:true})))
}
function surface(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d')}
function texture(c){let t=new T.CanvasTexture(c.canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
let fieldScale=1.25,goalX=27*fieldScale,keeperX=goalX-1;
let field=surface(2304,1408);field.scale(32,32);field.translate(36,22);
for(let i=-9;i<9;i++){const g=field.createLinearGradient(i*4,0,i*4+4,0),c=i%2?['#2a8a5c','#27855a']:['#2f9663','#2c9160'];g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);field.fillStyle=g;field.fillRect(i*4,-22,4.02,44)}
{const v=field.createRadialGradient(0,0,8,0,0,44);v.addColorStop(0,'#ffffff0a');v.addColorStop(1,'#00200f26');field.fillStyle=v;field.fillRect(-36,-22,72,44)}
field.strokeStyle='#eafff1';field.lineWidth=.11;field.strokeRect(-32,-18,64,36);
function line(x,z,u,v){field.beginPath();field.moveTo(x,z);field.lineTo(u,v);field.stroke()}
function arc(x,r,a=0,b=2*pi){field.beginPath();field.arc(x,0,r,a,b);field.stroke()}
line(0,-18,0,18);arc(0,4);field.fillStyle='#ffffff38';field.font='italic 900 1.2px Arial';field.textAlign='center';field.fillText('SIXES',0,.4);
const stadium=group(scene),white=0xf6ffff,navy=0x0c2245,blue=0x0062fc,red=0xff4316,lime=0xd4ff23;
for(let s of [-1,1]){
 arc(s*27,2.8/fieldScale);arc(s*27,10,s>0?pi/2:-pi/2,s>0?pi*1.5:pi/2);line(s*17,-18,s*17,18);line(s*27,-2/fieldScale,s*27,2/fieldScale);
 const gate=group(scene);gate.name="gate"+s;
 for(let z of [-1.85,1.85]){box(gate,0xff6724,s*27,1.2,z,.15,2.4,.15);box(gate,white,s*27.8,.06,z,1.6,.08,.08)}
 box(gate,0xff6724,s*27,2.4,0,.15,.15,3.85);
 for(let i=-6;i<=6;i++){box(gate,white,28.6*s,1,i*.3,.028,2,.028);box(gate,white,27.8*s,2.2,i*.3,1.65,.028,.028).rotation.z=-s*.245}
 for(let i=0;i<=7;i++){box(gate,white,28.6*s,i*.28,0,.025,.025,3.7);for(let z of [-1.85,1.85])box(gate,white,27.8*s,i*.28,z,1.6,.026,.026)}
 bake(gate);gate.position.x=s*(goalX-27);
 for(let i=0;i<(touchDevice?6:9);i++){
 box(stadium,navy,0,i*.57-.2,s*(22+i),88,.8,1.2);
 box(stadium,navy,s*(36+i),i*.57-.2,0,1.2,.8,44);
 for(let j=-70;j<=70;j+=touchDevice?2:1){
 const col=[0x1c3454,0x213d61,0x284870,0x30537d,0x3b5f8a,0x6f8aa9,0xb45545][Math.floor(Math.random()**1.4*7)];
 if(j%16)box(stadium,col,j*.6,i*.57+.45,s*(22+i),touchDevice?1:.46,.35+Math.random()*.5,.4)
 if(Math.abs(j)<36&&j%14)box(stadium,col,s*(36+i),i*.57+.45,j*.6,.4,.65,touchDevice?1:.48)
 }}
 const ad=surface(1024,96);ad.fillStyle='#091b35';ad.fillRect(0,0,1024,96);ad.font='italic 900 61px Arial';ad.fillStyle='#daff42';ad.fillText('ONE SHOT    ///    SIXES',110,70);
 for(let j=-3;j<=3;j++){let m=new T.Mesh(new T.PlaneGeometry(10*fieldScale,1),new T.MeshBasicMaterial({map:texture(ad),side:T.DoubleSide}));m.userData.ad=true;m.position.set(j*10*fieldScale,.5,s*20*fieldScale);scene.add(m)}
 box(stadium,navy,s*34,.45,0,.25,.9,40)
}
for(let end of [-1,1])for(let side of [-1,1]){
 const x=end*40,z=side*17;
 box(stadium,0x40516a,x,7,z,.23,14,.23);
 box(stadium,navy,x,14,z,.45,2.8,5.6);
 for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++)box(stadium,0xfaffff,x-end*.27,14+j*.82,z+i*.76,.1,.68,.62)
}
bake(stadium);stadium.scale.set(fieldScale,1,fieldScale);
const homeNet=scene.getObjectByName('gate-1'),awayNet=scene.getObjectByName('gate1');const haze=new T.FogExp2(0xcdedff,.009);

let grass=new T.Mesh(new T.PlaneGeometry(72*fieldScale,44*fieldScale),new T.MeshBasicMaterial({map:texture(field)}));grass.rotation.x=-pi/2;scene.add(grass);
const overview=new T.OrthographicCamera(-40,40,20,-20,.1,200);
overview.position.set(0,60,45);overview.lookAt(0,0,0);
$('view').onclick=()=>{
 centerCamera();if(watching){watchGoal(false);if(!closeView)return}closeView=!closeView;fitField();
 try{localStorage.setItem('sixes-view3',closeView?'close':'wide')}catch{}
};
const guide=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0xeaff62,transparent:true,opacity:.93}));
guide.rotation.order='YXZ';guide.rotation.x=-pi/2;scene.add(guide);
let fixed=null,pace=.7,saveTime=0,saveWait=0;
let closeView=true;
const courtZoom=$('courtZoom');
try{const saved=localStorage.getItem('sixes-court');if([...courtZoom.options].some(o=>o.value===saved))courtZoom.value=saved}catch{}
courtZoom.onchange=()=>{try{localStorage.setItem('sixes-court',courtZoom.value)}catch{}};

try{closeView=localStorage.getItem('sixes-view3')!=='wide'}catch{}
function fitField(){
 $('view').textContent=closeView?'全体':'3D';
 overview.zoom=Number(courtZoom.value);
 const pad=innerWidth*.012;
 const l=pad*2+$('stick').offsetWidth,r=innerWidth-pad*2-$('run').offsetWidth*2.15;
 const top=$('score').getBoundingClientRect().bottom+innerHeight*.04,bottom=innerHeight*.955;
 const scale=Math.min((r-l)/65,(bottom-top)/29.6)/fieldScale,cx=(l+r)/2,cy=(top+bottom)/2;
 overview.left=-cx/scale;overview.right=(innerWidth-cx)/scale;
 overview.top=cy/scale;overview.bottom=(cy-innerHeight)/scale;overview.updateProjectionMatrix();
}
const players=[],homes=[[0,0],[-5,-10],[-6,10],[-15,-6],[-16,6],[-26,0]].map(([x,z],i)=>[i===5?-keeperX:x*fieldScale,z*fieldScale]);
function ring(c,r){const m=new T.Mesh(new T.RingGeometry(r-.09,r,40),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));m.rotation.x=-pi/2;scene.add(m);return m}
const aimSpot=ring(0xff5621,.45);const marker=ring(lime,1),target=ring(white,.83);
const shadowMat=new T.MeshBasicMaterial({transparent:true,color:0x031930,opacity:.33,depthWrite:false});
function shade(w,h){let o=new T.Mesh(new T.CircleGeometry(1,20),shadowMat);o.rotation.x=-pi/2;o.scale.set(w,h,1);scene.add(o);return o}
function cloth(m,key){m.userData.fabric=key;return m}
for(let team of [0,1])for(let i=0;i<6;i++){
 let g=group(scene),body=group(g),kit=team?red:blue,goal=i===5;
 const legs=[],stick=group(g),arm=group(g);
 for(let s of [-1,1]){
 let leg=group(g);leg.position.set(.16*s,.84,0);legs.push(leg);
 cloth(rbox(leg,kit,0,-.17,0,.26,.36,.32),'pants');
 cloth(rbox(leg,kit,s*.132,-.17,0,.014,.35,.075),'edge');
 cloth(rbox(leg,kit,0,-.305,0,.267,.034,.325),'accent');rbox(leg,0xb47550,0,-.42,0,.18,.22,.2);rbox(leg,white,0,-.61,0,.19,.27,.21);rbox(leg,navy,0,-.77,.07,.22,.15,.38);bake(leg);
 cloth(rbox(body,kit,.39*s,1.32,0,.24,.32,.36),'sleeve');
 cloth(rbox(body,kit,.39*s,1.235,0,.247,.06,.374),'edge');
 cloth(rbox(body,kit,.39*s,1.29,0,.247,.027,.374),'accent');if(s<0){rbox(arm,0xba805c,0,0,.21,.17,.19,.5);rbox(arm,white,0,0,.5,.26,.26,.26)}else{rbox(body,0xba805c,.38,1.12,.18,.16,.19,.5);rbox(body,white,.38,1.13,.42,.21,.22,.22)}
 }
 cloth(rbox(body,kit,0,1.14,0,.65,.69,.44),'main');cloth(rbox(body,kit,0,1.45,0,.74,.14,.46),'main');
 cloth(rbox(body,kit,0,.85,0,.66,.044,.452),'edge');
 if(goal)rbox(body,0xf9ce22,0,1.5,0,.75,.055,.47);
 
 cloth(rsphere(body,kit,0,1.79,0,.35,.35,.36),'cap');rbox(body,navy,0,1.74,.28,.55,.21,.18);cloth(rbox(body,white,0,2.12,0,.09,.04,.28),'stripe');
 box(stick,0xcdd9ed,.33,1.35,.46,.058,1.92,.058).rotation.z=-.94;
 let hoop=goal?.39:.25;
 for(let j=0;j<12;j++){let a=j*pi/6;box(stick,white,1.19+hoop*Math.cos(a),1.98+hoop*Math.sin(a),.46,hoop*.62,.06,.075).rotation.z=a+pi/2}
 bake(body);bake(arm);arm.position.set(-.38,1.12,-.08);
 const num=surface(192,192);num.textAlign='center';num.font='900 60px Arial';num.fillStyle=goal?'#071529':'white';num.fillText(i+1,32,53);
 const shirt=new T.Mesh(new T.PlaneGeometry(.55,.56),new T.MeshBasicMaterial({map:texture(num),transparent:true}));
 shirt.rotation.y=pi;shirt.position.set(0,1.16,-.255);body.add(shirt);const front=shirt.clone();front.rotation.y=0;front.position.z=.255;body.add(front);
 bake(stick);stick.children[0].position.set(-.32,-1.12,-.42);stick.position.set(.32,1.12,.42);
 players.push({g,body,num,shirt,arm,punch:0,stick,swingTime:0,legs,team,i,goal,shadow:shade(.55,.85),phase:0,dir:team?-1:1,cd:0})
}
const schools=[
 {name:'早稲田',word:'WASEDA',shirt:0xa01638,trim:0xffffff,shorts:0xffffff,helmet:0x960e2f,band:0xfffafa},
 {name:'慶應義塾',word:'KEIO',shirt:0x11264c,trim:0xe72a3b,shorts:0x0e2046,helmet:0x11264c,band:0xffffff},
 {name:'上智',word:'SOPHIA',shirt:0xe82737,trim:0xffffff,shorts:0xbc172b,helmet:0xffffff,band:0x921634},
 {name:'BAY',word:'BAY',shirt:blue,trim:0xffffff,shorts:0xffffff,helmet:blue,band:0x4ecbff},
 {name:'SUN',word:'SUN',shirt:red,trim:0x13274c,shorts:navy,helmet:red,band:0xffffff}
];
let otherKeeper=false,squad=false,seat=0,links=[],pilots=[];
const reverseSide=()=>side==='guest'&&(!squad||seat>=2);
let schoolIds=[0,1],kits=[];
const cssColor=n=>'#'+n.toString(16).padStart(6,'0');
function pickKit(id,away){
 const t=schools[id],main=away?0xf8fbff:t.shirt;
 return {...t,main,edge:away?t.shirt:t.trim,ink:away?t.shirt:0xffffff,pants:away?t.shirt:t.shorts,cap:away?t.shirt:t.helmet,stripe:away?t.shirt:t.band,sleeve:id===2?(away?t.shirt:0xffffff):main,accent:away?t.shirt:t.band,away}
}
function wear(a,b){
 const same=a===b,clash=(a===0&&b===2)||(a===2&&b===0);
 kits=[a,b].map((id,i)=>pickKit(id,same?(reverseSide()?i===0:i===1):clash&&id===2));
 for(let i=0;i<2;i++){
  const k=kits[i],el=$(i?'awaySchool':'homeSchool'),badge=$(i?'awayBadge':'homeBadge');
  el.textContent=k.name;el.style[i?'borderRightColor':'borderLeftColor']=cssColor(k.main);
  badge.style.setProperty('--jersey',cssColor(k.main));badge.style.setProperty('--stripe',cssColor(k.edge));badge.style.color=cssColor(k.ink);badge.dataset.name=k.word;badge.textContent='1'
 }
 for(const p of players){
  const k=kits[p.team];
  for(const g of [p.body,...p.legs]){
   const attr=g.children[0].geometry.attributes.color;
   for(const [start,end,key] of g.userData.fabric){
    const c=new T.Color(k[key]);for(let j=start;j<end;j++)attr.setXYZ(j,c.r,c.g,c.b)
   }
   attr.needsUpdate=true
  }
  const c=p.num;c.clearRect(0,0,192,192);c.textAlign='center';c.fillStyle=cssColor(k.ink);
  c.font='900 35px Arial';c.fillText(k.word,96,39,184);
  c.font='900 149px Arial';c.fillText(p.i+1,96,171);
  p.shirt.material.map.needsUpdate=true
 }
}
function chooseTeams(){
 for(const [i,id] of ['mine','opponent'].entries()){
  const el=$(id);
  schools.forEach((t,j)=>el.add(new Option(t.name,String(j))));
  try{const val=localStorage.getItem('sixes-'+id);if(val!==null&&schools[+val])schoolIds[i]=+val}catch{}
  el.value=schoolIds[i];
  el.onchange=()=>{schoolIds[i]=+el.value;try{localStorage.setItem('sixes-'+id,el.value)}catch{}wear(schoolIds[0],friendSelection&&$('format').value!=='4'&&!$('selectScreen').hidden?(schoolIds[0]+1)%schools.length:schoolIds[1])}
 }
 wear(...schoolIds)
}

const ball=sphere(scene,0xfff228,0,0,0,.22,.22,.22);ball.material=new T.MeshBasicMaterial({color:0xffff19});const spot=shade(.25,.24);
const arrow=new T.Mesh(new T.ConeGeometry(.24,.4,4),new T.MeshBasicMaterial({color:lime}));arrow.rotation.z=pi;scene.add(arrow);
let punchCD=0,beatCD=0,stamina=1,kickoff=true,owner,active,flight,mode='intro',score=[0,0],left=120,age=0,freeze=0,kick=0,timer=0,camX=0,camZ=0,joy=[0,0],finger=null,keys={},sprint=false,charge=-1,lock=0,audio;
let lastKeeper=false,small=false,ot=0,attackTime=30,clearTime=0,possessor=-1,remoteGK=false,rSave=0,rWait=0;
function setFormat(short){
 small=!!short;fieldScale=small?.87:1.25;goalX=27*fieldScale;keeperX=goalX-1;
 const k=fieldScale/1.25;
 grass.scale.set(k,k,1);stadium.scale.set(fieldScale,1,fieldScale);
 for(const m of scene.children)if(m.userData.ad){m.scale.x=k;m.position.x=Math.round(m.position.x/(10*(m.userData.prev||1.25)))*10*fieldScale;m.position.z=Math.sign(m.position.z)*20*fieldScale;m.userData.prev=fieldScale}
 for(const dir of [-1,1])scene.getObjectByName('gate'+dir).position.x=dir*(goalX-27);
 for(const p of players){
  p.out=small&&!p.goal&&p.i>=2;p.g.visible=p.shadow.visible=!p.out;
  if(!p.team){const option=$('player').querySelector('[value="'+p.i+'"]');option.disabled=option.hidden=p.out}
 }
 if(fixed?.out){fixed=null;$('player').value='-1';$('hud').classList.remove('fixed')}
 if(mode==='play')fitField()
}
function newPossession(p){
 possessor=p.team;attackTime=30;clearTime=p.x*p.dir<0?10:0
}
function expirePeriod(){
 if(score[0]!==score[1]){menu('end');return}
 ot++;left=30;reset(ot%2);sound('whistle')
}
function clockStep(real){
 const lastShot=!!flight?.shot;
 left=Math.max(0,left-real);
 if(!left&&!lastShot){expirePeriod();return true}
 if(lastShot)return false;
 const pos=owner||ball.position;
 if(clearTime>0&&pos.x*(possessor?-1:1)>=0)clearTime=0;
 const previous=Math.ceil(clearTime||attackTime);
 attackTime=Math.max(0,attackTime-real);
 const failedClear=clearTime>0&&clearTime<=real;
 clearTime=Math.max(0,clearTime-real);
 if(failedClear||attackTime<=0){
  const next=nearest(1-possessor,pos);
  next.x=pos.x;next.z=pos.z;walk(next,next.x,next.z,0,0);next.stun=next.cd=0;
  get(next);sound('turnover');return true
 }
 if(previous<=4&&Math.ceil(clearTime||attackTime)<previous)sound('tick');
 return false
}
const map=$('map').getContext('2d'),team=t=>players.filter(p=>p.team===t&&!p.goal&&!p.out);
for(const id of ['player','pace']){
 const el=$(id);
 try{const v=localStorage.getItem('sixes-'+id);if([...el.options].some(o=>o.value===v))el.value=v}catch{}
 el.onchange=(temporary)=>{if(id==='player'&&holdingKeeper()){el.value='5';return}if(temporary!==true)try{localStorage.setItem('sixes-'+id,el.value)}catch{}
 if(id==='pace')pace=Number(el.value);
 else{
 fixed=players[Number(el.value)]||null;
 $('hud').classList.toggle('fixed',!!fixed);
 if(fixed)active=fixed;
 else if(owner||flight){const p=owner||flight.q||flight.p;active=!p.team&&!p.goal?p:nearest(0,p)}
 if(fixed&&mode==='pause'){closeView=true;lock=0;try{localStorage.setItem('sixes-view3','close')}catch{}}
 }};
 el.onchange()
}
let musicBus,effectBus,noiseBuffer,beatAt=0,beatIndex=0;
let resumeCheck=0;
function musicSession(){
 try{
  if(navigator.audioSession)navigator.audioSession.type=+$('music').value&&!document.hidden?'playback':'auto'
 }catch{}
}
function wakeMusic(){
 clearTimeout(resumeCheck);
 musicSession();
 if(document.hidden||!+$('music').value)return;
 unlock();musicTick();
 const ctx=audio,at=ctx?.currentTime;
 resumeCheck=setTimeout(()=>{
  if(document.hidden||!ctx||ctx!==audio||!+$('music').value)return;
  if(ctx.state==='running'&&ctx.currentTime===at){
   ctx.suspend().then(()=>{if(!document.hidden&&audio===ctx)unlock()}).catch(()=>{})
  }else if(ctx.state==='interrupted')unlock();
  musicLabel()
 },550)
}
function unlock(){
 try{
 if(!audio||audio.state==='closed'){
  const Engine=window.AudioContext||window.webkitAudioContext;
  audio=new Engine();beatAt=beatIndex=0;
  audio.onstatechange=()=>{musicLabel();if(audio.state==='running')musicTick()};
  musicBus=audio.createGain();effectBus=audio.createGain();
  const mix=audio.createDynamicsCompressor();mix.connect(audio.destination);
  musicBus.connect(mix);effectBus.connect(mix);
  noiseBuffer=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
  const d=noiseBuffer.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  volumes()
 }
 if(audio.state==='suspended'||audio.state==='interrupted'){
  audio.resume().then(()=>{musicLabel();musicTick()}).catch(musicLabel)
 }
 }catch{}
}
function volumes(){
 if(!musicBus)return;
 musicBus.gain.setTargetAtTime((mode!=='pause'||!$('audioPane').hidden&&!editing)?+$('music').value/100:0,audio.currentTime,.035);
 effectBus.gain.setTargetAtTime(+$('effects').value/100,audio.currentTime,.012)
}
for(const id of ['music','effects']){
 const slider=$(id);
 try{
  const old=localStorage.getItem('sixes-'+id);
  if(old!==null&&(id!=='music'||+old>0))slider.value=old
 }catch{}
 slider.oninput=()=>{
  if(id==='music'){musicSession();musicLabel();if(+slider.value>0)previousVolume=+slider.value}
  volumes();
  if(id!=='music'||+slider.value>0)try{localStorage.setItem('sixes-'+id,slider.value)}catch{}
 };
 if(id==='effects')slider.onchange=()=>sound('punch',false)
}
function note(bus,t,hz,end,len,amp,type='sine',attack=.006){
 const g=audio.createGain(),src=type==='noise'?audio.createBufferSource():audio.createOscillator();
 let pitch;
 if(type==='noise'){
 src.buffer=noiseBuffer;const filter=audio.createBiquadFilter();filter.type='bandpass';filter.Q.value=.85;
 src.connect(filter);filter.connect(g);pitch=filter.frequency
 }else{src.type=type;src.connect(g);pitch=src.frequency}
 pitch.setValueAtTime(hz,t);pitch.exponentialRampToValueAtTime(end,t+len);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+len);
 g.connect(bus);src.start(t);src.stop(t+len+.02)
}
function musicTick(){
 if(!musicBus||(mode==='pause'&&($('audioPane').hidden||editing))||document.hidden||audio.state!=='running'||!+$('music').value)return;
 const now=audio.currentTime,unit=60/(waiting?103:mode==="intro"?108:mode==="end"?(score[0]>score[1]?126:84):116)/4;
 if(beatAt<now-.03)beatAt=now+.02;
 while(beatAt<now+.24){
  const n=beatIndex%16,bar=Math.floor(beatIndex/16)%16,t=beatAt;
  const root=[38,34,41,36,38,34,36,33][bar%8],hz=k=>440*2**((k-69)/12);
  const synth=(key,len,vol,kind='triangle',delay=0)=>note(musicBus,t+delay,hz(key),hz(key),len,vol,kind,.013);
  if(waiting){
   const base=[41,43,40,45][bar%4],third=bar%4<2?4:3;
   if(n===0||n===10)synth(base,.63,.19);
   if(n===2||n===8||n===14)for(const k of [third,7,11])synth(base+12+k,.34,.044,'sine');
   const j=[0,3,6,10,12].indexOf(n);
   if(j>=0)synth(base+24+[7,third,0,2,third][j],.26,.072,'sine');
   if(n%4===0)note(musicBus,t,120,47,.2,.14);
   if(n%4===2)note(musicBus,t,5600,3800,.05,.05,'noise');
   beatIndex++;beatAt+=unit;continue
  }
  if(mode==='intro'){
   // Eight-bar home theme, with a variation on the second pass.
   const i=bar%8,bass=[38,34,41,36,38,34,36,33][i];
   const keys=[[53,57,60,64],[53,57,62,65],[52,57,60,65],[52,55,59,62],[53,57,60,64],[53,57,62,65],[52,55,60,62],[52,55,61,64]][i];
   const hook=[[69,72,76,77,76,72],[69,65,69,72,74,72],[69,72,76,79,77,76],[72,67,69,71,72,67],[69,72,76,81,79,76],[77,76,74,72,69,65],[67,72,74,76,79,76],[76,73,69,67,69,73]][i];
   if(n===0||n===10||n===6&&i%2)note(musicBus,t,144,43,.25,.34);
   if(n===4||n===12){note(musicBus,t,2350,980,.15,.14,'noise');note(musicBus,t,190,127,.1,.085)}
   if(n%2===0||i===7&&n>12)note(musicBus,t,8600,5400,n===14?.15:.055,n%4===2?.07:.032,'noise');
   if([0,3,6,10,14].includes(n))synth(bass+(n===14?7:n===6?12:0),n===0?.46:.27,.22);
   if(n===0||n===7||n===12)keys.forEach((k,j)=>synth(k,n===0?1.13:.54,.056,'sine',j*.016));
   const idx=[0,3,6,8,10,14].indexOf(n);
   if(idx>=0&&(i!==3||idx<4)){
    const key=hook[idx]+(bar>=8&&idx===3?12:0);
    synth(key,idx===3?.42:.3,.084);synth(key+12,.16,.026,'sine');synth(key,.32,.026,'sine',unit*3)
   }
   beatIndex++;beatAt+=unit;continue
  }
  if(mode==='end'){
   const win=mode==='end'&&score[0]>score[1],base=(win?[48,52,53,55]:[45,41,48,43])[bar%4];
   const chord=[0,[45,52].includes(base)?3:4,7,12];
   if(!n){synth(base-12,1.4,.18);for(const k of chord)synth(base+k,1.25,.058,'sine')}
   if(n%2===0)synth(base+12+chord[[0,1,2,3,2,1,2,1][n/2]],.38,.075);
   if(win&&n%4===0)note(musicBus,t,134,44,.19,.28);
   beatIndex++;beatAt+=unit;continue
  }
  if([0,6,10].includes(n)||n===14&&bar%2)note(musicBus,t,148,38,.24,.34);
  if(n===4||n===12){note(musicBus,t,2300,1100,.15,.2,'noise');note(musicBus,t,185,125,.12,.1)}
  if(n%2===0||bar%4===3&&n>11)note(musicBus,t,8400,5500,n===14?.16:.056,n%4===2?.1:.048,'noise');
  if([0,3,6,8,10,14].includes(n))synth(root+(n===8?12:n===14?7:0),.32,.22);
  if(n===2||n===11){for(let k of [0,[0,4,7].includes(bar%8)?3:4,7])synth(root+12+k,.55,.048)}
  const melody=(bar%4===3?[69,67,65,64,62,60]:bar%2?[65,69,72,69,67,65]:[69,72,74,77,76,72]);
  const j=[0,3,6,9,10,14].indexOf(n);
  if(j>=0&&bar<12&&(bar>=4||j%2===0)){synth(melody[j],.34,.066);synth(melody[j],.29,.019,'sine',unit*3)}
  beatIndex++;beatAt+=unit
 }
}
setInterval(musicTick,70);
for(const ev of ['pointerdown','pointerup','touchend','keydown','click'])document.addEventListener(ev,e=>{
 if(e.target!==$('homeMusic')&&audio?.state!=='running')unlock()
},{capture:true,passive:true});
function musicLabel(){
 const on=audio?.state==='running'&&+$('music').value>0,b=$('homeMusic');
 b.textContent=on?'♫ BGM Ⅱ':+$('music').value?'♪ タップで再生':'♪ BGM ▶';b.classList.toggle('lit',on);
 b.setAttribute('aria-label',on?'BGMを停止':'BGMを再生')
}
let previousVolume=+$('music').value||32;
$('homeMusic').onclick=()=>{
 const slider=$('music');
 if(audio?.state==='running'&&+slider.value>0){previousVolume=+slider.value;slider.value=0}
 else if(!+slider.value)slider.value=previousVolume;
 musicSession();unlock();volumes();musicLabel();musicTick()
};
function sound(name,relay=true){
 if(relay&&online&&side==='host')tx(['fx',name]);
 if(!effectBus||!+$('effects').value)return;
 const t=audio.currentTime;
 const tone=(a,b,d,v,delay=0,type='sine')=>note(effectBus,t+delay,a,b,d,v,type);
 const hiss=(a,b,d,v,delay=0)=>tone(a,b,d,v,delay,'noise');
 switch(name){
 case 'victory':case 'defeat':(name==='victory'?[392,523,659,784]:[440,392,330,294]).forEach((f,i)=>tone(f,f,i===3?.74:.23,.17,.8+i*.14,'triangle'));break;
 case 'tick':tone(820,720,.07,.09);break;case 'turnover':tone(160,110,.38,.19,0,'triangle');tone(1220,840,.24,.1,.05);break;case 'punch':hiss(650,3100,.11,.27);tone(190,43,.24,.6,.044);hiss(1500,190,.18,.57,.04);tone(89,52,.21,.25,.07);break;
 case 'fake':hiss(450,3600,.16,.23);tone(210,480,.11,.07,0,'triangle');break;
 case 'miss':hiss(450,2600,.22,.24);break;
 case 'beat':hiss(3300,1600,.13,.43);tone(1220,600,.09,.22,0,'triangle');tone(810,470,.1,.16,.07,'triangle');break;
 case 'check':tone(430,126,.12,.32);hiss(1900,560,.16,.42);tone(670,420,.1,.12,.065);break;
 case 'dash':for(let j=0;j<3;j++){hiss(710,200,.13,.23,.105*j);tone(109,60,.08,.14,.105*j)}break;
 case 'pass':hiss(1100,4500,.16,.25);tone(370,680,.105,.13);break;
 case 'catch':tone(265,123,.09,.22);hiss(1500,600,.06,.19);break;
 case 'shoot':tone(240,50,.24,.36);hiss(4300,400,.36,.55);tone(1200,230,.18,.11,.025,'triangle');break;
 case 'save':hiss(2300,230,.26,.54);tone(330,74,.3,.42);tone(190,122,.12,.15,.11);break;
 case 'goal':hiss(800,1750,1.75,.32);for(let j=0;j<4;j++)tone([392,494,587,784][j],[392,494,587,784][j],.62,.2,j*.104,'triangle');break;
 case 'whistle':case 'end':for(let j=0;j<(name==='end'?3:1);j++){tone(1840,2040,.32,.09,j*.25);tone(1920,2140,.27,.07,j*.25)}break;
 case 'switch':tone(540,830,.086,.11);break;
 }
}

function nearest(t,o,except){return team(t).filter(p=>p!==except).sort((a,b)=>dist(a,o)-dist(b,o))[0]}
function holdingKeeper(){return !!active?.goal&&owner===active}
function keeperCamera(){return closeView||watching||holdingKeeper()}
function takeKeeper(p){
 if(squad){
  const c=driver(p)||pilots.find(c=>c.p===nearest(p.team,p));
  c.p=p;c.run=false;c.stick=[0,0];c.charge=-1;
  if(c===pilots[0])localStats()
 }else if(p.team){
  remoteGK=true;rRun=false;rxInput=[0,0]
 }else{
  fixed=active=p;sprint=false;
  if(!online){$('player').value='5';$('hud').classList.add('fixed')}
 }
 if(active===p){watchGoal(false);centerCamera()}
}
function get(p){
 if(owner?.goal&&owner!==p){
  const c=driver(owner);
  if(c){c.p=c.base;if(c===pilots[0])localStats()}
  else if(owner.team)remoteGK=false;
  else if(active===owner){fixed=null;$('hud').classList.remove('fixed');if(!online)$('player').value='-1'}
 }
 if(p.goal&&(online||!p.team))takeKeeper(p);
 if(possessor!==p.team)newPossession(p);
 if(squad){for(const c of pilots)c.charge=-1}else if(side==='host'){peerActive=remoteGK?players[11]:p.team&&!p.goal?p:nearest(1,p);rCharge=-1;rLock=0}
 owner=p;flight=null;age=0;charge=-1;lock=0;
 active=fixed||(!p.team&&(!p.goal||active===p)?p:nearest(0,p));
}
function reset(t){
 possessor=-1;remoteGK=false;rWait=rSave=0;if(online)fixed=null;
 if(!online&&holdingKeeper()){fixed=null;$('player').value='-1';$('hud').classList.remove('fixed')}
 owner=null;
 if(squad){
  fixed=players[seat%2];
  pilots=[0,1,6,7].map(i=>({base:players[i],p:players[i],stick:[0,0],run:false,charge:-1,energy:1,beat:0,punch:0,save:0,wait:0}))
 }
 centerCamera();
 for(let p of players){p.x=((p.goal?-keeperX:homes[p.i][0]*fieldScale/1.25)-(p.team!==t&&p.i===0?8*fieldScale:0))*p.dir;p.z=homes[p.i][1]*fieldScale/1.25*p.dir;p.punch=0;p.stun=0;p.swingTime=0;p.bite=0;p.cd=0;p.g.rotation.y=p.dir*pi/2;p.phase=0}
 saveTime=saveWait=punchCD=beatCD=0;get(players[t*6]);kickoff=t===0;camX=camZ=0;freeze=0
}
let yaw=0,lift=0,panX=0,panZ=0,swipe=null,holdLook=0;
const pitch=renderer.domElement;
function centerCamera(){yaw=lift=panX=panZ=holdLook=0;swipe=null}
pitch.onpointerdown=e=>{
 if(mode!=='play'||swipe)return;
 pitch.setPointerCapture(e.pointerId);
 swipe={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,lift,panX,panZ}
};
pitch.onpointermove=e=>{
 if(swipe?.id!==e.pointerId)return;
 const gain=+$('size').value/100;
 const dx=(e.clientX-swipe.x)*gain*(-Number($('swipeDir').value)),dy=(e.clientY-swipe.y)*gain;
 if(keeperCamera()){
 yaw=clamp(swipe.yaw-dx/innerWidth*pi*2.45,-pi,pi);
 lift=clamp(swipe.lift-dy/innerHeight*15,-3,10)
 }else{
 panX=clamp(swipe.panX-dx/innerWidth*60,-14,14);panZ=clamp(swipe.panZ-dy/innerHeight*35,-9,9)
 }
};
pitch.onlostpointercapture=e=>{if(swipe?.id===e.pointerId){swipe=null;holdLook=.9}};
function input(){
 let x=joy[0]+(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),z=joy[1]+(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0),l=Math.max(1,Math.hypot(x,z));if(!keeperCamera())return [x/l,z/l];
 const a=active?.goal?0:yaw;
 return [(-z*Math.cos(a)-x*Math.sin(a))/l,(x*Math.cos(a)-z*Math.sin(a))/l]
}
function switchDefender(){
 sound('switch');
 active=nearest(0,owner,active);lock=2
}
function receiver(p){
 if(squad&&p.goal)return driver(p)?.base||(p===active?players[seat%2]:nearest(p.team,p));
 if(!p.goal&&(p===active||driver(p)||online&&p===peerActive)){
  const [x,z]=p===active?input():driver(p)?.stick||rxInput,g=players[p.team*6+5],r=dist(g,p)||1;
  if(((g.x-p.x)*x+(g.z-p.z)*z)/r>.94)return g
 }
 let [dx,dz]=input();if(online&&p===peerActive)[dx,dz]=rxInput;if((p!==active&&(!online||p!==peerActive))||Math.hypot(dx,dz)<.2){dx=p.dir;dz=0}
 let best=-Infinity,q;
 for(let f of team(p.team))if(f!==p){
 let l=dist(f,p)||.1,space=Math.min(6,dist(f,nearest(1-p.team,f))),n=((f.x-p.x)*dx+(f.z-p.z)*dz)/l*9+space*.65-l*.115;
 if(p.team&&!online)n+=(f.x-p.x)*p.dir*.22;
 if(n>best){best=n;q=f}
 }return q
}
function leaveKeeper(){
 if(watching)watchGoal(false);
 centerCamera();camX=active.x;camZ=active.z
}
function fakeShot(p){
 if(mode!=='play'||!p||owner!==p||p.goal||p.stun>0||p.swingTime>0)return;
 p.swingTime=.35;p.g.rotation.y=Math.atan2(p.dir*goalX-p.x,-p.z);kickoff=false;sound('fake');
 const keeper=players[(1-p.team)*6+5];
 if(!driver(keeper)&&keeper!==active&&keeper!==peerActive&&dist(p,keeper)<12&&keeper.cd<=0){
  keeper.cd=1.4;keeper.bite=clamp(p.z>=0?1.32:-1.32,-1.4,1.4)
 }
}
function send(q,power=0){
 kickoff=false;const p=owner,shot=!q;
 let x=q?q.x:p.dir*goalX,z=q?q.z:clamp((driver(p)?driver(p).stick[1]:side==="host"&&p===peerActive?rxInput[1]:p!==active||p.team?(Math.random()<.5?-1:1)*(.55+Math.random()*.45):input()[1])*1.48+(Math.random()-.5)*(.48+Math.max(0,dist(p,{x,z:0})-11)*.32),-4,4);
 let length=Math.hypot(x-p.x,z-p.z);
 flight={p,q,x,z,sx:p.x,sz:p.z,u:0,duration:shot&&(squad?driver(players[(1-p.team)*6+5]):p.team?active?.goal:remoteGK)?Math.max(.68,length/25):length/(shot?22+power*20:24),power,shot};
 p.swingTime=.35;p.g.rotation.y=Math.atan2(x-p.x,z-p.z);owner=null;charge=-1;sound(shot?'shoot':'pass');
 if(p.goal&&q){
  const c=driver(p);
  if(c){c.p=c.base;c.stick=[0,0];c.run=false;c.wait=c.save=0;if(c===pilots[0])localStats()}
  if(p.team){remoteGK=false;rSave=rWait=0}
  else if(p===active||watching){
   if(!squad){fixed=null;active=q;$('hud').classList.remove('fixed');if(!online){$('player').value='-1';$('player').onchange(true)}}
   leaveKeeper()
  }
 }
 if(!fixed&&q&&!q.team)active=q;if(online&&!squad){rCharge=-1;if(q?.team&&!remoteGK)peerActive=q}
}
function fly(dt){
 let f=flight;f.u=Math.min(1,f.u+dt/Math.max(.08,f.duration));let u=f.u;
 let x=mix(f.sx,f.x,u),z=mix(f.sz,f.z,u);
 ball.position.set(x,1.65-.45*u+Math.sin(pi*u)*(f.shot?.22:1.35),z);
 if(!f.shot){
 if(u>.12&&u<.88&&ball.position.y<2.77){
 let def=nearest(1-f.p.team,{x,z});if(dist(def,{x,z})<.88&&def.cd<=0){get(def);sound('check');return}}
 if(u===1){get(f.q);sound('catch')}return}
 if(u<1)return;
 let keeper=players[(1-f.p.team)*6+5],wide=Math.abs(z)>1.8;
 const reach=driver(keeper)?(driver(keeper).save>0?1.2:.56):online&&keeper===peerActive?(rSave>0?1.2:.56):keeper===active?(saveTime>0?1.2:.56):.59+f.duration*.68+Math.random()*.36+(1-f.power)*.25;
 if(wide||Math.abs(z-keeper.z)<reach){
 get(keeper);sound(wide?'miss':'save');return
 }
 score[f.p.team]++;kick=1-f.p.team;freeze=1.65;sound('goal');ball.position.set(x+f.p.dir,.4,z)
}
function action(id,down){
 if(id==='rightPunch')id='punch';
 if(online&&side==='guest'){tx(['i',...input(),id,down]);return}
 if(squad){pilots[0].stick=input();squadAction(pilots[0],id,down);return}
 if(id==='fake'){if(charge>=0)fakeShot(active);charge=-1;return}
 if(online&&active.stun>0&&down&&id!=='punch')return;
 if(mode!=='play'||freeze)return;
 if(id==='check'&&!owner?.team)return;
 if(active?.goal){
  if(!down)return;
  if(id==='pass'&&owner){
   if(owner===active)send(receiver(active));
   else if(!owner.team)send(active);
   else if(!fixed)switchDefender()
  }
  if(id==='shot'&&saveWait<=0&&(owner||flight?.p)?.team){saveTime=.48;saveWait=.9;active.swingTime=.35;sound('miss')}
  return
 }
 if(id==='punch'){
  if(!down||punchCD>0||charge>=0)return;
  const rival=nearest(1,active);
  punchCD=1.2;active.punch=.42;kickoff=false;
  if(dist(active,rival)<=2){
   active.g.rotation.y=Math.atan2(rival.x-active.x,rival.z-active.z);
   rival.stun=.78;rival.cd=1.05;rival.side=rival.z>=active.z?1:-1;
   sound('punch')
  }else sound('miss');
  return
 }
 if(id==='run'){if(down)sound('dash');sprint=down;return}
 if(!owner)return;
 if(fixed&&owner!==active&&!owner.team){
  if(id==='pass'&&down)send(active);
  return
 }
 if(owner.goal)return;
 if(id==='beat'){
  if(!down||owner.team||beatCD>0)return;
  const def=nearest(1,owner),r=dist(owner,def);
  beatCD=2.2;owner.swingTime=.35;
  owner.g.rotation.y=Math.atan2(def.x-owner.x,def.z-owner.z);
  if(r>2.9){sound('miss');return}
  def.stun=.68;def.cd=1.05;def.swingTime=.35;
  def.side=def.z>=owner.z?1:-1;sound('beat');return
 }
 if(!owner.team){
 if(id==='pass'&&down)send(receiver(owner));
 if(id==='shot'){if(down)charge=0;else if(charge>=0)send(null,.32+.68*Math.min(1,charge/.82))}
 }else if(down){
 if(id==='pass'&&!fixed)switchDefender()
 if(id==='check'&&active.cd<=0&&age>.65){active.cd=.85;if(dist(active,owner)<2.65){get(active);sound('check')}else sound('miss')}
 }}
function walk(p,x,z,speed,dt){
 let dx=x-p.x,dz=z-p.z,l=Math.hypot(dx,dz),m=Math.min(l,speed*dt);
 if(l>.0001&&m>0){p.x+=dx/l*m;p.z+=dz/l*m;if(!p.punch)p.g.rotation.y=Math.atan2(dx,dz);p.phase+=m*2.1}
 else p.phase=0;
 p.x=clamp(p.x,-32*fieldScale+.6,32*fieldScale-.6);p.z=clamp(p.z,-18*fieldScale+.5,18*fieldScale-.5);
 if(!p.goal){let a=Math.sign(p.x)*goalX,r=Math.hypot(p.x-a,p.z);if(r<2.95){p.x=a+(p.x-a)*2.95/(r||1);p.z*=2.95/(r||1)}}
}
function driver(p){return squad&&side==='host'&&pilots.find(c=>c.p===p)}
function localStats(){
 const c=pilots[0];active=fixed=c.p;charge=c.charge;stamina=c.energy;beatCD=c.beat;punchCD=c.punch;saveTime=c.save;saveWait=c.wait
}
function squadAction(c,id,down){
 if(id==='run'&&!down){c.run=false;return}
 if(mode!=='play'||freeze)return;
 const p=c.p;
 if(id==='fake'){if(c.charge>=0)fakeShot(p);c.charge=-1;return}
 if(id==='cancel'){c.charge=-1;return}
 if(id==='run'){c.run=down;if(down)sound('dash');return}
 if(p.stun>0){c.charge=-1;return}
 if(id==='gk'&&down&&owner!==p){
  const g=players[6*p.team+5];
  if(!p.goal&&(driver(g)||(owner||flight.p).team===p.team))return;
  c.p=p.goal?c.base:g;c.run=false;c.charge=-1;c.stick=[0,0];
  if(c===pilots[0])localStats();return
 }
 if(p.goal){
  if(down&&id==='shot'&&c.wait<=0&&(owner||flight.p).team!==p.team){c.save=.48;c.wait=.9;p.swingTime=.35;sound('miss')}
  if(down&&id==='pass'&&owner===p)send(receiver(p));
  return
 }
 if(down&&id==='punch'&&c.punch<=0&&c.charge<0){
  const q=nearest(1-p.team,p);p.punch=.42;c.punch=1.2;kickoff=false;
  if(dist(p,q)<=2){p.g.rotation.y=Math.atan2(q.x-p.x,q.z-p.z);q.stun=.78;q.cd=1.05;q.side=q.z>=p.z?1:-1;sound('punch')}else sound('miss');return
 }
 if(owner===p){
  if(id==='pass'&&down){c.charge=-1;send(receiver(p))}
  if(id==='shot'){if(down)c.charge=0;else if(c.charge>=0){send(null,.32+.68*Math.min(1,c.charge/.82));c.charge=-1}}
  if(id==='beat'&&down&&c.beat<=0){const q=nearest(1-p.team,p);c.beat=2.2;p.swingTime=.35;
   if(dist(p,q)<=2.9){q.stun=.68;q.cd=1.05;q.swingTime=.35;q.side=q.z>=p.z?1:-1;sound('beat')}else sound('miss')}
 }else if(down&&id==='check'&&owner&&!owner.goal&&owner.team!==p.team&&p.cd<=0&&age>.65){
  p.cd=.85;if(dist(p,owner)<2.65){get(p);sound('check')}else sound('miss')
 }
}
function step(real){
 if(squad){
  pilots[0].stick=input();
  for(const c of pilots){
   for(const k of ['punch','beat','wait','save'])c[k]=Math.max(0,c[k]-real);
   if(c.charge>=0)c.charge+=real
  }
  localStats()
 }else if(online){
 rPunch=Math.max(0,rPunch-real);rBeat=Math.max(0,rBeat-real);rLock-=real;
 if(rCharge>=0)rCharge+=real;
 rSave=Math.max(0,rSave-real);rWait=Math.max(0,rWait-real);
 if(!remoteGK&&owner&&!owner.team&&rLock<=0&&dist(owner,peerActive)>dist(owner,nearest(1,owner))+4)peerActive=nearest(1,owner)
 }
 const dt=real*pace;saveTime=Math.max(0,saveTime-real);saveWait=Math.max(0,saveWait-real);
 punchCD=Math.max(0,punchCD-real);beatCD=Math.max(0,beatCD-real);timer+=dt;
 if(freeze>0){freeze-=real;if(freeze<=0){if(!left)expirePeriod();else reset(kick)};return}
 if(kickoff){let [x,z]=input();if(!x&&!z&&charge<0&&age<2){age+=dt;return}kickoff=false;age=0} if(clockStep(real))return;
 age+=dt;lock-=dt;if(charge>=0)charge+=real;
 let [dx,dz]=input(),focus=owner||flight.q||ball.position,atk=owner||flight.p;
 if(!online&&owner?.goal&&owner.team&&age>.88){send(receiver(owner));return}
 if(!fixed&&!active.goal&&owner&&owner.team&&lock<=0&&dist(owner,active)>dist(owner,nearest(0,owner))+4)active=nearest(0,owner);
 let chase=nearest(1-atk.team,focus);
 for(let p of players){
 if(p.out)continue;
 p.punch=Math.max(0,p.punch-real);p.cd-=dt;p.swingTime=Math.max(0,p.swingTime-dt);
 if(p.stun>0){
  p.stun=Math.max(0,p.stun-dt);p.phase=0;
  if(p.stun>.42)p.z=clamp(p.z+p.side*dt*5,-18*fieldScale+.5,18*fieldScale-.5);
  continue
 }
 const ctrl=driver(p);
 if(ctrl){
  const [x,z]=ctrl.stick;
  if(p.goal){if(owner!==p)p.z=clamp(p.z+z*real*3.7,-1.68,1.68);p.g.rotation.y=p.dir*pi/2;p.phase=0;continue}
  const v=(ctrl.run&&ctrl.energy>0?8.6:6.3)*(ctrl.charge>=0?.65:1);
  ctrl.energy=clamp(ctrl.energy+dt*(ctrl.run?-.37:.29),0,1);
  walk(p,p.x+x*v*dt,p.z+z*v*dt,v,dt);continue
 }
 if(p.goal){
 if(online&&p===peerActive){
  if(owner!==p)p.z=clamp(p.z+rxInput[1]*real*3.7,-1.68,1.68);
  p.g.rotation.y=-pi/2;p.phase=0;continue
 }
 if(p===active){
   if(owner!==p&&flight?.q!==p)p.z=clamp(p.z+dz*real*3.7,-1.68,1.68);
   p.g.rotation.y=pi/2;p.phase=0;continue
  }
 let aim=clamp(focus.z*.24,-1.2,1.2);
 if(p.cd>.98&&p.bite)aim=p.bite;else if(flight?.shot)aim=flight.u<.75?p.z:clamp(flight.z,-1.4,1.4);
 walk(p,-keeperX*p.dir,aim,2.6,dt);p.g.rotation.y=p.dir*pi/2;continue
 }
 if(flight?.q===p&&p!==fixed){p.phase=0;continue}
 if(online&&p===peerActive){
 const fast=rRun&&rStamina>0;rStamina=clamp(rStamina+dt*(rRun?-.37:.29),0,1);
 const v=(fast?8.6:6.3)*(rCharge>=0?.65:1);
 walk(p,p.x+rxInput[0]*v*dt,p.z+rxInput[1]*v*dt,v,dt);continue
 }
 if(p===active){
 let fast=(sprint||keys.shift)&&stamina>0;stamina=clamp(stamina+dt*((sprint||keys.shift)?-.37:.29),0,1);let v=(fast?8.6:6.3)*(charge>=0?.65:1);
 walk(p,p.x+dx*v*dt,p.z+dz*v*dt,v,dt);continue
 }
 if(p===owner){
 let goal={x:goalX*p.dir,z:0},d=dist(p,goal),def=nearest(1-p.team,p);
 if(age>1.1&&d<10){send(null,.45+Math.random()*.55);return}
 let q=receiver(p);
 if(age>1.3&&((dist(p,def)<3.8&&(q.x-p.x)*p.dir>-6)||(age>3&&(q.x-p.x)*p.dir>1))){send(q);return}
 walk(p,keeperX*p.dir,Math.sin(timer)*4,5.8,dt);continue
 }
 let x,z,v=5.45;
 if(p.team===atk.team){
 let role=p.i,depth=[7,9,9,-7,-10][role];
 x=clamp(focus.x*p.dir+depth*fieldScale,-21*fieldScale,(role<3?22:13)*fieldScale)*p.dir;
 z=[0,-9,9,-5,5][role]*p.dir*fieldScale+Math.sin(timer*1.4+p.i)*1.8;
 if(Math.hypot(x-focus.x,z-focus.z)<5)z+=z>0?4:-4;
 v=6.7
 }else if(p===chase||(!online&&!p.team&&chase===active&&p===nearest(0,focus,active)&&dist(active,focus)>6)){
 x=focus.x;z=focus.z;v=online?6.25:p.team?6.4:6.1
 }else{
 let opponent=players[(1-p.team)*6+p.i];
 x=clamp(opponent.x*p.dir-3,-23*fieldScale,6)*p.dir;z=opponent.z*.78;
 if(opponent===atk){x=clamp(focus.x*p.dir-5,-23*fieldScale,8)*p.dir;z=focus.z*.65}
 }
 walk(p,x,z,p.cd>0?2:v,dt);
 }
 if(flight){if(flight.q&&(squad||flight.q===fixed)){flight.x=flight.q.x;flight.z=flight.q.z}fly(dt);return}
 if(!owner.goal&&age>1.2){
 let def=nearest(1-owner.team,owner);
 if(dist(def,owner)<1.35&&def.cd<=0){
 def.cd=1.05;if(Math.random()<((driver(def)||def===active||online&&def===peerActive)?.30:.64)){get(def);sound('check')}
 }}
}

const screenBall=new V();
function locateBall(){
 const el=$('ballEdge');screenBall.copy(ball.position).project(camera);
 let x=screenBall.x,y=-screenBall.y;
 if(screenBall.z>1){x=-x;y=Math.abs(y)+1}
 const edge=Math.max(Math.abs(x),Math.abs(y));
 if(edge<.94||!Number.isFinite(edge)){el.hidden=true;return}
 el.hidden=false;el.style.left=(50+45*x/edge)+'%';el.style.top=(50+40*y/edge)+'%';
 el.style.transform='translate(-50%,-50%) rotate('+Math.atan2(y,x)+'rad)'
}
function draw(dt){
 if(!swipe){
 holdLook-=dt;
 if(holdLook<0){
 const decay=Math.exp(-dt*5.5);
 yaw*=decay;lift*=decay;panX*=decay;panZ*=decay;
 if(Math.abs(yaw)<.001)yaw=0
 }}

 const focus=owner||ball.position,opening=mode==='intro',ratio=camera.aspect;
 let span=clamp(40/ratio,25,48),ahead=ratio<1?4:5;
 let tx=opening?3:clamp(focus.x+(owner?owner.dir:flight.p.dir)*ahead,-keeperX,keeperX),tz=opening?1:clamp(focus.z*.8,-11*fieldScale,11*fieldScale);
 const personal=!opening&&keeperCamera();
 if(personal){tx=watching?players[5].x:active.x;tz=watching?0:active.z}
 else if(fixed&&!opening){tx=active.x;tz=active.z}
 const onGoal=!!(active.goal||watching);
 if(onGoal!==lastKeeper){camX=tx;camZ=tz;lastKeeper=onGoal;centerCamera()}
 camX=mix(camX,tx,1-Math.exp(-dt*6));camZ=mix(camZ,tz,1-Math.exp(-dt*6));
 if(opening){camera.position.set(-4,9,13);camera.lookAt(-2,0,0)}
 else if(personal){
 const keeperView=watching||active?.goal;
 const retreat=keeperView?13:ratio>1?13.4:17.5,forward=keeperView?4:3;
 const dirX=Math.cos(yaw),dirZ=Math.sin(yaw),cz=keeperView?0:camZ;
 camera.position.set(camX-retreat*dirX,(keeperView?10:ratio>1?11.5:14)+lift,cz-retreat*dirZ);
 camera.lookAt(camX+forward*dirX,1.1,cz+forward*dirZ)
 }
 else{camX+=panX*dt*5;camZ+=panZ*dt*5;camera.position.set(camX,span*(ratio<1?1.04:.85),camZ+span*(ratio<1?.48:.79));camera.lookAt(camX,0,camZ)}
 for(let p of players){
 if(p.out)continue;
 let swing=Math.sin(p.phase);
 const blend=side==='guest'&&p===active?1-Math.exp(-dt*30):1;
 p.viewX=mix(p.viewX??p.x,p.x,blend);p.viewZ=mix(p.viewZ??p.z,p.z,blend);
 p.g.position.set(p.viewX,.04*Math.abs(swing),p.viewZ);p.legs[0].rotation.x=swing*.65;p.legs[1].rotation.x=-swing*.65;p.body.rotation.x=p===owner&&charge>=0?-.32:.06;
 const hit=Math.sin(pi*p.punch/.42);
 p.arm.position.set(-.38+.27*hit,1.12+.18*hit,-.08+.46*hit);
 p.arm.scale.z=1+hit*.65;p.body.rotation.y=hit*.36;
 p.stick.rotation.z=p.stun>0?-.85:0;
 p.body.rotation.z=p.stun>0?-.22:p===active&&p.goal&&saveTime>0?-.44:0;
 p.stick.rotation.x=p===owner&&charge>=0?-.85*Math.min(1,charge*3):Math.sin(p.swingTime/.35*pi)*1.32;p.shadow.position.set(p.viewX-.26,.022,p.viewZ+.28)
 }
 if(owner){ball.position.set(.87,.86,.04);owner.stick.localToWorld(ball.position)}
 spot.position.set(ball.position.x,.025,ball.position.z);
 aimSpot.visible=!!(active?.goal&&flight?.shot&&flight.p.team&&!freeze);
 if(aimSpot.visible)aimSpot.position.set(-keeperX+.5,.05,flight.z);
 marker.position.set(active.x,.05,active.z);arrow.position.set(active.x,3.32,active.z);
 guide.visible=target.visible=!!owner&&!owner.team&&(!owner.goal||owner===active)&&!opening&&charge<0;
 
 if(target.visible){let q=!squad&&(fixed||active.goal)&&active!==owner?active:receiver(owner);target.position.set(q.x,.04,q.z);guide.position.set((owner.x+q.x)/2,.035,(owner.z+q.z)/2);guide.rotation.y=-Math.atan2(q.z-owner.z,q.x-owner.x);guide.scale.set(Math.max(.01,dist(owner,q)-1.76),.20,1)}
 const pan=1-1/overview.zoom;
 const cx=clamp(camX*pan*1.55,-40*pan,40*pan),cz=clamp(camZ*pan*2,-22.5*pan,22.5*pan);
 overview.position.set(cx+panX,60,45+cz+panZ);
 const size=!opening&&ratio>1?1.18:1;
 for(const p of players)p.g.scale.setScalar(size);
 ball.scale.setScalar(.23*size);arrow.position.y=3.45*size;
 homeNet.visible=!personal||camera.position.x>-goalX||camX<-goalX;
 awayNet.visible=!personal||camera.position.x<goalX||camX>goalX;
 scene.fog=personal?haze:null;scene.background.setHex(personal?0x94ccec:0x07172c);
 $('hud').classList.toggle('rear',personal);
 renderer.render(scene,!opening&&ratio>1&&!personal?overview:camera);
 if(mode!=='play')return;
 if(personal&&owner!==active)locateBall();else $('ballEdge').hidden=true;
 const layoutChanged=layoutMode!==currentLayout();if(layoutChanged)useLayout(currentLayout());
 let attack=(owner||flight.p).team===0;
 function label(id,s){if($(id).textContent!==s)$(id).textContent=s}
 const manual=online?active.goal:!!fixed?.goal;const off=(!!fixed||manual)&&attack&&owner!==active;
 $('rightPunch').hidden=$('punch').hidden=active.goal;$('rightPunch').disabled=$('punch').disabled=punchCD>0;
 label('punch',punchCD>0?punchCD.toFixed(1)+'s':'パンチ');label('rightPunch',$('punch').textContent);
 $('check').hidden=attack||active.goal; $('shot').hidden=off||!attack;
 $('pass').hidden=!!fixed&&!attack;
 $('beat').hidden=!attack||off;$('beat').disabled=beatCD>0;
 $('gk').hidden=attack&&!manual;
 label('gk',manual?'戻る':'GK');
 $('gk').classList.toggle('manual',manual);
 label('beat',beatCD>0?beatCD.toFixed(1)+'s':'はじく');
 label('pass',off?'パス要求':attack?'パス':'選手切替');label('shot','シュート');
 $('run').hidden=!!active?.goal;
 $('shot').disabled=false;
 if(active?.goal){
  $('shot').hidden=attack;$('shot').disabled=saveWait>0;$('pass').hidden=attack?!owner:manual;$('beat').hidden=true;
  label('shot','セーブ');label('pass',!attack?'選手切替':owner===active?'パス':'パス要求')
 }
 if(squad){$('pass').hidden=owner!==active;$('gk').hidden=!manual&&(attack||otherKeeper)}
 if(holdingKeeper()){$('gk').hidden=true;$('pass').hidden=false;$('pass').classList.remove('omitted')}
 if(layoutChanged)for(const id of controls)scaleControl(id);
 $('shot').style.background=charge>=0?'linear-gradient(to top,#82b90f '+Math.min(100,charge*122)+'%,#082337bb 0)':'';
 $('run').style.borderColor=stamina<.15?'#ff8048':'#ffffff85';$('run').style.background='linear-gradient(to top,#137d88aa '+Math.round(stamina*100)+'%,#03152e75 0)';label('tally',score.join(' − '));let n=Math.ceil(left);label('clock', (clearTime>0?'自陣 ':'攻撃 ')+Math.ceil(clearTime||attackTime));$('clock').classList.toggle('warn',(clearTime||attackTime)<=5);label('time',(ot?'OT'+ot+' ':'')+String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0'));

 if(ratio>1&&!fixed&&!personal)return;map.clearRect(0,0,142,76);map.fillStyle='#fff6';map.fillRect(70,0,1,76);
 for(let p of players){if(p.out)continue;map.fillStyle=p===active?'#d5ff43':cssColor(kits[p.team].main);map.beginPath();map.arc(71+p.x*2.15/fieldScale,38+p.z*2/fieldScale,p===active?3.7:2.6,0,pi*2);map.fill();map.lineWidth=.85;map.strokeStyle=cssColor(kits[p.team].ink);map.stroke()}
 if(target.visible){
  map.beginPath();map.arc(71+target.position.x*2.15/fieldScale,38+target.position.z*2/fieldScale,5,0,pi*2);map.strokeStyle='white';map.lineWidth=1.6;map.stroke()
 }
 map.fillStyle='white';map.fillRect(69+focus.x*2.15/fieldScale,33+focus.z*2/fieldScale,4,4)
}
let watching=false,editing=false,grab=null,positions={},savedPositions={};
const controls=['stick','pass','shot','beat','run','check','punch','rightPunch','watch','gk','view','pause'];
const layoutKey=()=>innerWidth>innerHeight?'sixes-layout-wide':'sixes-layout-tall';
let selectedControl='pass';
function selectControl(id){
 selectedControl=id;
 for(const k of controls)$(k).classList.toggle('chosen',editing&&k===id);
 const percent=positions.sizes?.[id]||100;
 $('whichControl').textContent=({pause:'一時停止',stick:'移動',punch:'左パンチ',rightPunch:'右パンチ'})[id]||$(id).textContent;
 $('controlSize').value=percent;$('controlRatio').textContent=percent+'%';
 $('showControl').disabled=id==='pause';
 $('showControl').textContent=positions.hidden?.includes(id)?'表示':'隠す'
}
function scaleControl(id){
 const el=$(id),scale=(positions.sizes?.[id]||100)/100;
 el.style.scale=scale===1?'':String(scale);
 el.style.translate='';
 if(scale<=1||!el.offsetWidth)return;
 const box=el.getBoundingClientRect(),x=Math.max(0,3-box.left)+Math.min(0,innerWidth-3-box.right),y=Math.max(0,3-box.top)+Math.min(0,innerHeight-3-box.bottom);
 if(x||y)el.style.translate=x+'px '+y+'px'
}
$('controlSize').oninput=()=>{
 const value=+$('controlSize').value;
 (positions.sizes??={})[selectedControl]=value;
 $('controlRatio').textContent=value+'%';scaleControl(selectedControl)
};
$('showControl').onclick=()=>{
 const hidden=new Set(positions.hidden);
 if(hidden.has(selectedControl))hidden.delete(selectedControl);else hidden.add(selectedControl);
 positions.hidden=[...hidden];$(selectedControl).classList.toggle('omitted',hidden.has(selectedControl));selectControl(selectedControl)
};
let axis='',layoutMode='atk',layouts={};
function currentLayout(){return active?.goal?'goal':(owner||flight?.p)?.team?'def':'atk'}
function useLayout(key){
 layoutMode=key;positions=layouts[key];applyPositions()
}
function previewLayout(key){
 if(grab)return;
 useLayout(key);
 const defense=key==='def',goal=key==='goal';
 for(const k of ['atk','def','goal'])$(k+'Layout').classList.toggle('lit',k===key);
 for(const id of controls){
  const el=$(id);el.disabled=false;
  el.hidden=(goal?['beat','check','punch','rightPunch','run']:defense?['beat','shot']:['check','gk']).includes(id)
 }

 $('rightPunch').textContent=$('punch').textContent='パンチ';$('gk').textContent=goal?'戻る':'GK';
 $('pass').textContent=defense?'選手切替':'パス';$('shot').textContent=goal?'セーブ':'シュート';$('beat').textContent='はじく';
 for(const id of controls)scaleControl(id);selectControl('pass')
}
for(const k of ['atk','def','goal'])$(k+'Layout').onclick=()=>previewLayout(k);
function place(el,point){
 if(!point){for(const k of ['left','right','top','bottom'])el.style[k]='';return}
 const [x,y]=point;
 el.style.left='clamp(max(4px,env(safe-area-inset-left)), calc('+x*100+'% - '+(el.id==='stick'?'var(--d)*.5':el.classList.contains('act')?'var(--buttons)*.3':'32px')+'), calc(100% - '+(el.id==='stick'?'var(--d)':el.classList.contains('act')?'var(--buttons)*.6':'64px')+' - max(4px,env(safe-area-inset-right))))';
 el.style.top='clamp(max(4px,env(safe-area-inset-top)), calc('+y*100+'% - '+(el.id==='stick'?'var(--d)*.5':el.classList.contains('act')?'var(--buttons)*.3':'22px')+'), calc(100% - '+(el.id==='stick'?'var(--d)':el.classList.contains('act')?'var(--buttons)*.6':'44px')+' - max(4px,env(safe-area-inset-bottom))))';
 el.style.bottom='auto';el.style.right='auto'
}
function applyPositions(){
 for(const id of controls){
  place($(id),positions[id]);scaleControl(id);
  $(id).classList.toggle('omitted',!!positions.hidden?.includes(id))
 }
}
function loadPositions(){
 axis=layoutKey();layouts={};
 try{const legacy=Number(localStorage.getItem('sixes-button-size'));if(legacy>=100&&legacy<=150)$('hud').style.setProperty('--size',legacy/100)}catch{}
 for(const k of ['atk','def','goal']){
  const pos=layouts[k]={};
  try{
   const raw=JSON.parse(localStorage.getItem(axis+'-'+k)||localStorage.getItem(axis)||'{}');
   pos.sizes={};
   for(const id of controls)if(Number.isFinite(raw.sizes?.[id]))pos.sizes[id]=clamp(raw.sizes[id],70,150);
   if(Array.isArray(raw.hidden))pos.hidden=raw.hidden.filter(id=>controls.includes(id));
   for(const id of controls)if(Array.isArray(raw[id])&&raw[id].length===2&&raw[id].every(Number.isFinite))pos[id]=raw[id]
  }catch{}
 }
 useLayout(currentLayout())
}
function finishLayout(save){
 if(!editing)return;
 grab?.el.classList.remove('picked');editing=false;grab=null;$('layoutBar').hidden=true;$('hud').classList.remove('edit');
 if(save){try{for(const k in layouts)localStorage.setItem(axis+'-'+k,JSON.stringify(layouts[k]))}catch{}}
 else layouts=savedPositions;
 previewLayout(currentLayout());
 $('menu').hidden=false;$('hud').classList.add('preview');$('menu').classList.add('paused')
}
$('arrange').onclick=()=>{
 settingsTab(false);editing=true;grab=null;savedPositions=JSON.parse(JSON.stringify(layouts));$('menu').hidden=true;$('layoutBar').hidden=false;
 $('hud').classList.remove('preview');$('hud').classList.add('edit');previewLayout(currentLayout())
};
$('defaults').onclick=()=>{layouts[layoutMode]=positions={};applyPositions();selectControl(selectedControl)};
$('undoLayout').onclick=()=>finishLayout(false);
$('keepLayout').onclick=()=>finishLayout(true);
const hud=$('hud');
hud.addEventListener('click',e=>{if(editing){e.preventDefault();e.stopImmediatePropagation()}},true);
hud.addEventListener('pointerdown',e=>{
 if(!editing)return;
 e.preventDefault();e.stopImmediatePropagation();
 const el=e.target.closest('button,#stick');
 if(!el||!controls.includes(el.id)||grab)return;
 selectControl(el.id);const r=el.getBoundingClientRect();
 grab={el,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,dx:r.left+r.width/2-e.clientX,dy:r.top+r.height/2-e.clientY,old:positions[el.id]};
 el.setPointerCapture(e.pointerId);el.classList.add('picked')
},true);
hud.addEventListener('pointermove',e=>{
 if(!editing||grab?.id!==e.pointerId)return;
 e.stopImmediatePropagation();const {el,dx,dy}=grab;
 if(el.id==='pause')return;
 if(!grab.moved&&Math.hypot(e.clientX-grab.x,e.clientY-grab.y)<9)return;
 grab.moved=true;
 positions[el.id]=[clamp((e.clientX+dx)/innerWidth,0,1),clamp((e.clientY+dy)/innerHeight,0,1)];
 place(el,positions[el.id]);scaleControl(el.id)
},true);
function drop(e){
 if(!editing||grab?.id!==e.pointerId)return;
 e.stopImmediatePropagation();const {el,old,moved}=grab;grab=null;el.classList.remove('picked');
 const r=el.getBoundingClientRect();
 if(!moved)return;
 if(e.type!=='pointerup'||[...controls,'score'].some(id=>{
  const q=$(id).getBoundingClientRect();if(!q.width||id===el.id)return false;
  return Math.min(r.right,q.right)-Math.max(r.left,q.left)>.27*Math.min(r.width,q.width)&&Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>.27*Math.min(r.height,q.height)
 })){positions[el.id]=old;place(el,old);scaleControl(el.id);el.animate([{opacity:.2},{opacity:1}],260)}
}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])hud.addEventListener(ev,drop,true);
function watchGoal(on){
 centerCamera();watching=on;$('watch').textContent=on?'選手視点':'GK視点';$('watch').classList.toggle('lit',on);
 if(active){camX=on?players[5].x:active.x;camZ=on?0:active.z}
}
$('watch').onclick=()=>{watchGoal(!watching);sound('switch',false)};
function settingsTab(audioTab){
 $('audioPane').hidden=!audioTab;$('gamePane').hidden=audioTab;
 $('tabAudio').classList.toggle('lit',audioTab);$('tabGame').classList.toggle('lit',!audioTab);volumes()
}
$('tabGame').onclick=()=>settingsTab(false);$('tabAudio').onclick=()=>settingsTab(true);
loadPositions();settingsTab(false);

function clear(){centerCamera();keys={};joy=[0,0];finger=null;charge=-1;sprint=false;$('knob').style.transform='';for(let b of document.querySelectorAll('.act')){b.classList.remove('on');delete b.dataset.id}}
for(const [id,key] of [['swipeDir','sixes-camera-direction'],['size','sixes-camera-sensitivity']]){
 const el=$(id);
 try{const v=localStorage.getItem(key);if(v!==null&&(id==='size'||['-1','1'].includes(v)))el.value=v}catch{}
 el.oninput=()=>{$('percent').textContent=$('size').value+'%';try{localStorage.setItem(key,el.value)}catch{}};
 el.oninput()
}
function menu(m){
 if(editing)finishLayout(false);
 settingsTab(false);if(m!=='pause')watchGoal(false);
 $('confirmHome').close();$('selectScreen').hidden=true;$('duel').hidden=m!=='intro';$('leave').hidden=m==='intro';$('play').disabled=online&&m==='end'&&side==='guest';
 
 if(online&&m==='pause'&&mode==='play'){tx(['pause']);rRun=false;rCharge=-1;rxInput=[0,0]}

 if(squad&&m==='pause')for(const c of pilots){c.run=false;c.charge=-1;c.stick=[0,0]}
 mode=m;volumes();if(m!=='pause'){beatIndex=0;beatAt=(audio?.currentTime||0)+(m==='end'?1.5:.05)}
 if(m==='end'){sound('end',false);sound(score[0]>score[1]?'victory':'defeat',false)}clear();$('menu').hidden=false;$('hud').hidden=true;
 let end=m==='end',paused=m==='pause';
 $(end?'card':'menu').append($('leave'));
 $('menu').classList.toggle('paused',paused);
 $('hud').classList.toggle('preview',paused);
 if(paused){$('hud').hidden=false;previewLayout(currentLayout())}
 $('cap').textContent=end?'FULL TIME':paused?'TIME OUT':'LACROSSE　 /　 SIXES';
 $('title').innerHTML=end?(score[0]===score[1]?'DRAW':score[0]>score[1]?'YOU WIN':'YOU LOSE')+'<br><em>'+score.join(' – ')+'</em>':paused?'PAUSE':'ONE SHOT<br><em>SIXES</em>';
 $('play').textContent=(end?'REMATCH':paused?'試合に戻る':'プレイ')+(m==='intro'?'':'　 →');
 if(end&&ot)$('cap').textContent='FULL TIME　/　OT '+ot;
 if(online&&end&&side==='host')sendState();
 if(online&&end&&side==='guest')$('play').textContent='再戦待ち';
 $('cap').hidden=m==='intro';$('homeMusic').hidden=m!=='intro';musicLabel()
}
let friendSelection=false;
function updateSelection(){
 const four=friendSelection&&$('format').value==='4';
 const labels=document.querySelectorAll('.teamCard small');
 labels[0].textContent=four?'A':'自分';labels[1].textContent=four?'B':'対戦相手（CPU）';
 $('opponent').setAttribute('aria-label',labels[1].textContent);
 const single=friendSelection&&$('format').value!=='4';
 $('selectScreen').classList.toggle('vsFriend',single);
 wear(schoolIds[0],single?(schoolIds[0]+1)%schools.length:schoolIds[1])
}
$('format').onchange=updateSelection;
function openTeams(friend){
 friendSelection=friend;unlock();$('menu').hidden=true;$('selectScreen').hidden=false;
 const formats=$('format'),last=formats.value||'6';
 const count=friend?'2人用':'1人用';
 formats.replaceChildren(new Option(count+' ｜ 6対6','6'),new Option(count+' ｜ 2対2','2'));
 if(friend)formats.add(new Option('4人用 ｜ 2対2','4'));
 formats.value=!friend&&last==='4'?'2':last;
 $('startMatch').textContent=friend?'対戦ルームへ　→':'試合開始　→';
 updateSelection()
}
for(const b of document.querySelectorAll('[data-pick]'))b.onclick=()=>{
 const sel=$(b.dataset.pick);sel.selectedIndex=(sel.selectedIndex+Number(b.dataset.dir)+schools.length)%schools.length;sel.onchange()
};
$('backHome').onclick=()=>{wear(...schoolIds);menu('intro')};
$('startMatch').onclick=()=>{
 $('selectScreen').hidden=true;
 if(friendSelection){$('local').hidden=false;networkPanel()}
 else startGame()
};
$('play').onclick=()=>{if(mode==='intro'&&!online)openTeams(false);else startGame()};
function startGame(){
 if(online&&mode==='end'&&side==='host'){rRun=false;rxInput=[0,0];tx(['again']);rStamina=1;rBeat=rPunch=0}
 if(online&&mode==='pause')tx(['resume']);

 unlock();if(editing)finishLayout(false);const restart=mode!=='pause';
 if(mode!=='pause'){if(online)fixed=null;ot=0;setFormat($('format').value!=='6');if(!online)wear(...schoolIds);score=[0,0];left=120;$('time').textContent='02:00';$('tally').textContent='0 − 0';stamina=1;timer=0;reset(0);}
 mode='play';$('hud').classList.remove('preview');$('menu').hidden=true;$('hud').hidden=false;fitField();volumes();if(restart){beatIndex=0;beatAt=0;sound('whistle',false)}
};
$('map').onpointerdown=e=>{
 if(online||mode!=='play'||freeze||holdingKeeper())return;
 let r=$('map').getBoundingClientRect(),x=((e.clientX-r.left)/r.width*142-71)*fieldScale/2.15,z=((e.clientY-r.top)/r.height*76-38)*fieldScale/2;
 if(closeView||watching){x=-((e.clientY-r.top)/r.height*142-71)*fieldScale/2.15;z=((e.clientX-r.left)/r.width*76-38)*fieldScale/2}
 let p=players.slice(0,6).filter(p=>!p.out).sort((a,b)=>dist(a,{x,z})-dist(b,{x,z}))[0];if(dist(p,{x,z})>7)return;
 if(watching)watchGoal(false);charge=-1;$('player').value=String(p.i);$('player').onchange();
};
let priorPlayer='-1';
$('gk').onclick=()=>{
 if(mode!=='play'||freeze||holdingKeeper())return;
 watchGoal(false);clear();
 if(online){
  if(squad){if(side==='host')squadAction(pilots[0],'gk',true);else tx(['i',0,0,'gk',true]);return}
  if(side==='guest'){tx(['gk',!active.goal]);return}
  fixed=fixed?.goal?null:players[5];const a=owner||flight.q||flight.p;
  active=fixed||(!a.team&&!a.goal?a:nearest(0,a));camX=active.x;camZ=active.z;return
 }
 if(fixed?.goal)$('player').value=players[+priorPlayer]?.out?'-1':priorPlayer;
 else{priorPlayer=$('player').value;$('player').value='5'}
 $('player').onchange(true);
 camX=active.x;camZ=active.z
};
$('pause').onclick=()=>menu('pause');
window.onblur=()=>{if(mode==='play')menu('pause')};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')menu('pause')});
function drag(e){
 if(e.pointerId!==finger)return;
 const r=$('stick').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2,b=r.width*.33,l=Math.max(b,Math.hypot(x,z)),travel=$('stick').offsetWidth*.33;
 joy=[x/l,z/l];if(performance.now()-lastSent>15)sendStick(performance.now());$('knob').style.transform='translate('+x*travel/l+'px,'+z*travel/l+'px)'
}
function releaseStick(e){if(e.pointerId===finger){finger=null;joy=[0,0];sendStick(performance.now());$('knob').style.transform=''}}
$('stick').onpointerdown=e=>{if(finger!==null)return;finger=e.pointerId;try{$('stick').setPointerCapture(finger)}catch{}drag(e)};
// GKボタンなどで入力がリセットされても、指を置いたままなら操作を引き継ぐ
$('stick').onpointermove=e=>{if(finger===null&&$('stick').hasPointerCapture(e.pointerId))finger=e.pointerId;drag(e)};
$('stick').onpointerup=$('stick').onpointercancel=$('stick').onlostpointercapture=releaseStick;
for(let b of document.querySelectorAll('.act')){
 b.onpointerdown=e=>{if(b.dataset.id)return;b.dataset.id=e.pointerId;if(b.id==='shot')b.startX=owner===active&&!active.goal?e.clientX:null;b.setPointerCapture(e.pointerId);b.classList.add('on');action(b.id,true)};
 function tryFake(e){
  if(b.id!=='shot'||b.startX==null||+b.dataset.id!==e.pointerId||Math.abs(e.clientX-b.startX)<26)return false;
  b.startX=null;delete b.dataset.id;b.classList.remove('on');action('fake',true);return true
 }
 b.onpointermove=tryFake;
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{if(+b.dataset.id!==e.pointerId||e.type==='pointerup'&&tryFake(e))return;delete b.dataset.id;b.classList.remove('on');if(e.type!=='pointerup'&&b.id==='shot'){charge=-1;if(squad&&side==='host')pilots[0].charge=-1;if(online&&side==='guest')tx(['i',...input(),'cancel',false])}else action(b.id,false)}
}
oncontextmenu=e=>e.preventDefault();
window.onkeydown=window.onkeyup=e=>{
 let k=e.key.toLowerCase(),down=e.type==='keydown';if(e.repeat)return;
 if(down&&k==='escape'&&!$('selectScreen').hidden){$('backHome').click();return}
 if(down&&k==='escape'&&mode==='play'){menu('pause');return}
 if(mode!=='play')return;keys[k]=down;if(k==='u')action('punch',down);if(k==='i')action('check',down);if(k==='l')action('beat',down);if(k==='j'||k==='k')action(k==='j'?'pass':'shot',down)
};
// 滑らかさ最優先: 解像度は重い時だけ下げ、一度下げたらその端末では上げ直さない（上げ下げの繰り返しで引っかかるため）
try{localStorage.removeItem('sixes-quality')}catch{}
const floorQ=Math.min(touchDevice?1.25:1.5,devicePixelRatio||1);
let quality=Math.min(touchDevice?1.5:1.75,Math.max(floorQ,devicePixelRatio||1)),frameAvg=17,qualityAt=0,slowFrames=0,calmFor=0,lowered=false,warm=0;
function tuneResolution(dt,now){
 if(mode!=='play'||dt>.25)return;
 warm+=dt;if(warm<3)return;
 const ms=1000*dt;frameAvg+=.08*(ms-frameAvg);if(ms>24)slowFrames++;
 calmFor=frameAvg<17.2&&ms<20?calmFor+dt:0;
 if(now-qualityAt<1500)return;
 const top=Math.min(touchDevice?1.5:2,devicePixelRatio||1);
 let next=quality;
 if(slowFrames>4||frameAvg>19.5){next=Math.max(floorQ,quality-.25);lowered=true}
 else if(!lowered&&calmFor>10&&quality<top){next=Math.min(top,quality+.25);calmFor=0}
 slowFrames=0;
 qualityAt=now;
 if(next!==quality){quality=next;renderer.setPixelRatio(Math.min(quality,devicePixelRatio))}
}
function resize(){if(layoutKey()!==axis){if(editing)finishLayout(false);loadPositions()}camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(quality,devicePixelRatio));renderer.setSize(innerWidth,innerHeight);if(mode==="play")fitField();applyPositions()}
for(const name of ['gesturestart','gesturechange','gestureend','dblclick']){
 document.addEventListener(name,e=>{if(mode==='play')e.preventDefault()},{passive:false});
}
if(location.protocol==='https:'||location.hostname==='localhost'){
 navigator.serviceWorker?.register('./sw.js').catch(()=>{});
}
window.visualViewport?.addEventListener('resize',resize);
import QRCode from 'qrcode';
import jsQR from 'jsqr';
let side='',peer,channel,stream,seq=0,clockNet=0,peerActive,rxInput=[0,0],rRun=false,rCharge=-1,rStamina=1,rLock=0,rBeat=0,rPunch=0,online=false;
const statusLine=t=>$('netStatus').textContent=t;
function stopCamera(){seq++;$('scan').textContent='QR読取';$('scanVideo').srcObject=null;stream?.getTracks().forEach(t=>t.stop());stream=null;$('scanVideo').hidden=true}
import {Peer} from 'peerjs';
let roomPeer=null,roomLink=null;
let waiting=false,duoIds=null;
function waitRoom(pin){
 if(!waiting){waiting=true;beatIndex=beatAt=0}
 $('lobby').classList.add('waiting');$('choices').hidden=$('exchange').hidden=$('method').hidden=true;
 $('room').hidden=false;$('number').textContent=pin;$('launchGame').hidden=side!=='host'
}
function endWait(){
 waiting=false;duoIds=null;$('lobby').classList.remove('waiting');$('launchGame').disabled=true
}
function showSeats(ids,slots,n){
 $('seats').hidden=false;
 const total=squad?4:2,count=slots.filter(Boolean).length,ready=count===total;
 $('attendance').textContent=count+' / '+total;
 for(let t=0;t<2;t++){
  const b=$('seat'+t),mine=n>=0&&(n>>1)===t,school=schools[ids[t]];
  const places=squad?[t*2,t*2+1]:[t*2];
  b.replaceChildren();
  const title=document.createElement('strong');
  title.textContent='AB'[t]+'　'+(school?.name||'対戦相手');
  title.style.setProperty('--kit',school?cssColor(school.shirt):'#6486a2');b.append(title);
  for(const i of places){
   const el=document.createElement('span'),icon=document.createElement('i');
   icon.textContent=slots[i]?'●':'＋';el.append(icon);
   el.append(!slots[i]?'参加待ち':i===n?(i?'自分':'自分・ホスト'):i?(squad?'友達 '+i:'友達'):'ホスト');
   el.className=!slots[i]?'empty':i===n?'me':'';b.append(el)
  }
  b.disabled=!squad||side==='host'||mine||places.every(i=>slots[i]);b.classList.toggle('mine',mine);
  b.onclick=()=>tx(['pick',t])
 }
 $('launchGame').disabled=!ready;
 $('waitHint').textContent=n<0?'チームを選択':ready?(side==='host'?'全員そろいました':'ホストの開始待ち'):'友達の参加待ち'
}
function duoWaiting(ids){
 duoIds=ids;
 showSeats(ids,[true,false,ids[1]!=null,false],side==='host'?0:2)
}
function startDuo(ids,format){
 if(online||!waiting)return;
 roomPeer?.disconnect();endWait();$('format').value=format==='2'?'2':'6';
 online=true;$('local').hidden=true;document.body.classList.add('duel');
 wear(...(reverseSide()?[ids[1],ids[0]]:ids));fixed=null;pace=.7;$('hud').classList.remove('fixed');charge=-1;rxInput=[0,0];rRun=false;rStamina=1;rBeat=rPunch=rLock=0;
 startGame()
}
$('launchGame').onclick=()=>{
 if(!waiting||side!=='host'||online||$('launchGame').disabled)return;
 if(squad)publishSeats(true);
 else if(duoIds?.[1]!=null&&channel?.readyState==='open'){
  tx(['start2',duoIds,$('format').value]);startDuo(duoIds,$('format').value)
 }
};
function beginFour(n,ids){
 endWait();seat=n;online=true;pace=.7;otherKeeper=false;peerActive=null;
 $('local').hidden=true;document.body.classList.add('duel');$('hud').classList.add('fixed');
 wear(...(reverseSide()?[ids[1],ids[0]]:ids));startGame()
}
function publishSeats(launch=false){
 const slots=[true,false,false,false];
 for(const l of links)if(l.open&&l.slot>0)slots[l.slot]=true;
 showSeats(schoolIds,slots,0);
 const start=launch&&slots.every(Boolean);
 for(const l of links)if(l.open)l.send(JSON.stringify([start?'start4':'seats',schoolIds,slots,l.slot]));
 if(start){roomPeer.disconnect();beginFour(0,schoolIds)}
}
function connectFour(service,c,host){
 if(host&&links.length>=3){c.on('open',()=>c.close());return}
 c.slot=-1;links.push(c);
 if(!host)channel={get readyState(){return c.open?'open':'closed'},get bufferedAmount(){return c.dataChannel?.bufferedAmount||0},send:v=>c.send(v),close:()=>c.close()};
 const valid=()=>roomPeer===service&&links.includes(c);
 function drop(){
  if(!valid())return;
  links=links.filter(x=>x!==c);
  if(online&&mode==='end'){netClose();return}
  if(!host||online)netFail('接続が切れました');else publishSeats()
 }
 c.on('close',drop);c.on('error',drop);
 setTimeout(()=>{if(valid()&&!c.open){drop();c.close()}},20000);
 c.on('open',()=>{if(!valid())return;if(host){c.fast=fastLane(c.peerConnection,m=>fastInput(m,c));publishSeats()}else fast=fastLane(c.peerConnection,receiveFast)});
 c.on('data',data=>{
  if(!valid()||typeof data!=='string'||data.length>8000)return;
  let m;try{m=JSON.parse(data)}catch{return}
  if(!Array.isArray(m))return;
  if(!host){
   if(online){receive(m);return}
   if(!Array.isArray(m[1])||m[1].length!==2||!m[1].every(i=>Number.isInteger(i)&&schools[i]))return;
   if(m[0]==='seats'&&m[2]?.length===4){waitRoom($('pin').value.trim());showSeats(m[1],m[2],m[3])}
   if(m[0]==='start4'&&[1,2,3].includes(m[3]))beginFour(m[3],m[1]);
   return
  }
  if(!online){
   if(m[0]!=='pick'||![0,1].includes(m[1]))return;
   const slot=[1,2,3].find(n=>(n>>1)===m[1]&&!links.some(l=>l.slot===n));
   if(slot)c.slot=slot;
   publishSeats();return
  }
  if(m[0]==='pause'||m[0]==='resume'){receive(m);return}
  if(m[0]!=='i'||mode!=='play'||!Number.isFinite(m[1])||!Number.isFinite(m[2]))return;
  if(Number.isFinite(m[5])){if(m[5]<=(c.inSeq||0))return;c.inSeq=m[5]}
  const ctrl=pilots[c.slot],k=(c.slot>=2?-1:1)/Math.max(1,Math.hypot(m[1],m[2]));
  ctrl.stick=[m[1]*k,m[2]*k];
  if(typeof m[3]==='string')squadAction(ctrl,m[3],!!m[4])
 })
}
function roomStart(host){
 unlock();
 const pin=host?String(10000000+crypto.getRandomValues(new Uint32Array(1))[0]%90000000):$('pin').value.trim();
 if(!/^\d{8}$/.test(pin)){statusLine('友達から聞いた8桁の番号を入力してください。');return}
 side=host?'host':'guest';$('choices').hidden=true;$('room').hidden=false;$('number').textContent='';
 statusLine('部屋に接続しています…');
 squad=$('format').value==='4';const id=(squad?'sixes-l4-':'sixes-l2-')+pin;
 const service=roomPeer=new Peer(host?id:'sixes3-guest-'+crypto.getRandomValues(new Uint32Array(3)).join('-'),{secure:true});
 const fail=msg=>{if(service===roomPeer&&!online)netFail(msg)};
 const bind=c=>{
  if(squad&&!online&&roomPeer===service&&c.label==='sixes4'){connectFour(service,c,host);return}
  if(roomPeer!==service||squad||roomLink||c.label!=='sixes3'){c.close();return}
  roomLink=c;
  c.on('open',()=>{
   if(service!==roomPeer)return;
   const adapter={
    get bufferedAmount(){return c.dataChannel?.bufferedAmount||0},
    get readyState(){return c.open?'open':'closed'},
    send:data=>c.send(data),close:()=>c.close()
   };
   c.on('data',data=>adapter.onmessage?.({data}));
   c.on('close',()=>adapter.onclose?.());
   openChannel(adapter);fast=fastLane(c.peerConnection,side==='host'?fastInput:receiveFast)
  });
  c.on('error',()=>{if(roomPeer===service&&c===roomLink)netFail('通信が切れました。部屋を作り直してください。')});
  setTimeout(()=>{if(c===roomLink&&!c.open)fail('直接接続できませんでした。')},20000)
 };
 service.on('error',e=>fail(e.type==='peer-unavailable'?'部屋が見つかりません。番号と作成側の画面を確認してください。':'部屋に接続できません。通信環境を確認するか、コード交換を選んでください。'));
 service.on('connection',c=>{if(host)bind(c);else c.close()});
 service.on('open',()=>{
  if(service!==roomPeer)return;
  if(host){$('number').textContent=pin;waitRoom(pin);if(squad)publishSeats();else duoWaiting([schoolIds[0],null])}
  else{statusLine('友達と接続中…');bind(service.connect(id,{label:squad?'sixes4':'sixes3',serialization:'json',reliable:true}))}
 });
 setTimeout(()=>{if(!waiting&&!service.open&&!roomLink)fail('接続サービスに届きません。通信環境を確認してください。')},15000)
}
$('makeRoom').onclick=()=>roomStart(true);
$('joinRoom').onclick=()=>roomStart(false);
$('alternate').onclick=()=>{
 const alt=$('manual').hidden;
 $('manual').hidden=!alt;$('byNumber').hidden=alt;
 $('alternate').textContent=alt?'部屋番号に戻る':'コード交換・QRで接続';
 statusLine(alt?'相手と接続コードかQRを交換してください。':'8桁の部屋番号を友達に伝えてください。モバイル通信対応・PeerJS Cloud利用')
};

function netClose(){
 fast?.close();fast=null;snaps=[];clockOff=null;netSeq=lastSeq=inSeq=0;
 endWait();links=[];squad=false;seat=0;pilots=[];peerActive=null;seq++;stopCamera();const oldRoom=roomPeer;roomPeer=null;roomLink=null;online=false;side='';
 if(channel){channel.onclose=null;channel.close();channel=null}
 if(peer){peer.onconnectionstatechange=null;peer.close();peer=null}
 oldRoom?.destroy();document.body.classList.remove('duel');
 $('local').hidden=true;$('play').disabled=false;
 fixed=players[Number($('player').value)]||null;pace=Number($('pace').value);$('hud').classList.toggle('fixed',!!fixed);
 clear();setFormat(false);wear(...schoolIds);reset(0);menu('intro')
}
function netFail(t){netClose();$('local').hidden=false;networkPanel();statusLine(t)}
function showMethod(){
 const text=$('noCamera').checked;
 $('exchange').classList.toggle('noQR',text);
 $('method').hidden=false;$('method').textContent=text?'QR・画像で接続する':'カメラなしで接続する';
 $('share').hidden=!navigator.share;
 if(text)statusLine(side==='host'?'① 自分のコードを友達に送り、返ってきたコードを貼って「接続」。':$('outCode').value?'② このコードを部屋を作った人に送り返してください。':'① 部屋を作った人から届いたコードを貼って「接続」。');
 else statusLine(side==='host'?'① 自分のQRを見せたら、相手のQRを読み取ってください。':$('outCode').value?'② このQRを部屋を作った人に見せてください。':'① 相手のQRをカメラか保存した画像で読み取ってください。')
}
$('method').onclick=()=>{stopCamera();$('noCamera').checked=!$('noCamera').checked;showMethod()};
$('share').onclick=async()=>{try{await navigator.share({text:$('outCode').value})}catch(e){if(e.name!=='AbortError')statusLine('コピーして友達に送ってください。')}};
$('photo').onclick=()=>{stopCamera();$('file').click()};
$('file').onchange=async()=>{
 const f=$('file').files[0];if(!f)return;$('file').value='';
 const pc=peer,url=URL.createObjectURL(f);
 try{
  const im=new Image();im.src=url;await im.decode();if(pc!==peer)return;
  const scale=Math.min(1,2000/Math.max(im.width,im.height)),w=Math.round(im.width*scale),h=Math.round(im.height*scale);
  const c=surface(w,h);c.drawImage(im,0,0,w,h);
  const result=jsQR(c.getImageData(0,0,w,h).data,w,h);
  if(!result)throw Error();
  await acceptCode(result.data)
 }catch{if(pc===peer)statusLine('画像を読み取れませんでした。QRの周囲に白い余白を残すか、コードを使ってください。')}
 finally{URL.revokeObjectURL(url)}
};
function networkPanel(){
 $('room').hidden=true;$('byNumber').hidden=false;$('manual').hidden=true;$('alternate').textContent='コード交換・QRで接続';
 $('method').hidden=true;
 $('choices').hidden=false;$('exchange').hidden=true;$('qr').hidden=true;$('scanVideo').hidden=true;
 $('seats').hidden=true;$('alternate').hidden=$('format').value==='4';
 statusLine($('format').selectedOptions[0].textContent+($('alternate').hidden?' ・ 作成者は A':''))
}
$('duel').onclick=()=>openTeams(true);
$('exitNet').onclick=netClose;
function tx(v){
 if(squad&&side==='host'){const data=JSON.stringify(v);for(const l of links)if(l.open)l.send(data);return}
 if(channel?.readyState==='open')channel.send(JSON.stringify(v))}
function openChannel(c){
 channel=c;
 c.onclose=()=>{
  if(c!==channel)return;
  if(side==='host'&&!online&&waiting&&roomPeer){channel=roomLink=null;duoWaiting([schoolIds[0],null]);return}
  if(mode==='end')netClose();else netFail('接続が切れました。もう一度接続してください。')
 };
 c.onmessage=e=>{
  if(c!==channel||typeof e.data!=='string'||e.data.length>8000)return;
  let m;try{m=JSON.parse(e.data)}catch{return}
  if(!Array.isArray(m))return;
  if(online){receive(m);return}
  if(side==='host'&&m[0]==='join2'&&Number.isInteger(m[1])&&schools[m[1]]){
   duoWaiting([schoolIds[0],m[1]]);tx(['wait2',duoIds,$('number').textContent])
  }else if(side==='guest'&&m[0]==='wait2'&&Array.isArray(m[1])&&m[1].length===2&&m[1].every(i=>Number.isInteger(i)&&schools[i])&&/^\d{8}$/.test(m[2])){
   waitRoom(m[2]);duoWaiting(m[1])
  }else if(side==='guest'&&m[0]==='start2'&&duoIds)startDuo(duoIds,m[2])
 };
 c.onopen=()=>{
  if(c!==channel||online)return;
  if(peer&&!fast)fast=fastLane(peer,side==='host'?fastInput:receiveFast);
  stopCamera();
  if(side==='host'){
   if(!waiting){waitRoom(String(10000000+crypto.getRandomValues(new Uint32Array(1))[0]%90000000));duoWaiting([schoolIds[0],null])}
  }else tx(['join2',schoolIds[0]])
 }
 if(c.readyState==='open')c.onopen()
}
async function encodeSignal(desc){
 const buf=await new Response(new Blob([desc.sdp]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer();
 return 'SIX2'+desc.type[0]+btoa(String.fromCharCode(...new Uint8Array(buf)))
}
async function makeCode(){
 const pc=peer;
 await pc.setLocalDescription();
 if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
 const timeout=setTimeout(resolve,3500);
 pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(timeout);resolve()}}});
 if(peer!==pc)return;
 const code=await encodeSignal(pc.localDescription);if(peer!==pc)return;
 $('outCode').value=code;$('codeBox').hidden=false;
 await QRCode.toCanvas($('qr'),code,{scale:8,margin:4,errorCorrectionLevel:'L'});
 $('qr').hidden=false;
 showMethod()
}
async function beginPeer(role){
 unlock();
 try{
 side=role;$('choices').hidden=true;$('exchange').hidden=false;$('codeBox').hidden=true;$('reader').hidden=false;$('inCode').value='';$('outCode').value='';
 peer=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
 const pc=peer;
 pc.onconnectionstatechange=()=>{if(pc===peer&&pc.connectionState==='failed')netFail('直接接続できませんでした。部屋番号で試してください。')};
 showMethod();if(role==='host'){openChannel(pc.createDataChannel('sixes'));statusLine('接続コードを作成中…');await makeCode()}
 else{pc.ondatachannel=e=>openChannel(e.channel);showMethod()}
 }catch{if(side)netFail('接続を準備できません。最新のSafariかChromeで開いてください。')}
}
$('host').onclick=()=>beginPeer('host');$('guest').onclick=()=>beginPeer('guest');
async function acceptCode(code){
 const pc=peer;
 try{
 stopCamera();code=code.replace(/\s+/g,'');let type=side==='host'?'answer':'offer';
 if(!code.startsWith('SIX2'+type[0])||code.length>6000)throw Error();
 const bytes=Uint8Array.from(atob(code.slice(5)),c=>c.charCodeAt(0));
 const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
 let sdp='';for(;;){const {value,done}=await reader.read();if(done)break;sdp+=new TextDecoder().decode(value);if(sdp.length>16000){reader.cancel();throw Error()}}
 if(pc!==peer)return;
 if(!sdp.includes('m=application')||/m=(audio|video)/.test(sdp))throw Error();
 await pc.setRemoteDescription({type,sdp});$('method').hidden=true;$('reader').hidden=true;statusLine('接続中…');
 if(type==='offer')await makeCode();
 else setTimeout(()=>{if(peer===pc&&!online)statusLine('接続待ちです。つながらない場合は部屋番号で試してください。')},12000)
 }catch{if(pc===peer){$('reader').hidden=false;statusLine('相手の接続コードを確認して、もう一度読み取ってください。')}}
}
$('applyCode').onclick=()=>acceptCode($('inCode').value);
$('copyCode').onclick=async()=>{try{await navigator.clipboard.writeText($('outCode').value);$('copyCode').textContent='コピー済み';setTimeout(()=>$('copyCode').textContent='コピー',1600)}catch{$('outCode').select()}};
$('scan').onclick=async()=>{
 if(stream){stopCamera();showMethod();return}
 let n=++seq;
 try{
 const cam=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280}},audio:false});
 if(n!==seq||online||!peer){cam.getTracks().forEach(t=>t.stop());return}
 stream=cam;$('scan').textContent='停止';statusLine('QR全体を枠に入れてください。');const video=$('scanVideo');video.srcObject=cam;video.hidden=false;await video.play();
 const ctx=surface(720,720);setTimeout(()=>{if(stream===cam)statusLine('読み取りにくい場合は「画像から」か「カメラなし」を選べます。')},6500);
 const read=()=>{
 if(stream!==cam)return;
 let w=video.videoWidth,h=video.videoHeight,d=Math.min(w,h);
 if(d){ctx.drawImage(video,(w-d)/2,(h-d)/2,d,d,0,0,720,720);
 const found=jsQR(ctx.getImageData(0,0,720,720).data,720,720,{inversionAttempts:'dontInvert'});
 if(found?.data?.startsWith('SIX2')){acceptCode(found.data);return}}
 setTimeout(read,160)
 };read()
 }catch{if(n!==seq)return;stopCamera();$('noCamera').checked=true;showMethod();statusLine('カメラを使えないため、コード交換に切り替えました。')}
};
function rivalAction(id,down){
 if(id==='fake'){if(rCharge>=0)fakeShot(peerActive);rCharge=-1;return}
 if(id==='cancel'){rCharge=-1;return}const p=peerActive;if(!p||freeze||mode!=='play')return;
 if(id==='run'){if(down)sound('dash');rRun=down;return}
 if(remoteGK){
 if(!down)return;
 if(id==='shot'&&rWait<=0&&!(owner||flight.p).team){rWait=.9;rSave=.48;p.swingTime=.35;sound('miss')}
 if(id==='pass'&&owner?.team){if(owner===p)send(receiver(p));else send(p)}
 return
 }
 if(!owner||owner.goal||p.goal)return;
 if(owner.team&&owner!==p)return;
 if(id==='punch'&&down&&rPunch<=0&&rCharge<0){
  const q=nearest(0,p);p.punch=.42;rPunch=1.2;kickoff=false;
  if(dist(p,q)<=2){p.g.rotation.y=Math.atan2(q.x-p.x,q.z-p.z);q.stun=.78;q.cd=1.05;q.side=q.z>=p.z?1:-1;sound('punch')}else sound('miss');return
 }
 if(p.stun>0&&down)return;
 if(owner.team){
 if(id==='pass'&&down)send(receiver(p));
 if(id==='shot'){if(down)rCharge=0;else if(rCharge>=0)send(null,.32+.68*Math.min(1,rCharge/.82))}
 if(id==='beat'&&down&&rBeat<=0){const q=nearest(0,p);rBeat=2.2;p.swingTime=.35;
 if(dist(p,q)<=2.9){q.stun=.68;q.cd=1.05;q.swingTime=.35;q.side=q.z>=p.z?1:-1;sound('beat')}else sound('miss')}
 }else if(down){
 if(id==='pass'){peerActive=nearest(1,owner,p);rLock=2}
 if(id==='check'&&p.cd<=0&&age>.65){p.cd=.85;if(dist(p,owner)<2.65){get(p);sound('check')}else sound('miss')}
 }
}
const roundNet=v=>Math.round(v*100)/100;
function sendState(){
 const lane=mode!=='end'&&fast?.readyState==='open'?fast:channel;
 if(!online||side!=='host'||(!squad&&mode!=='end'&&lane.bufferedAmount>1600))return;
 const idx=p=>p?players.indexOf(p):-1;
 const a=players.map(p=>p.out?null:[Math.round(p.x*100),Math.round(p.z*100),Math.round(p.g.rotation.y*100),Math.round((p.phase%(2*pi))*100),Math.round(p.swingTime*100),Math.round(p.punch*100),Math.round(p.stun*100)]);
 const state=['s',a,idx(owner),idx(peerActive),flight?[idx(flight.p),idx(flight.q),flight.shot,roundNet(flight.z)]:null,ball.position.toArray().map(roundNet),score,roundNet(left),roundNet(freeze),roundNet(rStamina),roundNet(rCharge),roundNet(rBeat),roundNet(rPunch),mode,ot,roundNet(attackTime),roundNet(clearTime),small,roundNet(rSave),roundNet(rWait)];
 state[21]=Math.round(performance.now());state[22]=++netSeq;
 if(!squad){lane.send(JSON.stringify(state));return}
 otherKeeper=!!driver(players[5]);
 for(const l of links){
  const ll=mode!=='end'&&l.fast?.readyState==='open'?l.fast:l;
  if(!l.open||(mode!=='end'&&(ll===l?l.dataChannel?.bufferedAmount:ll.bufferedAmount)>1600))continue;
  const c=pilots[l.slot];
  state[3]=idx(c.p);state[9]=roundNet(c.energy);state[10]=roundNet(c.charge);state[11]=roundNet(c.beat);state[12]=roundNet(c.punch);
  state[18]=roundNet(c.save);state[19]=roundNet(c.wait);state[20]=!!driver(players[c.p.team*6+5]);
  ll.send(JSON.stringify(state))
 }
}
function receive(m){
 if(!online||!Array.isArray(m))return;


 if(m[0]==='fx'&&side==='guest'){sound(m[1],false);return}
 if(m[0]==='pause'){if(mode==='play')menu('pause');return}
 if(m[0]==='resume'){if(mode==='pause')$('play').click();return}
 if(m[0]==='again'&&side==='guest'){document.getElementById('play').disabled=false;mode='end';$('play').click();return}
 if(side==='host'){
 if(m[0]==='gk'&&mode==='play'&&!freeze&&owner!==players[11]){
  remoteGK=!!m[1];const p=owner||flight.q||flight.p;
  peerActive=remoteGK?players[11]:p.team&&!p.goal?p:nearest(1,p);
  rRun=false;rCharge=-1;rLock=0;rxInput=[0,0];return
 }
 if(m[0]!=='i'||!Number.isFinite(m[1])||!Number.isFinite(m[2]))return;
 if(Number.isFinite(m[5])){if(m[5]<=inSeq)return;inSeq=m[5]}
 const l=Math.max(1,Math.hypot(m[1],m[2]));rxInput=[-m[1]/l,-m[2]/l];
 if(typeof m[3]==='string')rivalAction(m[3],!!m[4]);
 return
 }
 if(m[0]!=='s'||m[1]?.length!==12)return;
 if(Number.isFinite(m[22])){if(m[22]<=lastSeq)return;lastSeq=m[22]}
 if(small!==!!m[17]){setFormat(!!m[17]);$('format').value=small?'2':'6'}
 ot=m[14];attackTime=m[15];clearTime=m[16];rSave=m[18];saveTime=rSave;saveWait=m[19];
 const flip=reverseSide(),sign=flip?-1:1;
 const idx=n=>n<0?null:players[flip?(n+6)%12:n];
 if(squad){fixed=idx(m[3]);otherKeeper=m[20]}
 const pose=[],timed=Number.isFinite(m[21]);
 for(let i=0;i<12;i++){
 if(!m[1][i])continue;
 const p=idx(i),[x,z,y,phase,swing,punch,stun]=m[1][i].map(v=>v*.01);
 pose[players.indexOf(p)]=[sign*x,sign*z,y+(flip?pi:0)];
 p.phase=phase;p.swingTime=swing;p.punch=punch;p.stun=stun;
 if(timed&&snaps.length>1&&p!==idx(m[3]))continue;
 if(Math.hypot(p.x-sign*x,p.z-sign*z)>3){p.viewX=sign*x;p.viewZ=sign*z}
 p.x=sign*x;p.z=sign*z;p.g.rotation.y=y+(flip?pi:0)
 }
 const wasKeeper=active?.goal;owner=idx(m[2]);active=idx(m[3]);let f=m[4];flight=f?{p:idx(f[0]),q:idx(f[1]),shot:f[2],z:sign*f[3]}:null;
 if(!wasKeeper&&holdingKeeper()){watchGoal(false);centerCamera()}
 if((wasKeeper&&!active.goal)||(watching&&flight?.p===players[5]&&flight.q))leaveKeeper();
 const bp=[sign*m[5][0],m[5][1],sign*m[5][2]];if(!(timed&&snaps.length>1)||m[2]>=0)ball.position.set(...bp);if(timed)remember(m[21],pose,bp);score=flip?[m[6][1],m[6][0]]:m[6];left=m[7];freeze=m[8];stamina=m[9];charge=m[10];beatCD=m[11];punchCD=m[12];
 if(m[13]==='end'&&mode!=='end')menu('end')
}
let lastInput='',lastSent=-500;
function sendStick(now){
 if(!online||side!=='guest'||mode!=='play')return;
 const [x,z]=input().map(roundNet),id=x+','+z;
 if(id===lastInput&&now-lastSent<220)return;
 const quick=fast?.readyState==='open'&&(x||z);
 if((quick?fast:channel).bufferedAmount>1200)return;
 lastInput=id;lastSent=now;++inSeq;if(quick)fast.send(JSON.stringify(['j',x,z,inSeq]));else tx(['i',x,z,0,0,inSeq])
}
function tickPeer(now){
 if(!online||mode!=='play')return;
 if(side==='guest'){smoothGuest(now);if(now-clockNet>=16){clockNet=now;sendStick(now)}return}
 if(now-clockNet<25)return;
 clockNet=now;sendState()
}
// 位置情報は取りこぼしても待たない専用回線で送る（両端で同じ番号の回線を作る）
let fast=null,netSeq=0,lastSeq=0,inSeq=0,snaps=[],clockOff=null,jitter=20;
function fastLane(pc,onmsg){
 try{
  const d=pc.createDataChannel('fast',{negotiated:true,id:101,ordered:false,maxRetransmits:0});
  d.onmessage=e=>{if(typeof e.data!=='string'||e.data.length>8000)return;let m;try{m=JSON.parse(e.data)}catch{return}if(Array.isArray(m))onmsg(m)};
  return d
 }catch{return null}
}
function receiveFast(m){if(online&&side==='guest'&&m[0]==='s')receive(m)}
function fastInput(m,link){
 if(!online||side!=='host'||mode!=='play'||m[0]!=='j'||!Number.isFinite(m[1])||!Number.isFinite(m[2])||!Number.isFinite(m[3]))return;
 if(link){if(m[3]<=(link.inSeq||0))return;link.inSeq=m[3];const k=(link.slot>=2?-1:1)/Math.max(1,Math.hypot(m[1],m[2]));pilots[link.slot].stick=[m[1]*k,m[2]*k];return}
 if(m[3]<=inSeq)return;inSeq=m[3];const l=Math.max(1,Math.hypot(m[1],m[2]));rxInput=[-m[1]/l,-m[2]/l]
}
// ゲスト: 少し前の時点を2つの状態の間で補間して描く
function remember(t,pose,b){
 const o=performance.now()-t;
 if(clockOff==null||o<clockOff)clockOff=o;else clockOff+=(o-clockOff)*.005;
 jitter+=(Math.min(200,o-clockOff)-jitter)*.05;
 snaps.push({t,pose,b});if(snaps.length>16)snaps.shift()
}
function smoothGuest(now){
 if(snaps.length<2||clockOff==null)return;
 const at=now-clockOff-clamp(35+jitter*1.6,50,170);
 let i=snaps.length-2;while(i>0&&snaps[i].t>at)i--;
 const a=snaps[i],b=snaps[i+1],k=clamp((at-a.t)/Math.max(1,b.t-a.t),0,1);
 for(let j=0;j<12;j++){
  const p=players[j],u=a.pose[j],v=b.pose[j];
  if(!u||!v||p===active||p.out)continue;
  if(Math.hypot(u[0]-v[0],u[1]-v[1])>3){p.x=v[0];p.z=v[1];p.viewX=v[0];p.viewZ=v[1];p.g.rotation.y=v[2];continue}
  p.x=u[0]+(v[0]-u[0])*k;p.z=u[1]+(v[1]-u[1])*k;
  let d=v[2]-u[2];d-=Math.round(d/(2*pi))*2*pi;p.g.rotation.y=u[2]+d*k
 }
 if(!owner&&a.b&&b.b)ball.position.set(a.b[0]+(b.b[0]-a.b[0])*k,a.b[1]+(b.b[1]-a.b[1])*k,a.b[2]+(b.b[2]-a.b[2])*k)
}
$('leave').onclick=()=>{
 if(mode==='end'){netClose();return}
 $('exitHint').textContent=online?'対戦を終了します。相手との接続も切れます。':'現在の試合は終了します。';
 $('confirmHome').showModal()
};
$('stay').onclick=()=>$('confirmHome').close();
$('quit').onclick=netClose;

window.onresize=resize;chooseTeams();resize();reset(0);menu('intro');
wakeMusic();
document.addEventListener('visibilitychange',wakeMusic);
window.addEventListener('pageshow',wakeMusic);
window.addEventListener('focus',wakeMusic);
document.addEventListener('resume',wakeMusic);
let last=performance.now();
function frame(now){
 if(document.hidden){last=now;requestAnimationFrame(frame);return}
 if(mode!=='play'&&now-last<120){requestAnimationFrame(frame);return}
 let dt=Math.min(.25,Math.max(0,(now-last)/1000));last=now;tuneResolution(dt,now);
 if(mode==='play'&&side!=='guest'){let count=Math.ceil(dt*60);for(let i=0;i<count&&mode==='play';i++)step(dt/count)}
 tickPeer(now);draw(dt);requestAnimationFrame(frame)}
requestAnimationFrame(frame);







if(location.hash==='#debug')window.__dbg={players,ball,get side(){return side},get mode(){return mode},get owner(){return owner},get snaps(){return snaps},get clockOff(){return clockOff},get jitter(){return jitter},get fast(){return fast},get active(){return active}};
