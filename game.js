const $=id=>document.getElementById(id),T=THREE,room=new T.Scene(),cam=new T.PerspectiveCamera(39,2,.1,80),el=$('scene'),r=new T.WebGLRenderer({antialias:true});
r.setPixelRatio(Math.min(2,devicePixelRatio));el.append(r.domElement);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
room.background=new T.Color(0x334158);
function shape(g,geo,col,x,y,z){let o=new T.Mesh(geo,new T.MeshStandardMaterial({color:col,roughness:.65}));g.add(o);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o}
const box=(g,c,x,y,z,w,h,d)=>shape(g,new T.BoxGeometry(w,h,d),c,x,y,z),cyl=(g,c,x,y,z,a,b,h)=>shape(g,new T.CylinderGeometry(a,b,h,40),c,x,y,z),ball=(g,c,x,y,z,w,h,d)=>{let o=shape(g,new T.SphereGeometry(1,24,16),c,x,y,z);o.scale.set(w,h,d);return o};
room.add(new T.HemisphereLight(0xfff4ee,0xd6b9ef,1.7));let sun=new T.DirectionalLight(0xffd29c,2.2);sun.position.set(-4,7,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);room.add(sun)
const interior=new T.Group(),tiles=new T.Group(),forest=new T.Group();room.add(interior,tiles,forest)
const wall=box(room,0x2b4254,0,2,-3,24,16,.2)
for(let i=-13;i<=13;i++)box(interior,0x395268,i*.8,2,-2.87,.025,14,.06)
box(interior,0x382841,0,2.55,-2.7,4.4,4.3,.2)
const sky=box(interior,0xff906f,0,2.55,-2.55,4.15,4.1,.08)
ball(interior,0xffebad,.8,2.25,-2.44,.51,.51,.04)
for(let i=-2;i<=2;i++)ball(interior,0x895373,i*.76,.96,-2.33,.54,.55+Math.cos(i)*.3,.08)
for(let i of [-2,0,2])box(interior,0x583543,i,2.5,-2.23,.1,4.1,.12)
box(interior,0x583543,0,2.87,-2.23,4.15,.1,.12)
for(let y=0;y<6;y++)for(let x=-8;x<=8;x++){
 if(Math.abs(x)<3)continue
 box(tiles,(x+y)%3?0xe0ad86:0xb96253,x*.84,y*.76+.27,-2.68,.80,.72,.1)
}
for(let j=0;j<61;j++)ball(forest,0xffe5ad,6*Math.sin(j*2.3),1.32+(j*0.793)%3,-2.67,.023,.023,.025)
for(let j=-6;j<=6;j++)cyl(forest,j%2?0x22685e:0x194d51,j*.79,.64,-2.43,0,.83,2.4+Math.cos(j*1.72))
ball(forest,0xffedbb,1.3,2.57,-2.5,.43,.43,.07)
box(room,0x764233,0,-.22,0,12,.35,5)
for(let i=-5;i<=5;i++)box(room,i%2?0xad6645:0xb76d48,i*1.09,-.04,0,1.083,.08,5)
const cards=deck.flatMap((row,i)=>row.split('|').map(pair=>{let [en,tr]=pair.split(':');return {i,en,tr}}))
const loc=[[-3,-1.14],[-2.65,1.28],[3,-1.14],[0,-1.14],[2.65,1.28],[0,1.28]]
const groups=[],buttons=[],models=[]
let tr=true,on=true,zone=0,queue=[],meaning=false,opts=[],wrong=new Set(),total=0,selected=0,note='',db={},saved=true,serial=0
let aided=false,layout=[],move=false,blind=false
const L=(a,b)=>tr?a:b,day=86400000,blank=()=>({hits:0,miss:0,n:0,due:0,last:0,bias:0,clean:0,loc:0,meaning:0,helps:0}),record=w=>db[w.en]||blank()
try{
 const raw=JSON.parse(localStorage.mv02||'{}')||{}
 for(const w of cards){
  const d={...blank(),...raw[w.en]}
  if([d.hits,d.miss,d.n,d.clean,d.loc,d.meaning,d.helps].every(v=>Number.isSafeInteger(v)&&v>=0&&v<=1e8)&&[d.last,d.due].every(v=>Number.isSafeInteger(v)&&v>=0&&v<=32503680000000)&&d.n<=6&&Number.isFinite(d.bias)&&Math.abs(d.bias)<=2&&d.helps<=d.hits&&d.clean<=d.hits&&d.loc+d.meaning<=d.miss)db[w.en]=d
 }
 tr=localStorage.mvLang!=='en'
}catch{saved=false}
function span(d){return Math.min(60,Math.max(.125,2**Math.max(0,d.n-1)*Math.exp(d.bias)))}
function recall(d,now){return d.last&&d.n?1/(1+Math.max(0,now-d.last)/(4*day*span(d))):0}
function review(w,ok,now=Date.now()){
 let d=record(w),retry=wrong.has(w.en)
 if(d.last&&d.n&&now-d.last>=day/24&&!aided&&!retry)d.bias=Math.max(-2,Math.min(2,d.bias+.55*(Number(ok)-recall(d,now))))
 if(!ok){d.miss++;d[meaning?'meaning':'loc']++;d.n=0;d.due=d.last=now}
 else{
  d.hits++;if(aided)d.helps++;if(!aided&&!retry&&now>=d.due)d.clean++
  if(now>=d.due||d.last>now){d.n=aided||retry?1:Math.min(6,d.n+1);d.last=now;d.due=now+Math.round(day*(aided||retry?.125:span(d)))}
 }
 if(aided)wrong.add(w.en);aided=false;db[w.en]=d
 try{localStorage.mv02=JSON.stringify(db)}catch{saved=false}
}
function randomize(a){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function say(t){if(on&&window.speechSynthesis){speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(t);u.lang='en-US';speechSynthesis.speak(u)}}
function button(p,s,cb,c=''){let b=document.createElement('button');b.textContent=s;b.className=c;b.onclick=cb;p.append(b);return b}
function draw(){
 const w=el.clientWidth,h=el.clientHeight;cam.aspect=w/h;r.setSize(w,h,false);let a=+$('view').value*.006,d=Math.max(7.65,13.6/cam.aspect);cam.position.set(d*Math.sin(a),.62*d,d*Math.cos(a));cam.lookAt(0,.64,0);cam.updateMatrixWorld();cam.updateProjectionMatrix()
 groups.forEach((g,i)=>{g.visible=!(blind&&queue.length&&!meaning);let p=g.position.clone();p.z+=.65;p.y=.12;p.project(cam);let b=buttons[i];b.style.left=(p.x+1)*50+'%';b.style.top=(1-p.y)*50+'%';b.textContent=String(i+1)+(queue.length?'':' '+deck[zone*6+layout[i]].split(':')[0]);b.className=!queue.length&&selected===i?'ok':'';b.disabled=meaning})
 r.render(room,cam)
}
function showRoom(idx){
 interior.visible=idx!==2;tiles.visible=idx===1;forest.visible=idx===2;zone=idx;aided=false;move=false;blind=false;layout=[0,1,2,3,4,5]
 try{let a=JSON.parse(localStorage['mvOrder'+idx]||'[]');if(Array.isArray(a)&&a.length===6&&a.every(Number.isInteger)&&a.slice().sort().join()==='0,1,2,3,4,5')layout=a}catch{}
 queue=[];meaning=false;total=0;selected=0;note='';wrong.clear()
 wall.material.color.set([0x2b4254,0x85544b,0x133d38][zone]);sky.material.color.set([0xff906f,0xffd084,0x464987][zone])
 groups.forEach((g,i)=>{g.clear();g.rotation.y=0;g.add(models[idx*6+layout[i]])});render()
}
const pool=()=>cards.filter(c=>Math.floor(c.i/6)===zone)
function priority(w){let r=record(w);return .65*(1-recall(r,Date.now()))+.35*(r.miss+1)/(r.miss+r.hits+2)}
function start(items,hidden=false){blind=hidden;move=false;aided=false;queue=randomize(items).sort((a,b)=>priority(b)-priority(a));total=items.length;wrong.clear();note='';meaning=false;render();say(queue[0].en)}
function pick(i){
 if(meaning)return
 if(!queue.length&&move){
  const j=selected;[layout[i],layout[j]]=[layout[j],layout[i]]
  try{localStorage['mvOrder'+zone]=JSON.stringify(layout)}catch{saved=false}
  groups.forEach((g,k)=>{g.clear();g.rotation.y=0;g.add(models[zone*6+layout[k]])})
  selected=i;move=false;render();return
 }
 if(!queue.length){selected=i;note='';say(deck[zone*6+layout[i]].split(':')[0]);render();return}
 if(queue[0].i%6!==layout[i])return finish(false)
 meaning=true;note='';opts=randomize([queue[0],...randomize(pool().filter(x=>x!==queue[0])).slice(0,2)]);render()
}
function finish(ok){
 let w=queue.shift();review(w,ok);meaning=false
 note=(ok?'✓ ':'↻ ')+w.en+' / '+w.tr
 if(!ok){wrong.add(w.en);queue.push(w)}
 render();if(queue.length)say(queue[0].en)
}
function render(){
 serial++;document.documentElement.lang=tr?'tr':'en'
 let tabs=$('tabs'),actions=$('options');tabs.replaceChildren();actions.replaceChildren()
 let names=tr?['Çalışma','Mutfak','Kamp']:['Study','Kitchen','Camp']
 names.forEach((n,i)=>button(tabs,n,()=>showRoom(i),zone===i?'active':''))
 let w=queue[0],list=pool(),due=list.filter(x=>record(x).due<=Date.now()),states=cards.map(record),hits=states.reduce((s,d)=>s+d.hits,0),miss=states.reduce((s,d)=>s+d.miss,0)
 let clean=states.filter(d=>d.clean>0).length,xp=states.reduce((s,d)=>s+10*Math.min(3,d.clean),0)
 $('rank').textContent=xp+' XP • '+L('Yardımsız ','Unaided ')+clean+'/50'
 document.querySelector('progress').value=clean
 $('badge').textContent='✦ '+[5,20,50].filter(n=>clean>=n).length+'/3 '+L('rozet','badges')
 $('swap').textContent=move?L('İptal','Cancel'):L('Taşı','Swap');$('swap').disabled=!!w
 $('rotate').textContent=L('↻ Döndür','↻ Rotate');$('rotate').disabled=!!w
 $('stat').textContent=L('Çalışılan ','Practised ')+states.filter(d=>d.hits).length+'/50    •    '+hits+L(' doğru',' correct')+'    •    '+miss+L(' hata',' errors')+(saved?'':L(' (geçici)',' (temporary)'))
 $('due').textContent=L('Odada bekleyen ','Due in room ')+due.length+'/'+list.length
 $('lang').textContent=tr?'EN':'TR';$('sound').textContent=on?L('Ses açık','Audio on'):L('Ses kapalı','Audio off')
 $('back').textContent=L('Odaya dön','Reset room');$('angle').textContent=L('Bakış açısı','View angle')
 $('q').textContent=w?(meaning?L('Anlamı nedir? ','What does it mean? '):L('Yerini bul: ','Locate: '))+w.en:total?L('Yardımsız ilk tur ','Unaided first try ')+(total-wrong.size)+' / '+total:names[zone]
 $('hint').textContent=w?L('Kalan kelime: ','Words left: ')+queue.length:total&&wrong.size?L('Tekrar et: ','Review: ')+[...wrong].join(', '):L('Nesneyi seç, sonra sözcüklere dokunarak dinle.','Select an object, then tap its words to listen.')
 $('words').textContent=note||L('Hafıza rotası','Memory route')
 $('info').textContent=''
 if(!w){
 let vocab=list.filter(c=>c.i%6===layout[selected])
 $('words').textContent=vocab.map(v=>v.en+' / '+v.tr).join('  ·  ')
 vocab.forEach(v=>button($('info'),'▷ '+v.en+(record(v).n?' · '+Math.max(0,Math.ceil((record(v).due-Date.now())/day))+L('g','d'):''),()=>say(v.en)))
 button(actions,L('Tümünü çalış','Train all'),()=>start(list),'active')
 button(actions,L('Odak 5','Focus 5'),()=>start(randomize(list).sort((a,b)=>priority(b)-priority(a)).slice(0,5)))
 if(!total)$('hint').textContent=scenes[zone*6+layout[selected]].split('|')[tr?1:0]
 button(actions,L('Gizli 5','Blind 5'),()=>start(randomize(list).slice(0,5),true))
 if(move)$('hint').textContent=L('Seçtiğin nesneyi taşımak için yeni yerine dokun.','Tap a destination to exchange objects.')
 if(due.length)button(actions,L('Zamanı gelenler','Due now'),()=>start(due))
 }else if(meaning)opts.forEach(v=>button(actions,v.tr,()=>finish(v===w)))
 else button(actions,L('İpucu','Hint'),()=>{aided=true;$('info').textContent=scenes[w.i].split('|')[tr?1:0]})
 if(!meaning&&location.hostname==='127.0.0.1')button(actions,L('AI ipucu','AI clue'),async()=>{
 if(w)aided=true;let id=serial;let v=w||list.filter(x=>x.i%6===layout[selected]).sort((a,b)=>priority(b)-priority(a))[0]
 $('info').textContent='…'
 try{let res=await fetch('/hint',{method:'POST',body:JSON.stringify({word:v.en,tr}),signal:AbortSignal.timeout(20000)});if(!res.ok)throw Error();let s=await res.text();if(id===serial)$('info').textContent=s}
 catch{if(id===serial)$('info').textContent=L('Hazır ipucu · ','Built-in · ')+scenes[v.i].split('|')[tr?1:0]}
 })
 draw()
}
$('swap').onclick=()=>{move=!move;render()}
$('rotate').onclick=()=>{groups[selected].rotation.y+=Math.PI/4;draw()}
$('lang').onclick=()=>{tr=!tr;try{localStorage.mvLang=tr?'tr':'en'}catch{}render()}
$('sound').onclick=()=>{on=!on;window.speechSynthesis?.cancel();render()}
$('back').onclick=()=>showRoom(zone)
$('view').oninput=draw;window.onresize=draw;window.onkeydown=e=>{if(/^[1-6]$/.test(e.key)&&groups.length===6)pick(+e.key-1)}
r.domElement.onclick=e=>{if(blind&&queue.length)return;let b=r.domElement.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},cam);let hit=ray.intersectObjects(groups,true)[0];if(hit)pick(groups.findIndex(g=>g.getObjectById(hit.object.id)))}
Promise.all(files.map(s=>new GLTFLoader().parseAsync(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,''))).then(items=>{
 for(let {scene:m} of items){m.scale.setScalar(6.3);m.position.y=-new T.Box3().setFromObject(m).min.y+.015;m.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});models.push(m)}
 loc.forEach(([x,z],i)=>{let g=new T.Group();g.position.set(x,0,z);room.add(g);groups.push(g);buttons.push(button(el,'',()=>pick(i)))})
 showRoom(0)
})
