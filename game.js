{
/*SIM: the rules of the game, with no drawing in them*/
const W=420,H=700,GY=640,GRAV=900,VMAX=820,R=13,DT=1/120,CATCH=38;
// Elephants: x,y = feet, d = facing. e[0] tosses, the last one is the goal, any between are relays.
// b = branches [x1,y1,x2,y2], m = mushrooms [x,y], v = vines [x,y,length], w = bamboo [x,y1,y2], j = water spouts [x,feet y,height]
const LEVELS=[
{n:'First toss',k:0,e:[[85,640,1],[335,430,-1]],tip:'Pull back anywhere, then let go'},
{n:'Up and over',k:0,e:[[85,640,1],[335,330,-1]],b:[[215,440,215,540]],tip:'Every bell you catch lights the tree'},
{n:'Grab a vine',k:0,e:[[75,640,1],[345,330,-1]],v:[[155,110,210]],tip:'Babies grab vines. Tap to let go'},
{n:'Leaping lemur',k:1,e:[[80,640,1],[335,215,-1]],tip:'Lemurs leap twice. Tap in the air'},
{n:'Pass it on',k:1,e:[[335,640,-1],[80,430,1],[335,200,-1]],b:[[215,330,215,400]],tip:'Two elephants, two tosses'},
{n:'Mind the gap',k:1,e:[[80,640,1],[340,220,-1]],b:[[195,400,408,400]],tip:'Slip past the branch, then leap'},
{n:'Long arms',k:2,e:[[75,640,1],[345,215,-1]],v:[[125,120,250],[255,70,190]],tip:'Orangutans reach vines from far away'},
{n:'Bounce',k:2,e:[[70,640,1],[80,260,1]],m:[[245,600]],v:[[290,85,215]],tip:'Red mushrooms are very springy'},
{n:'The long way',k:2,e:[[340,640,-1],[80,450,1],[80,190,1]],b:[[12,330,150,330]],v:[[270,90,210]],tip:'Swing out, then swing back'},
{n:'Bamboo smash',k:3,e:[[80,640,1],[340,480,-1]],w:[[215,230,630]],tip:'Gorillas smash right through bamboo'},
{n:'Boing, crash',k:3,e:[[70,640,1],[345,385,-1]],m:[[215,610]],w:[[262,130,480]],tip:'Bounce first, smash second'},
{n:'Gorilla express',k:3,e:[[340,640,-1],[75,440,1],[345,230,-1]],w:[[205,400,630],[285,60,230]],v:[[200,80,220]],tip:'Smash, catch, swing, smash'},
{n:'Leaf glider',k:4,e:[[75,640,1],[345,480,-1]],b:[[215,330,215,560]],tip:'Tap to open the leaf, tap to close it'},
{n:'Bath time',k:4,e:[[70,640,1],[345,230,-1]],j:[[228,640,330]],b:[[285,350,285,440]],tip:'Ride the water up, then glide'},
{n:'Christmas Eve',k:4,e:[[340,640,-1],[75,470,1],[290,200,-1]],j:[[225,640,300]],v:[[175,80,240]],mv:35,tip:'Last one! The finish is on the move'}];
const STARS=[{"s":[[162,418],[184,308],[227,206]],"a":[[107,-799]]},{"s":[[164,465],[186,393],[214,330]],"a":[[159,-699]]},{"s":[[43,433],[74,343],[171,319]],"a":[[-404,-661]]},{"s":[[34,422],[103,333],[185,265]],"a":[[-409,-643]]},{"s":[[223,457],[183,275],[234,216]],"a":[[-351,-689],[379,-615]]},{"s":[[52,370],[82,237],[169,149]],"a":[[-287,-766]]},{"s":[[54,442],[156,368],[278,318]],"a":[[-611,-545]]},{"s":[[245,551],[292,344],[332,296]],"a":[[116,-407]]},{"s":[[245,446],[346,286],[255,299]],"a":[[-174,-583],[548,-367]]},{"s":[[176,417],[219,313],[299,297]],"a":[[178,-714]]},{"s":[[192,452],[223,591],[246,417]],"a":[[82,-494]]},{"s":[[222,471],[202,300],[289,281]],"a":[[-377,-576],[499,-291]]},{"s":[[157,401],[192,280],[267,297]],"a":[[109,-747]]},{"s":[[156,406],[200,297],[228,191]],"a":[[117,-694]]},{"s":[[235,268],[295,288],[358,236]],"a":[[-90,-672],[427,-497]]}];/*STARDATA*/
const el=a=>({x:a[0],y:a[1],d:a[2]});
const goalAt=(L,i,t)=>{const e=el(L.e[i]);if(L.mv&&i===L.e.length-1)e.x+=Math.sin(t*.9)*L.mv;return e};
const hold=e=>({x:e.x+e.d*56,y:e.y-86});
const ledge=(L,i)=>{const e=L.e[i],m=L.mv&&i===L.e.length-1?L.mv:0;return e[0]<W/2?[8,e[1]+9,e[0]+44+m,e[1]+9]:[e[0]-44-m,e[1]+9,W-8,e[1]+9]};
const solids=L=>{const s=(L.b||[]).map(b=>({s:b,r:9}));L.e.forEach((e,i)=>e[1]<GY&&s.push({s:ledge(L,i),r:9,l:1}));(L.w||[]).forEach((w,i)=>s.push({s:[w[0],w[1],w[0],w[2]],r:8,w:i}));return s};
const shot=(L,i,vx,vy,t)=>{const h=hold(goalAt(L,i,t));return{x:h.x,y:h.y,vx,vy,i,t,age:0,on:-1,th:0,om:0,cool:[],used:0,glide:0,slow:0,broke:{},rot:0}};
// A catch is any touch: the trunk, the head or the body
const touches=(e,p)=>[[56,-86,CATCH],[52,-55,28],[18,-60,40],[-10,-42,44]].some(([x,y,r])=>Math.hypot(p.x-e.x-e.d*x,p.y-e.y-y)<r);
function tap(L,p){
  if(p.on>=0){const v=L.v[p.on],c=Math.cos(p.th),s=Math.sin(p.th);p.vx=v[2]*p.om*c*1.12;p.vy=-v[2]*p.om*s*1.12-250;p.cool[p.on]=p.t+.7;p.on=-1;return'letgo'}
  if(L.k===1&&!p.used){p.used=1;p.vy=-540;return'leap'}
  if(L.k===4){p.glide^=1;return p.glide?'leaf':'close'}
}
function step(L,S,p){
  const ev=[];p.t+=DT;p.age+=DT;
  if(p.on>=0){const v=L.v[p.on];p.om+=(-GRAV/v[2]*Math.sin(p.th))*DT;
    const E=.5*p.om*p.om+GRAV/v[2]*(1-Math.cos(p.th)),T=GRAV/v[2]*(1-Math.cos(1.2));p.om*=E<T?1+.7*DT:1-.5*DT;
    p.th+=p.om*DT;p.x=v[0]+Math.sin(p.th)*v[2];p.y=v[1]+Math.cos(p.th)*v[2];
    if(p.x<R+8||p.x>W-R-8){p.om*=-.6;p.th+=p.om*DT*2}
  }else{
    p.vy+=GRAV*DT;
    if(p.glide&&p.vy>0){p.vy+=(80-p.vy)*Math.min(1,9*DT);p.vx+=((p.vx<0?-1:1)*165-p.vx)*2*DT}
    for(const j of L.j||[])if(Math.abs(p.x-j[0])<30&&p.y<j[1]-80&&p.y>j[1]-80-j[2]){p.vy=Math.max(-470,p.vy-3000*DT);p.vx*=1-1.2*DT;ev.push('wet')}
    const oy=p.y;p.x+=p.vx*DT;p.y+=p.vy*DT;
    if(p.x<R+8){p.x=R+8;p.vx=Math.abs(p.vx)*.65;ev.push('knock')}
    if(p.x>W-R-8){p.x=W-R-8;p.vx=-Math.abs(p.vx)*.65;ev.push('knock')}
    for(const m of L.m||[])if(p.vy>0&&oy<=m[1]-R&&p.y>m[1]-R&&Math.abs(p.x-m[0])<46){p.y=m[1]-R;p.vy=-740;p.glide=0;ev.push('boing')}
    for(const o of S){if(o.w!=null&&p.broke[o.w])continue;const[a,b,c,d]=o.s,ux=c-a,uy=d-b,q=Math.max(0,Math.min(1,((p.x-a)*ux+(p.y-b)*uy)/(ux*ux+uy*uy||1))),dx=p.x-a-ux*q,dy=p.y-b-uy*q,D=Math.hypot(dx,dy)||.01;
      if(D<R+o.r){if(o.w!=null&&L.k===3){p.broke[o.w]=1;p.vx*=.85;ev.push('smash');continue}
        const nx=dx/D,ny=dy/D,vn=p.vx*nx+p.vy*ny;p.x+=nx*(R+o.r-D);p.y+=ny*(R+o.r-D);if(vn<0){p.vx-=1.45*vn*nx;p.vy-=1.45*vn*ny;if(vn<-80)ev.push('knock');else p.vx*=.985}}}
    const reach=L.k===2?46:25;
    (L.v||[]).forEach((v,i)=>{if(p.on>=0||(p.cool[i]||0)>p.t||Math.hypot(p.x-v[0],p.y-v[1]-v[2])>reach)return;p.on=i;p.glide=0;p.used=0;p.th=Math.atan2(p.x-v[0],p.y-v[1]);p.om=(p.vx*Math.cos(p.th)-p.vy*Math.sin(p.th))/v[2];if(Math.abs(p.om)<.8)p.om=p.om<0?-.8:.8;ev.push('grab')});
    p.slow=Math.hypot(p.vx,p.vy)<45&&!p.glide?p.slow+DT:0;
    if(p.y>GY-R||p.slow>.35||p.age>25)ev.push('drop');
  }
  if(p.age>.15)for(let i=p.i+1;i<L.e.length;i++)if(touches(goalAt(L,i,p.t),p)){p.got=i;ev.push('catch');break}
  return ev}
const starR=L=>L.k===2?44:31;
/*END*/

const $=i=>document.getElementById(i),cv=$('c'),g=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,rnd=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const KIN=['monkey','lemur','orangutan','gorilla','tamarin'];
let cw=0,ch=0,s=1,ox=0,oy=0,dpr=1,clock=0,mode='home',lv=0,L=LEVELS[0],S=[],p=null,at=0,stars=[],drops=0,pull=null,aim={a:-1.0,f:.75,on:0},tw=0,parts=[],broke={},from=null,shake=0,ears=0,bgC=null,trail=[],nut=0;
let save={n:0,r:{}};try{const q=JSON.parse(localStorage.getItem('trunk-toss'));if(q&&q.r)save=q}catch(e){}
const keep=()=>{try{localStorage.setItem('trunk-toss',JSON.stringify(save))}catch(e){}};
const total=()=>Object.values(save.r).reduce((a,r)=>a+r.s,0);

/* ---------- sound ---------- */
let ac=null,mg=null,mute=false,mus=null,musT=null;try{mute=localStorage.getItem('trunk-mute')==='1'}catch(e){}
function wake(){if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{ac=new A();mg=ac.createGain();mg.gain.value=mute?0:.5;const lim=ac.createDynamicsCompressor();lim.threshold.value=-8;lim.ratio.value=8;mg.connect(lim);lim.connect(ac.destination);song()}catch(e){ac=null}}else if(ac.state!=='running')ac.resume().catch(()=>{})}
function note(f,t,d,v,type='sine',f2){if(!ac)return;const o=ac.createOscillator(),q=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(v,t+.012);q.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(q);q.connect(mg);o.start(t);o.stop(t+d+.05)}
const hz=n=>440*2**((n-69)/12);
// The music is music.mp3: an original slow, wistful arrangement of Jingle Bells (James Lord Pierpont, 1857).
// The file holds a second of overlap at each end, so the loop points below join without a gap.
const LOOP=[1,1+32*4*60/94];
function song(){fetch('music.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((y,n)=>ac.decodeAudioData(b,y,n))).then(b=>{const n=ac.createBufferSource(),q=ac.createGain();n.buffer=b;n.loop=true;n.loopStart=LOOP[0];n.loopEnd=LOOP[1];q.gain.setValueAtTime(0,ac.currentTime);q.gain.linearRampToValueAtTime(.6,ac.currentTime+1.5);n.connect(q);q.connect(mg);n.start(0,LOOP[0]);mus=n;musT=ac.currentTime}).catch(()=>{})}
document.addEventListener('visibilitychange',()=>{if(ac)(document.hidden?ac.suspend():ac.resume()).catch(()=>{})});
const SFX={sleigh(t){for(let i=0;i<14;i++){const a=t+i*.21,v=.05*sin((i+1)/15*Math.PI);note(3100,a,.12,v,'triangle');note(4150,a+.01,.1,v*.7,'sine')}},
puff(t,i){note(420+i*70,t,.16,.045,'triangle',600+i*95)},whizz(t){for(let i=0;i<9;i++)note(1500-i*120,t+i*.055,.05,.03,'sawtooth',1150-i*110)},
crunch(t){for(let i=0;i<5;i++)note(rnd(500,1100),t+i*.09,.05,.09,'square',160)},
honk(t){for(const[a,d]of[[0,.09],[.13,.2]]){note(370,t+a,d,.07,'sawtooth',330);note(466,t+a,d,.05,'square',415)}},
toss(t){note(200,t,.25,.22,'triangle',720);note(620,t+.08,.12,.12,'sine',900);note(700,t+.22,.14,.12,'sine',1050)},
star(t){const b=[84,88,91][Math.max(0,stars.filter(q=>q.got).length-1)%3];note(hz(b),t,.6,.2);note(hz(b+12),t+.06,.5,.08)},
toot(t){if(!ac)return;const o=ac.createOscillator(),f=ac.createBiquadFilter(),q=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(330,t);o.frequency.linearRampToValueAtTime(620,t+.14);o.frequency.linearRampToValueAtTime(700,t+.4);o.frequency.linearRampToValueAtTime(480,t+.55);f.type='bandpass';f.frequency.value=1100;f.Q.value=1.4;q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(.2,t+.05);q.gain.setValueAtTime(.2,t+.4);q.gain.linearRampToValueAtTime(0,t+.58);o.connect(f);f.connect(q);q.connect(mg);o.start(t);o.stop(t+.6)},
grab(t){note(300,t,.12,.18,'triangle',420)},letgo(t){note(500,t,.16,.14,'sine',900)},leap(t){note(420,t,.22,.2,'triangle',1000)},leaf(t){note(900,t,.3,.1,'sine',500)},close(t){note(500,t,.15,.1,'sine',800)},
boing(t){note(140,t,.4,.3,'triangle',480)},knock(t){note(170,t,.09,.22,'triangle',90)},smash(t){for(let i=0;i<4;i++)note(rnd(250,700),t+i*.03,.08,.13,'square',120)},
drop(t){note(520,t,.4,.16,'sine',180);note(620,t+.45,.1,.1,'sine',820);note(620,t+.6,.1,.1,'sine',820)},win(t){[72,76,79,84,88].forEach((n,i)=>note(hz(n),t+.35+i*.1,.7,.15))}};
const play=(n,x)=>{if(ac&&!mute&&SFX[n])SFX[n](ac.currentTime,x)};

/* ---------- painting helpers ---------- */
const E=(c,x,y,rx,ry,f,rot=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry??rx,rot,0,TAU);c.fill()};
const Ln=(c,pts,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(pts[0],pts[1]);if(pts.length===6)c.quadraticCurveTo(...pts.slice(2));else for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.stroke()};
const leaf=(c,x,y,l,a,f,w=.32)=>{c.save();c.translate(x,y);c.rotate(a);c.fillStyle=f;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.45,-l*w*1.5,l,0);c.quadraticCurveTo(l*.45,l*w*1.5,0,0);c.fill();c.strokeStyle='#ffffff22';c.lineWidth=1.2;c.beginPath();c.moveTo(l*.08,0);c.lineTo(l*.85,0);c.stroke();c.restore()};
const star5=(c,x,y,r,f,rot=0)=>{c.save();c.translate(x,y);c.rotate(rot);c.beginPath();for(let i=0;i<10;i++){const q=i%2?r*.5:r,a=-Math.PI/2+i*Math.PI/5;c.lineTo(cos(a)*q,sin(a)*q)}c.closePath();c.fillStyle=c.strokeStyle=f;c.lineJoin='round';c.lineWidth=r*.28;c.stroke();c.fill();c.restore()};

const bell=(c,x,y,r,dim,rot=0)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(r/12,r/12);const a=dim?'#dcc7a6':'#ffd23f',b=dim?'#c9b08a':'#d98a12';E(c,0,11,3.600,undefined,b);c.fillStyle=b;c.beginPath();c.arc(0,-11,3.500,0,TAU);c.fill();for(const[q,f]of[[1.5,b],[0,a]]){c.fillStyle=f;c.beginPath();c.moveTo(-12-q*.5,8+q);c.quadraticCurveTo(-8-q,5,-8-q,-2);c.quadraticCurveTo(-8,-11-q,0,-11-q);c.quadraticCurveTo(8,-11-q,8+q,-2);c.quadraticCurveTo(8+q,5,12+q*.5,8+q);c.closePath();c.fill()}if(!dim)Ln(c,[-4.500,3,-4.500,-5,-1.500,-7],2.200,'#fff6c4');c.restore()};

// a floppy Christmas hat: x,y = middle of the brim, w = half its width. Stripes make it an elf's
const RED=['#d8293f','#a91c33'],GRN=['#239a72','#146b50'];
const xmas=(c,x,y,w,[f,dk],stripe)=>{c.save();c.translate(x,y);c.scale(w/12,w/12);const cone=()=>{c.beginPath();c.moveTo(-11,1);c.quadraticCurveTo(-8,-15,3,-17);c.quadraticCurveTo(13,-18,17,-7);c.quadraticCurveTo(9,-11,11,1);c.closePath()};c.fillStyle=f;cone();c.fill();c.save();cone();c.clip();if(stripe)for(const q of[-3,-11])Ln(c,[-14,q+2,0,q-3,18,q],3,'#fff8ec');E(c,14,-4,6,10,dk+(stripe?'55':'aa'),.3);c.restore();E(c,17,-6,3.900,undefined,'#fff8ec');Ln(c,[-10.500,1.500,0,-2.500,10.500,1.500],5.500,'#fff8ec');Ln(c,[-8,3,0,-.2,8,3],1.300,'#e3d3bd');c.restore()};

/* ---------- baby elephants ---------- */
const SKIN=[['#93a3d1','#6b7ab3','#b9c6ea'],['#b9a0d2','#8f76b3','#d9c6ea'],['#84b4c4','#5b8ea4','#b1d8e2']];
function elephant(c,x,y,d,o={}){const[k,dk,lt]=SKIN[o.c||0],tip=o.tip||{x:56,y:-86},T=o.t||0,br=sin(T*2.2)*.8,walk=o.walk?sin(T*7)*5:0;
  c.save();c.translate(x,y);c.scale(d,1);
  if(!o.ns)E(c,-6,1,48,6,'#0003');
  Ln(c,[-44,-44,-58,-40,-56+sin(T*4)*4,-26],4,dk);E(c,-56+sin(T*4)*4,-24,4,5,'#4a3a5e');
  const leg=(lx,f,w)=>{c.fillStyle=f;c.beginPath();c.roundRect(lx-9+w,-26,18,26,[4,4,7,7]);c.fill()};
  leg(-22,dk,-walk);leg(14,dk,walk);
  let G=c.createLinearGradient(0,-70,0,-8);G.addColorStop(0,lt);G.addColorStop(.35,k);G.addColorStop(1,dk);
  E(c,-10,-39+br*.5,37,29,G);
  leg(-33,k,walk);leg(4,k,-walk);for(const lx of[-33+walk,4-walk])for(let i=0;i<3;i++)E(c,lx-5+i*5.500,-2.500,2.200,2,'#fff6e8');
  // scarf
  Ln(c,[2,-38,18,-28,34,-34],9,o.s||'#d8293f');Ln(c,[8,-33,4,-22],8,o.s||'#d8293f');Ln(c,[5,-24,4,-21],8,'#fff3d9');
  c.save();c.translate(20,-60+br);c.rotate(o.nod||0);
  // trunk, tapering to the tip
  const tx=tip.x-20,ty=tip.y+60-br,P=[[18,7],[lerp(18,tx,.5)+20,22],[tx+14,ty+26],[tx,ty+9]];let q0=null;
  for(let pass=0;pass<2;pass++)for(let i=0;i<=26;i++){const t=i/26,u=1-t,bx=u*u*u*P[0][0]+3*u*u*t*P[1][0]+3*u*t*t*P[2][0]+t*t*t*P[3][0],by=u*u*u*P[0][1]+3*u*u*t*P[1][1]+3*u*t*t*P[2][1]+t*t*t*P[3][1];
    if(!pass)E(c,bx,by+1.5,lerp(11.5,6,t),undefined,dk);else{E(c,bx,by-.6,lerp(10,5,t),undefined,k);if(i%5===4)q0=E(c,bx,by-2,lerp(6,3,t),undefined,lt)}}
  G=c.createLinearGradient(0,-26,0,26);G.addColorStop(0,lt);G.addColorStop(.4,k);G.addColorStop(1,k);
  E(c,0,0,26,25,G);E(c,19,9,6,4.500,'#ff8fa355');
  // ear
  const f=(o.flap||0)+sin(T*2.2)*.06;c.save();c.translate(-8,-4);c.rotate(.12);c.scale(1-Math.abs(f)*.5,1);c.rotate(f*.4);
  E(c,-13,3,21,24,dk);E(c,-13,1.500,20,23,k);E(c,-12,4,13.500,16.500,'#f4a9b8');E(c,-10,1,9,11,'#f9c0c8');c.restore();
  // eye
  if(o.joy){Ln(c,[8,-5,12,-10,16,-5],2.800,'#2a1a38')}else{const b=(T*.31+x*.01)%1>.965;if(b)Ln(c,[8,-5,16,-5],2.500,'#2a1a38');else{E(c,12,-5,4.600,5.600,'#2a1a38');E(c,13.600,-7,1.700,undefined,'#fff');E(c,10.800,-2.800,.9,undefined,'#fff')}}
  Ln(c,[14,18,18,21,22,17],2.200,dk);
  // hair or hat
  const hc=o.hat?RED:GRN;c.fillStyle=hc[0];c.beginPath();c.moveTo(-17,-19);c.quadraticCurveTo(-10,-46,-26,-50);c.quadraticCurveTo(6,-56,13,-22);c.fill();c.fillStyle=hc[1]+'88';c.beginPath();c.moveTo(3,-22);c.quadraticCurveTo(0,-46,-16,-51);c.quadraticCurveTo(8,-50,13,-22);c.fill();E(c,-27,-48,6.500,undefined,'#fff8ec');Ln(c,[-17,-18,-2,-28,14,-21],9,'#fff8ec');
  c.restore();c.restore()}

/* ---------- the clown who rides the tossing elephant ----------
   x,y = the seat on the elephant's back. pull 0..1 leans back while aiming; mood: '', 'whee', 'oops', 'joy' */
function clown(c,x,y,d,o={}){const T=o.t||0,pl=o.pull||0,m=o.mood||'',up=m==='joy'||m==='whee',hop=m==='joy'?Math.abs(sin(T*8))*7:0,skin='#ffe3cf',suit=o.suit||'#ffd23f',far=o.suit?'#3a86a8':'#e0a91f',dot=o.suit?'#fff3d9':'#e8394d',hair=o.hair||'#ff7a2f',hug=o.hug;
  c.save();c.translate(x,y-hop);c.scale(d,1);c.rotate(-pl*.38+(m==='whee'?.18:0)+sin(T*2.2)*.02);
  // far arm
  const w=sin(T*14)*3;if(!hug)Ln(c,up?[6,-14,17,-20,19,-33+w]:m==='oops'?[6,-14,14,-18,8,-27]:[6,-14,16,-12,24-pl*9,-6],7,far);
  // suit
  E(c,0,-7,13,14,far);E(c,-.5,-8,12.500,13.500,suit);for(const[a,b]of[[-6,-12],[4,-4],[-5,0],[6,-13]])E(c,a,b,2.200,undefined,dot);
  // ruffle
  for(let i=0;i<7;i++)E(c,-12+i*4,-18+sin(i/6*Math.PI)*3,3.800,undefined,i%2?'#53b6c9':'#fff');
  c.save();c.translate(0,-30);c.rotate(sin(T*2.2+1)*.04);
  // hair, face, hat
  for(const q of[-1,1])for(const[a,b,z]of[[13,-2,6.500],[15,4,5.500],[11,-8,5]])E(c,q*a,b,z,undefined,q<0&&b>0&&!o.hair?'#e85f18':hair);
  E(c,0,0,13,12.500,skin);
  xmas(c,0,-10,12,RED,1);
  for(const q of[-1,1]){E(c,q*5+1,-3,3.800,4.600,'#fff');if(up)Ln(c,[q*5-1.500,-2,q*5+1,-5,q*5+3.500,-2],2,'#24141f');else{E(c,q*5+1.600,-2.600,2.200,2.800,'#24141f');E(c,q*5+2.300,-3.700,.8,undefined,'#fff')}E(c,q*9+.5,3.500,2.600,1.900,'#ff7f8a88')}
  if(o.blow!=null){for(const q of[-1,1]){E(c,q*7+1,6,4.200+o.blow*2.600,3.600+o.blow*2.400,'#ffb3a8');E(c,q*7,4.800,1.500,1,'#ffffff88')}E(c,2,8,2.400,2.400,'#7a2434')}else if(m==='oops')E(c,1,7.500,2.600,3,'#7a2434');else{c.fillStyle='#d8293f';c.beginPath();c.arc(1,4.500,up?6:4.800,.1,Math.PI-.1);c.fill();if(up)E(c,1,8.500,3,1.500,'#ff9db0')}
  E(c,1.500,1.500,3.700,undefined,'#e8394d');E(c,.5,.3,1.100,undefined,'#fff9');
  c.restore();
  if(hug){c.restore();return}
  // near arm rests, or both hands go up
  if(up){Ln(c,[-7,-13,-18,-19,-19,-32-w],7,suit);E(c,-19,-34-w,4,undefined,'#fff')}else if(m==='oops'){Ln(c,[-7,-13,-15,-17,-9,-26],7,suit);E(c,-8,-27,4,undefined,'#fff')}else{Ln(c,[-7,-12,-9,-3,3,-3],7,suit);E(c,4,-3,4,undefined,'#fff')}
  if(up)E(c,19,-35+w,4,undefined,'#fff');else if(m==='oops')E(c,8,-28,4,undefined,'#fff');else E(c,25-pl*9,-6,4,undefined,'#fff');
  c.restore()}
// near leg, drawn over the elephant so the clown sits astride
const shoe=(c,x,y,d)=>{c.save();c.translate(x,y);c.scale(d,1);Ln(c,[2,3,7,10,3,19],8,'#ffd23f');E(c,7,23,9,5,'#a91c33');E(c,6.500,22,8.500,4.500,'#e8394d');E(c,3,20,3,1.200,'#fff9');c.restore()};

const peanut=(c,x,y,a,z=1)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(z,z);for(const[q,f]of[[1.500,'#9c6424'],[0,'#e3ab5c']]){E(c,-5,0,6+q,5.500+q,f);E(c,5,0,6.500+q,6+q,f)}Ln(c,[-7,-1,-4,1],1.300,'#b87c34');Ln(c,[3,-2,5,0],1.300,'#b87c34');Ln(c,[6,2,8,1],1.300,'#b87c34');E(c,-6,-3,2,1.200,'#ffe0a8');c.restore()};
// the reward after a finished level: tossed at .35s, caught at 1.05s, eaten by 1.5s
const NUT=[.35,1.05,1.5];

/* ---------- baby primates ---------- */
const FUR=[['#8a5632','#64391f','#f6cfa4'],['#a9adbb','#7d8194','#fbf7f2'],['#e0702d','#b44d1a','#f3c6a0'],['#474a60','#30324a','#8d8ba0'],['#f5a22f','#d67713','#a86a55']];
function head(c,k,o={}){const[f,dk,fc]=FUR[k],T=o.t||0;
  if(k===0){for(const q of[-1,1]){E(c,q*16,-1,7.500,8,dk);E(c,q*16,-1,5,5.500,fc)}}
  if(k===1)for(const q of[-1,1]){c.fillStyle=f;c.beginPath();c.moveTo(q*4,-12);c.quadraticCurveTo(q*13,-27,q*17,-22);c.quadraticCurveTo(q*19,-10,q*13,-4);c.fill();E(c,q*13,-14,3,5,'#fbf7f2',q*.5)}
  if(k===2){for(let i=0;i<7;i++){const a=-Math.PI/2+(i-3)*.24;Ln(c,[cos(a)*11,sin(a)*11,cos(a)*(20+i%2*3),sin(a)*(20+i%2*3)],4,i%2?dk:f)}for(const q of[-1,1])E(c,q*15.500,1,4,5,fc)}
  if(k===3)for(const q of[-1,1])E(c,q*15,-1,4,5,'#6a6880');
  if(k===4){for(let i=0;i<18;i++){const a=i/18*TAU+.1,r=20+(i%2)*3;Ln(c,[cos(a)*11,sin(a)*11,cos(a)*r,sin(a)*r],7,i%2?dk:f)}}
  E(c,0,0,16,15.500,dk);E(c,-.3,-.8,15.600,14.800,f);if(k===3)E(c,0,-10,9,6,'#565a74');
  if(k===1){E(c,0,2,12.500,12,fc);for(const q of[-1,1])E(c,q*5.800,-1,5.400,5.800,'#33303f',q*.4)}
  else if(k===4)E(c,0,2,11,10.500,fc);
  else{E(c,-5,-1,6.800,7,fc);E(c,5,-1,6.800,7,fc);E(c,0,6,k===3?10:9.500,7.500,k===2?'#f9dcc0':fc)}
  for(const q of[-1,1]){const ex=q*5.400;if(o.joy)Ln(c,[ex-3,0,ex,-4,ex+3,0],2.100,k===1?'#ffc93d':'#24141f');else if(o.dizzy){Ln(c,[ex-2.200,-3,ex+2.200,1],1.800,'#24141f');Ln(c,[ex+2.200,-3,ex-2.200,1],1.800,'#24141f')}
    else if((T*.37+k*.2)%1>.96)Ln(c,[ex-3,-1,ex+3,-1],2,k===1?'#ffc93d':'#24141f');else{if(k===1)E(c,ex,-1,3.900,undefined,'#ffc93d');E(c,ex,-1,k===1?2.300:3.400,k===1?2.700:3.900,'#24141f');E(c,ex+1.100,-2.400,1.200,undefined,'#fff')}}
  if(k===1)E(c,0,5,2.600,2,'#24141f');else{E(c,-1.400,4,.9,undefined,'#0008');E(c,1.400,4,.9,undefined,'#0008')}
  c.fillStyle='#7a2434';if(o.joy||o.open){c.beginPath();c.arc(0,7.500,4,0,Math.PI);c.fill();E(c,0,10,2.200,1.200,'#ff8fa3')}else Ln(c,[-3.500,8,0,10.500,3.500,8],1.600,'#5c2230');
  for(const q of[-1,1])E(c,q*10.500,5,2.800,2,'#ff7f8a66');
  xmas(c,0,-11,k===4?14:12,k===2||k===4?GRN:RED)}
function primate(c,k,x,y,o={}){const[f,dk,fc]=FUR[k],T=o.t||0,z=o.z||1,w=sin(T*13)*4,pose=o.pose||'sit',la=k===2?5:0,hand=k===1?'#33303f':k===4?'#d67713':k===3?'#30324a':fc;
  c.save();c.translate(x,y);c.rotate(o.rot||0);c.scale(z,z);
  if(k===1){for(let i=0;i<13;i++){const t=i/12;E(c,-8-t*20,20-sin(t*3+T*2*.5)*14-t*6,4.600,undefined,i%2?'#fbf7f2':'#33303f')}}
  if(k===0){const q=sin(T*3)*2;for(const[w,col]of[[6.500,dk],[4,f]]){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(6,22);c.bezierCurveTo(24,32,36,20,31,5+q);c.bezierCurveTo(28,-6+q,14,-1+q,19,7+q);c.bezierCurveTo(21,11+q,26,9+q,25,5+q);c.stroke()}}
  if(k===4)Ln(c,[-6,20,-24,24,-22,6+sin(T*3)*3],5,dk);
  const legs=pose==='sit'?[[-6,22,-14,27],[6,22,14,27]]:[[-5,22,-13,31+w*.6],[5,22,13,31-w*.6]];
  legs.forEach(l=>{Ln(c,l,7.500,dk);E(c,l[2],l[3],4.600,3.600,hand)});
  E(c,0,17,11.500,12,dk);E(c,-.4,16,11,11.500,f);E(c,0,18.500,7,8,k===1?'#fbf7f2':k===3?'#5e6078':k===4?'#ffc56b':fc);
  const arms=pose==='hang'?[[-8,10,-13,-8,-3,-26],[8,10,13,-8,3,-26]]:pose==='fly'?[[-9,11,-18,8,-24-la,-1+w],[9,11,18,8,24+la,-1-w]]:pose==='joy'?[[-9,11,-19,6,-20,-12+w],[9,11,19,6,20,-12-w]]:[[-9,11,-17,16,-12,24],[9,11,17,16,12,24]];
  if(pose==='hang')c.translate(0,1);
  arms.forEach(a=>{Ln(c,a,6.500,dk);Ln(c,a,4.500,f);E(c,a[4],a[5],4.300,undefined,hand)});
  head(c,k,{t:T,joy:o.joy,dizzy:o.dizzy,open:pose==='fly'});if(pose==='hang')arms.forEach(a=>E(c,a[4],a[5],4.300,undefined,hand));
  c.restore()}

/* ---------- the maestro and the orchestra ----------
   They keep time with music.mp3 when it plays, and with the clock when it doesn't. */
const beatNow=()=>ac&&musT!=null&&ac.state==='running'?(ac.currentTime-musT)%(LOOP[1]-LOOP[0])/60*94:clock/60*94;
// where the baton points on beats 1 to 4: down, across, out, up
const BATON=[[20,-22],[6,-40],[36,-42],[22,-66]];
function maestro(c,x,y,z,o={}){const b=beatNow(),i=Math.floor(b)%4,u=b%1,k=1-(1-Math.min(1,u*1.5))**3,A=BATON[(i+3)%4],Z=BATON[i],big=b%128>=64&&b%128<96?1.15:1,hx=(o.joy?26:lerp(A[0],Z[0],k))*big,hy=o.joy?-72+sin(clock*12)*3:lerp(A[1],Z[1],k)-sin(k*Math.PI)*5,sway=calm?0:sin(b*Math.PI/2)*.05,coat='#23202e',lit='#3d394f',skin='#f2c9a8';
  c.save();c.translate(x,y);c.scale(z,z);
  c.fillStyle='#6b2f2a';c.beginPath();c.roundRect(-21,-8,42,10,3);c.fill();c.fillStyle='#a4513f';c.beginPath();c.roundRect(-21,-8,42,4,2);c.fill();
  Ln(c,[-5,-26,-6,-11],7.500,coat);Ln(c,[5,-26,6,-11],7.500,coat);E(c,-4,-9,6,3,'#0f0d15');E(c,8,-9,6,3,'#0f0d15');
  c.translate(0,-24);c.rotate(sway);c.translate(0,24);
  // coat tails, coat, shirt, bow tie
  c.fillStyle=coat;c.beginPath();c.moveTo(-10,-34);c.quadraticCurveTo(-19,-20,-17,-10);c.lineTo(-6,-22);c.lineTo(2,-22);c.fill();
  c.beginPath();c.roundRect(-12,-51,24,31,[9,9,6,6]);c.fill();c.fillStyle='#fffaf0';c.beginPath();c.moveTo(-3,-51);c.lineTo(9,-51);c.lineTo(4,-29);c.fill();Ln(c,[-4,-50,3,-29],2.500,lit);
  c.fillStyle='#d8293f';c.beginPath();c.moveTo(3,-49);c.lineTo(-3,-53);c.lineTo(-3,-45);c.fill();c.beginPath();c.moveTo(3,-49);c.lineTo(9,-53);c.lineTo(9,-45);c.fill();
  // far hand shapes the sound
  const fy=o.joy?-74-sin(clock*12)*3:-46+sin(b*Math.PI/2)*8*big;Ln(c,[-9,-46,-20,-40,-23,fy],7,coat);Ln(c,[-22.800,fy+4,-23,fy+1],7,'#fffaf0');E(c,-23,fy-2,4.300,undefined,skin);
  // bald head, stubble, round glasses
  c.save();c.translate(1,-64);c.rotate(-sway*1.5+(u<.25?.05:0));E(c,-10,1,3,4,'#dba985');E(c,0,0,11.500,13,skin);c.save();c.beginPath();c.ellipse(0,0,11.500,13,0,0,TAU);c.clip();E(c,2,12,11,8.500,'#8b6f6255');c.restore();E(c,-3,-8,5,2.800,'#ffffff66',-.4);
  for(const q of[-1.500,7]){E(c,q,-1,4.600,undefined,'#ffffffaa');c.strokeStyle='#1a1622';c.lineWidth=1.800;c.beginPath();c.arc(q,-1,4.600,0,TAU);c.stroke();if(o.joy||i===3)Ln(c,[q-2,-.5,q,-2.500,q+2,-.5],1.500,'#1a1622');else E(c,q+.7,-1,1.500,2,'#1a1622')}
  Ln(c,[-6,-1.500,-10,-2],1.600,'#1a1622');Ln(c,[4,3,5,4.500,3.500,5],1.300,'#c48f6c');Ln(c,[0,7.500,3,9.500,6,7.500],1.500,'#7a2434');xmas(c,0,-9,11.5,RED);c.restore();
  // baton arm
  const mx=(9+hx)/2+3,my=(-46+hy)/2+7;Ln(c,[9,-46,mx,my,hx,hy],7,coat);Ln(c,[lerp(mx,hx,.86),lerp(my,hy,.86),hx,hy],7,'#fffaf0');const an=Math.atan2(hy+50,hx-4)*.5-.35;Ln(c,[hx-cos(an)*3,hy-sin(an)*3,hx+cos(an)*21,hy+sin(an)*21],2,'#fffaf0');E(c,hx,hy,4.300,undefined,skin);
  c.restore()}
// a balloon dog. 0,0 is the end of its tail, where it is blown up; z is how full it is, 0 to 1
const PINK='#ff5fa2';
const pup=(c,x,y,z,a=0)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(z,z);c.translate(19,14);const B=(a,b,rx,ry,t=0)=>{E(c,a,b,rx,ry,'#d93a80',t);E(c,a-.5,b-.7,rx-.9,ry-.9,PINK,t);E(c,a-rx*.3,b-ry*.4,rx*.28,ry*.25,'#ffffffbb',t)};
  B(-16,-8,2.600,6.500,-.5);B(-11,7,3.200,6.500,.12);B(-6,8,3.200,6.500,-.12);B(6,8,3.200,6.500,.12);B(11,7,3.200,6.500,-.12);B(0,0,12,5);
  B(13,-7,3.200,6,.35);B(14,-17,2.800,6,-.35);B(20,-17,2.800,6,.25);B(23,-11,6.500,3.900,.1);E(c,30,-10.500,1.500,undefined,'#d93a80');E(c,22,-12.500,1,undefined,'#24141f');c.restore()};
// eight beats: a puff on each of six, one to show it off, one to let go and watch it whizz away
function blower(c,x,y,z,joy){const b=beatNow(),i=calm||joy?6:Math.floor(b)%8,u=calm||joy?.5:b%1,pop=1-(1-Math.min(1,u*2.6))**3,puff=i<6,blow=puff?Math.max(0,1-u*1.7):0,full=puff?.34+.66*(i+pop+(pop<1?sin(pop*Math.PI)*.35:0))/6:1;
  c.save();c.translate(x,y);c.scale(z,z);for(const e of[-1,1]){Ln(c,[e*5,-8,e*8,-3],8,'#3a86a8');E(c,e*10,-1,8,4.500,'#a91c33');E(c,e*10-.5,-2,7.400,3.900,'#e8394d')}
  const lean=puff&&!calm?-blow*2:0;clown(c,0,-13+lean,1,{t:clock,suit:'#5db9e0',hair:'#b45be0',hug:1,blow:puff?blow:null,mood:joy||i===6?'joy':i===7?'oops':''});
  if(puff){const mx=5,my=-35+lean;pup(c,mx,my,full);Ln(c,[-10,-27,-14,-20,mx-1,my+5],6.500,'#5db9e0');E(c,mx,my+3,4.300,undefined,'#fff');const hx=mx+19*full,hy=my+20*full;Ln(c,[11,-26,16,-15,hx-2,hy+2],6.500,'#5db9e0');E(c,hx,hy+2,4.300,undefined,'#fff')}
  else if(i===6){const k=calm?1:Math.min(1,u*4),q=calm?0:sin(clock*14)*.08,ty=lerp(-35,-58,k);pup(c,9,ty,1,-.25*k+q);Ln(c,[11,-26,22,-28,20,ty+17],6.500,'#5db9e0');E(c,20,ty+17,4.300,undefined,'#fff');Ln(c,[-11,-26,-20,-28,-19,-42],6.500,'#5db9e0');E(c,-19,-43,4.300,undefined,'#fff')}
  else{const a=u*13,px=9+u*20+sin(a)*13,py=-58-u*62+cos(a)*9;for(let q=1;q<6;q++){const v=Math.max(0,u-q*.045),e=v*13;E(c,9+v*20+sin(e)*13,-58-v*62+cos(e)*9,3-q*.4,undefined,'#ffffff88')}pup(c,px,py,Math.max(.12,1-u*.95),a);for(const e of[-1,1]){Ln(c,[e*11,-26,e*21,-30,e*18,-44],6.500,'#5db9e0');E(c,e*18,-45,4.300,undefined,'#fff')}}
  c.restore()}
// the drummer: a baby elephant with a stick in each front foot and one in its trunk.
// The hits are the ones in music.mp3, in sixteenths of a bar; while the beat rests it just ticks the cymbal.
const SNARE=[4,9,12,15],KICK=[0,7,10],HAT=[0,2,4,6,8,10,12,14],TICK=[0,4,8,12];
function drummer(c,x,y,z,joy){const b=beatNow(),k16=(b*4)%16,bar=Math.floor(b/4)%32,live=musT==null||(bar>=8&&bar<24),
  gap=a=>Math.min(...a.map(q=>{const d=((k16-q)%16+16)%16;return Math.min(d,16-d)})),since=a=>Math.min(...a.map(q=>((k16-q)%16+16)%16)),up=a=>calm?.4:Math.min(1,gap(a)/1.6),
  sn=live?up(SNARE):.55,ht=up(live?HAT:TICK)*.8,cr=live?up([0]):1,thump=live&&!calm?Math.max(0,1-since(KICK)/1.8):0,shake=calm?0:Math.max(0,1-since(live?HAT:TICK)/2)*sin(k16*9)*.12,crash=live&&!calm?Math.max(0,1-since([0])/5)*sin(k16*7)*.22:0,nod=calm?0:Math.abs(sin(b*Math.PI))*2.2,[f,dk,lt]=SKIN[2],flap=thump*3;
  c.save();c.translate(x,y);c.scale(z,z);
  // crash cymbal behind
  Ln(c,[36,0,45,-62],2.200,'#8a8499');c.save();c.translate(45,-64);c.rotate(-.18+crash);E(c,0,0,14,3.200,'#c98a1c');E(c,0,-.9,13.500,2.600,'#ffd23f');E(c,0,-2.300,3,1.600,'#fff0b0');c.restore();
  // elephant
  c.save();c.translate(0,-nod);E(c,0,-20,17,17,dk);E(c,0,-21,16,16,f);
  for(const q of[-1,1]){E(c,q*(20+flap),-43,13,16,dk,q*.15);E(c,q*(20+flap),-44,12.200,15.200,f,q*.15);E(c,q*(20+flap),-43,8,10.500,'#f4a9b8',q*.15)}
  E(c,0,-43,18,17,dk);E(c,0,-44,17.500,16.300,f);E(c,-5,-51,7,4,lt+'aa',-.3);
  for(const q of[-1,1]){if(joy||thump>.75)Ln(c,[q*7-3,-45,q*7,-48.500,q*7+3,-45],2.200,'#2a1a38');else{E(c,q*7,-46,2.900,3.600,'#2a1a38');E(c,q*7+1,-47.300,1.100,undefined,'#fff')}E(c,q*12,-39,3.200,2.200,'#ff8fa377')}
  xmas(c,0,-57,13,GRN);
  // trunk swings up to the crash on the first beat of each bar
  const tx=lerp(29,21,cr),ty=lerp(-61,-72,cr);c.lineCap='round';for(const[w,col]of[[8.500,dk],[6.500,f]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(0,-39);c.bezierCurveTo(1,-24,20,-26,20,-40);c.quadraticCurveTo(20,-50,tx,ty);c.stroke()}
  Ln(c,[tx-4,ty+1,lerp(41,35,cr),lerp(-65.5,-87,cr)],2.600,'#fff3d9');c.restore();
  // drums
  for(const q of[-1,1])Ln(c,[q*13,-3,q*18,1],2.200,'#8a8499');E(c,0,-12,15+thump,14.500+thump,'#a91c33');E(c,0,-12,13.600+thump,13.100+thump,'#ffd23f');E(c,0,-12,12+thump,11.600+thump,'#fff8ec');star5(c,0,-12,5.500+thump*1.500,'#d8293f');
  c.save();c.translate(-6,0);Ln(c,[-24,-10,-28,1],2,'#8a8499');Ln(c,[-24,-10,-19,1],2,'#8a8499');c.fillStyle='#d8293f';c.fillRect(-34,-20,20,10);E(c,-24,-10,10,2.600,'#a91c33');E(c,-24,-20,10,2.800,'#ffd23f');E(c,-24,-20.300,8.600,2.100,'#fff8ec');c.restore();
  Ln(c,[30,1,30,-23],2,'#8a8499');c.save();c.translate(30,-24);c.rotate(shake);E(c,0,1.600,9.500,2.200,'#c98a1c');E(c,0,0,9.500,2.200,'#ffd23f');c.restore();
  // front feet with sticks
  const foot=(q,hx,hy,ex,ey)=>{Ln(c,[q*12,-28-nod,hx,hy],8.500,dk);Ln(c,[q*12,-28.500-nod,hx,hy-.5],6.500,f);Ln(c,[hx-q*2,hy+1,ex,ey],2.600,'#fff3d9');E(c,ex,ey,1.700,undefined,'#fff');for(const e of[-1.800,1.800])E(c,hx+e,hy+2.200,1.200,1,'#fff6e8')};
  foot(-1,-20,lerp(-28,-39,sn),lerp(-32,-35,sn),lerp(-21.500,-53,sn));foot(1,20,lerp(-30,-36,ht),lerp(32,35,ht),lerp(-25.500,-45,ht));
  c.restore()}
// one player: v violin, b double bass, p piano, j sleigh bells
function player(c,w,x,y,z,joy){const b=beatNow(),bow=sin(b*Math.PI),nod=calm?0:Math.abs(sin(b*Math.PI))*1.800,k={v:1,b:3,p:2,j:4}[w];c.save();c.translate(x,y);c.scale(z,z);
  if(w==='p'){primate(c,k,0,-30-nod,{t:clock,joy,pose:'sit'});c.fillStyle='#2b2030';c.beginPath();c.roundRect(-30,-26,60,27,4);c.fill();c.fillStyle='#4b394f';c.fillRect(-30,-26,60,5);c.fillStyle='#fffaf0';c.fillRect(-26,-20,52,6);for(let i=0;i<9;i++){c.fillStyle='#2b2030';c.fillRect(-22+i*5.500,-20,2.200,3.500)}star5(c,0,-6,4,'#ffd23f');for(const q of[-1,1])E(c,q*12,-22-Math.max(0,sin(b*Math.PI*2+q*1.6))*5,4.600,undefined,'#f3c6a0')}
  else{primate(c,k,0,-28-nod,{t:clock,joy,pose:'sit'});
    if(w==='v'){c.save();c.translate(-9,-14-nod);c.rotate(-.5);E(c,-7,0,8,6.500,'#8e3b1c');E(c,2,0,6.500,5.500,'#8e3b1c');E(c,-7,-1,6.500,5,'#c9602c');E(c,2,-1,5,4.200,'#c9602c');Ln(c,[6,-1,21,-1],2.800,'#3a1f18');c.restore();c.save();c.translate(-10+bow*7,-17-nod+bow*3);c.rotate(.75);Ln(c,[-17,0,17,0],1.800,'#fff3d9');E(c,15,0,3.800,undefined,'#33303f');c.restore()}
    if(w==='b'){Ln(c,[9,-14,14,-58],3.600,'#3a1f18');E(c,14,-60,3.500,undefined,'#8e3b1c');E(c,7,-10,14,11.500,'#7d3216');E(c,9,-25,10.500,9.500,'#7d3216');E(c,6,-11,12,9.500,'#b85526');E(c,8.500,-25,8.500,7.500,'#b85526');Ln(c,[8,-6,13,-52],1.200,'#fff3d9');E(c,13,-42,4.300,undefined,'#30324a');c.save();c.translate(6+bow*8,-17);c.rotate(.08);Ln(c,[-17,0,15,0],2,'#fff3d9');E(c,-15,0,4.300,undefined,'#30324a');c.restore()}
    if(w==='j'){const q=sin(b*Math.PI*2)*5;for(const e of[-1,1]){Ln(c,[e*9,-18,e*17,-26,e*18,-36+q*e],5,'#d67713');bell(c,e*18,-44+q*e,7,0,q*e*.06)}}}
  c.restore()}
function orchestra(l,r){const y=Math.min((ch-oy)/s-5,GY+84),joy=mode==='caught'||mode==='win'||mode==='home'&&save.n>=15;
  if(l<-265){const z=Math.min(1.3,(-l-95)/238),x=l+44*z;player(g,'p',x+88*z,y-38*z,.82*z,joy);blower(g,x+134*z,y-42*z,.86*z,joy);drummer(g,x+200*z,y-16*z,.95*z,joy);player(g,'b',x+154*z,y-6*z,.8*z,joy);player(g,'v',x+111*z,y+1,.78*z,joy);player(g,'j',x+66*z,y+1,.72*z,joy);maestro(g,x,y,1.15*z,{joy})}
  else{drummer(g,r-56,y-1,.62,joy);player(g,'b',r-19,y,.62,joy);player(g,'v',r-88,y,.6,joy);blower(g,l+90,y,.68,joy);maestro(g,l+28,y,.82,{joy})}}

/* ---------- scenery ---------- */
const PAL=[['#1f94a8','#8fd6bd','#ffe9ac','#8bcbaa','#4aa283','#1f7560','#0f4d45','#fff6cf',.30],['#e8653f','#ffa552','#ffe28f','#eaa05c','#c0693f','#7f4238','#4a2734','#fff1b8',.42],['#6d3580','#d95f7c','#ffb27a','#b9587c','#81406f','#542b5c','#331a42','#ffe0a3',.52],['#33296b','#7b4694','#e2799a','#6b478c','#4a3476','#30245a','#1d1740','#ffd9e0',.34],['#0b2440','#14506a','#3a9088','#1d6470','#144a5b','#0c3344','#07202f','#f4fbe9',.20]];
const homePal=['#432063','#a63f77','#ff9468','#8f3a70','#64305f','#42214f','#2a1438','#ffdc9c',.3];
function seeded(n){return()=>{n=(n*16807)%2147483647;return n/2147483647}}
function paint(P,seed,home){const c0=document.createElement('canvas');c0.width=cw*dpr;c0.height=ch*dpr;const c=c0.getContext('2d'),r=seeded(seed+7);c.scale(dpr,dpr);
  const gy=oy+GY*s,G=c.createLinearGradient(0,0,0,gy);G.addColorStop(0,P[0]);G.addColorStop(.55,P[1]);G.addColorStop(1,P[2]);c.fillStyle=G;c.fillRect(0,0,cw,ch);
  const sx=ox+(home?210:300)*s,sy=oy+P[8]*H*s,sr=(home?150:46)*s;const gl=c.createRadialGradient(sx,sy,sr*.6,sx,sy,sr*3);gl.addColorStop(0,P[7]+'88');gl.addColorStop(1,P[7]+'00');c.fillStyle=gl;c.fillRect(0,0,cw,ch);E(c,sx,sy,sr,undefined,P[7]+(home?'55':''));
  if(P===PAL[4]||P===PAL[3]||home)for(let i=0;i<90;i++)E(c,r()*cw,r()*gy*.6,r()*1.5+.4,undefined,'#ffffffaa');
  if(P===PAL[4])E(c,sx+16*s,sy-8*s,sr*.86,undefined,'#d9ead2');
  // canopy layers
  [[3,.50,95,60],[4,.66,75,46],[5,.80,60,38]].forEach(([ci,yy,h,w],n)=>{const by=oy+yy*H*s,tops=[];for(let x=-60;x<cw+60;x+=w*s*.62){const y=by+(r()-.5)*h*s*.6;tops.push([x,y,w*s*(.5+r()*.5),h*s*(.35+r()*.3)])}
    if(snow){c.fillStyle='#fff';c.globalAlpha=[0,.22,.38,.5][snow]*(1-n*.22);c.beginPath();for(const[x,y,a,b]of tops){c.moveTo(x+a,y-(2+snow*2)*s);c.ellipse(x,y-(2+snow*2)*s,a,b,0,0,TAU)}c.fill();c.globalAlpha=1}
    c.fillStyle=P[ci];c.fillRect(0,by,cw,ch-by);for(const[x,y,a,b]of tops)E(c,x,y,a,b,P[ci]);
    for(let i=0;i<Math.ceil(cw/(230*s));i++){const x=(i+r())*230*s,t=by-(50+r()*70)*s;Ln(c,[x,by+40*s,x+10*s,(t+by)/2,x+(r()-.5)*30*s,t],(9-n)*s,P[ci]);for(let q=0;q<8;q++)leaf(c,x,t,(46+r()*16)*s,q/8*TAU+r()*.3,P[ci],.16)}});
  // framing trees
  for(const q of[0,1]){const x=q?ox+W*s-10*s:ox+10*s,dir=q?1:-1,tw=82*s;if(home)continue;c.save();c.beginPath();c.moveTo(x,-5);c.lineTo(x,gy-60*s);c.quadraticCurveTo(x,gy+4*s,x-dir*24*s,gy+30*s);c.lineTo(x+dir*(tw+40*s),gy+30*s);c.quadraticCurveTo(x+dir*tw,gy,x+dir*tw,gy-80*s);c.lineTo(x+dir*tw,-5);c.closePath();const tg=c.createLinearGradient(x,0,x+dir*tw,0);tg.addColorStop(0,P[5]);tg.addColorStop(.12,P[4]);tg.addColorStop(1,P[6]);c.fillStyle=tg;c.fill();c.clip();for(let i=0;i<26;i++){const bx=x+dir*r()*tw,yy=r()*gy;Ln(c,[bx,yy,bx+4*s,yy+24*s,bx,yy+50*s],2.500*s,'#0002')}c.restore();
    for(let i=0;i<9;i++)leaf(c,x+dir*(6+r()*30)*s,(i/9)*gy*.9+r()*30,(24+r()*16)*s,(q?Math.PI:0)+(r()-.5)*1.4+(q?-.3:.3),i%2?P[5]:P[6])}
  // ground
  c.fillStyle=P[6];c.beginPath();c.moveTo(0,gy);for(let x=0;x<=cw+40;x+=40)c.lineTo(x,gy-2*s+sin(x*.02)*2*s);c.lineTo(cw+40,ch+10);c.lineTo(0,ch+10);c.fill();
  c.fillStyle=P[5];for(let x=-10;x<cw+20;x+=7*s){const h=(5+r()*9)*s;c.beginPath();c.moveTo(x,gy+4*s);c.lineTo(x+(r()-.5)*8*s,gy-h);c.lineTo(x+6*s,gy+4*s);c.fill()}
  if(snow){c.save();c.translate(0,gy);c.scale(s,s);drift(c,-20,cw/s+20,3,9);c.restore()}
  for(const q of[0,1])for(let i=0;i<11;i++){const e=q?cw:0;leaf(c,e,ch+6,(70+r()*70)*s,q?Math.PI+.1+i*.14:-.1-i*.14,i%2?P[5]:P[4],.2)}
  return c0}
const BULB=['#ff4d5e','#ffd23f','#53d8a2','#5db9ff','#ff8ad1'];
function lights(c,x1,y1,x2,y2,sag,n){c.strokeStyle='#1b2a2acc';c.lineWidth=2;c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo((x1+x2)/2,(y1+y2)/2+sag*2,x2,y2);c.stroke();for(let i=1;i<n;i++){const t=i/n,u=1-t,x=u*u*x1+2*u*t*(x1+x2)/2+t*t*x2,y=u*u*y1+2*u*t*((y1+y2)/2+sag*2)+t*t*y2,on=calm||sin(clock*2.2+i*1.7)>-.5,b=BULB[i%5];if(on)E(c,x,y+6,11,undefined,b+'33');c.globalAlpha=on?1:.55;E(c,x,y+6,4,5.500,b);c.globalAlpha=1;E(c,x-1.200,y+4,1.200,undefined,'#fff9')}}

/* ---------- snow ----------
   snow: 0 none, 1 flurries, 2 snowfall, 3 blizzard. Flakes are worked out from the clock, so none are stored. */
let snow=2;
const SNOW=['#f4f9ff','#bcd0e8'],FALL=[0,26,70,170],WIND=[0,10,20,95];
const frac=v=>v-Math.floor(v);
const dot=document.createElement('canvas');dot.width=dot.height=24;E(dot.getContext('2d'),12,12,11,undefined,'#fff');
function flakes(c,front,l,r,top,bot){if(!snow)return;const w=r-l+60,H=bot-top+40,t=calm?0:clock,n=Math.min(front?260:420,Math.round(FALL[snow]*(front?.55:1)*w*H/320000)),gust=WIND[snow]*t+sin(t*.35)*(snow===3?90:34);c.fillStyle='#fff';
  for(let q=0;q<3;q++){c.globalAlpha=front?.95-q*.12:.4+q*.14;for(let i=q;i<n;i+=3){const a=frac(sin(i*12.9898+(front?7:1))*43758.5453),b=frac(sin(i*78.233+(front?3:9))*12543.123),z=front?1.9+a*2.3+(i%17===0?2.2:0):.8+a*1.300,v=(front?46:26)*(1+b*.7)*(snow===3?2.300:1),x=l-30+frac((a*w+gust*(front?1.35:.8)*(1+b*.3)+sin(t*(.7+b)+i)*(front?16:9))/w)*w,y=top-20+frac((b*H+t*v)/H)*H;c.drawImage(dot,x-z,y-z,z*2,z*2)}}c.globalAlpha=1}
// snow lying along the top of something, from x1 to x2
function drift(c,x1,x2,y,h){if(!snow)return;h*=[0,.55,1,1.45][snow];const n=Math.max(2,Math.round((x2-x1)/15)),d=(x2-x1)/n,path=o=>{c.beginPath();c.moveTo(x1,y+2);c.quadraticCurveTo(x1-1,y-h*.7+o,x1+d*.5,y-h*.8+o);for(let i=1;i<n;i++)c.quadraticCurveTo(x1+d*i,y-h*(1+.35*sin(i*2.3+x1))+o,x1+d*(i+.5),y-h*(.85+.2*sin(i*1.7))+o);c.quadraticCurveTo(x2+1,y-h*.7+o,x2,y+2);for(let i=n;i>0;i--)c.quadraticCurveTo(x1+d*(i-.5),y+2+h*(.35+.5*Math.abs(sin(i*2.9+x1))),x1+d*(i-1),y+2);c.closePath()};c.fillStyle=SNOW[1];path(1.500);c.fill();c.save();path(0);c.clip();c.fillStyle=SNOW[0];c.fillRect(x1-3,y-h*2,x2-x1+6,h*2+1+h*.25);c.restore()}

/* ---------- Santa flies past the title screen ---------- */
const DEER=['#9a6238','#6f4323','#d9ab7c'];
function reindeer(c,x,y,a,T,lead){const[f,dk,lt]=DEER,w=sin(T*9),v=cos(T*9);c.save();c.translate(x,y);c.rotate(a);
  Ln(c,[-13,3,-20-w*5,10,-27-w*3,14+w*3],4,dk);Ln(c,[11,3,19+w*5,9,24+w*7,15-w*3],4,dk);
  E(c,-19,-5,4,2.600,lt,.6);E(c,0,0,18,9.500,dk);E(c,0,-1,17.500,8.800,f);E(c,-1,4,12,4,lt+'99');
  Ln(c,[-11,4,-16+v*5,12,-23+v*5,17],4.500,f);Ln(c,[12,4,17-v*4,12,24-v*6,17],4.500,f);
  Ln(c,[12,-3,20,-15],9,f);Ln(c,[13,3,20,-6],3.600,'#d8293f');E(c,16.500,.5,2.600,undefined,'#ffd23f');Ln(c,[-3,-9.500,-3,8],3.200,'#d8293f');
  for(const[q,k]of[[-2,dk],[2,'#c99a5e']]){Ln(c,[20+q,-22,15+q,-31,17+q,-38],2.200,k);Ln(c,[16.500+q,-30,10+q,-34],2,k);Ln(c,[16+q,-33,22+q,-37],2,k)}
  E(c,14,-22,5,2.600,dk,-.5);E(c,23,-18,7.500,6.500,f);E(c,29,-15.500,5.500,4.300,lt);E(c,24.500,-20,1.500,1.900,'#24141f');if(lead){E(c,33.500,-16.500,8,undefined,'#ff3b4e44');E(c,33.500,-16.500,3.200,undefined,'#ff3b4e');E(c,32.700,-17.500,1,undefined,'#fff')}else E(c,33.500,-16.500,2,undefined,'#24141f');
  c.restore()}
const gift=(c,x,y,a,z,[f,rb])=>{c.save();c.translate(x,y);c.rotate(a);c.scale(z,z);c.fillStyle=f;c.fillRect(-6,-5,12,11);c.fillStyle=rb;c.fillRect(-1.500,-5,3,11);c.fillRect(-6,-1,12,2.600);E(c,-3,-7,3,2,rb,.5);E(c,3,-7,3,2,rb,-.5);c.restore()},WRAP=[['#53b6c9','#fff3d9'],['#ffd23f','#d8293f'],['#8a57b0','#ffd23f'],['#239a72','#fff3d9']];
function sleigh(c,x,y,a,T){c.save();c.translate(x,y);c.rotate(a);
  E(c,-16,-21,15,15,'#8a5a34');E(c,-17,-23,13,13,'#a9733f');Ln(c,[-20,-35,-12,-36],4,'#6f4323');gift(c,-7,-37,.3,1,WRAP[0]);gift(c,-25,-36,-.3,.95,WRAP[1]);
  // Santa
  E(c,7,-18,12.500,14,'#a91c33');E(c,6.500,-19,11.800,13.200,'#d8293f');Ln(c,[-4,-13,17,-13],4,'#2b2030');E(c,8,-13,2.600,2.400,'#ffd23f');
  c.save();c.translate(8,-37);E(c,0,0,9,9,'#f6c9a8');E(c,1,6,9.500,8.500,'#fff8ec');E(c,-3,4,5,6,'#fff8ec');E(c,-1,2.500,4.200,2.200,'#fff',.25);E(c,6,2.500,4.200,2.200,'#fff',-.25);Ln(c,[-1.500,-2.500,.5,-4,2.500,-2.500],1.500,'#24141f');Ln(c,[4.500,-2.500,6.500,-4,8,-2.500],1.500,'#24141f');E(c,3.500,.2,2.300,undefined,'#f08c7c');E(c,2.500,5.500,2.200,1.700,'#7a2434');c.save();c.scale(-1,1);xmas(c,0,-6,9.500,RED);c.restore();c.restore();
  const wv=sin(T*7)*5;Ln(c,[13,-25,23,-31,24+wv*.4,-43],6.500,'#d8293f');Ln(c,[23.800+wv*.36,-41,24+wv*.4,-43],7.500,'#fff8ec');E(c,24.500+wv*.5,-47,4,undefined,'#239a72');
  // the sleigh
  c.fillStyle='#a91c33';c.beginPath();c.moveTo(-36,-24);c.quadraticCurveTo(-31,-14,-20,-15);c.lineTo(14,-13);c.quadraticCurveTo(26,-13,27,-25);c.quadraticCurveTo(37,-19,33,-6);c.quadraticCurveTo(29,6,14,6);c.lineTo(-18,6);c.quadraticCurveTo(-36,5,-36,-24);c.fill();c.fillStyle='#e8394d';c.beginPath();c.moveTo(-35,-21);c.quadraticCurveTo(-30,-11,-19,-12);c.lineTo(14,-10);c.quadraticCurveTo(26,-10,29,-19);c.quadraticCurveTo(32,-14,30,-7);c.quadraticCurveTo(26,2,13,2);c.lineTo(-17,2);c.quadraticCurveTo(-32,1,-35,-21);c.fill();
  Ln(c,[-35,-22,-28,-10,-17,-12],3,'#ffd23f');Ln(c,[-17,-12,14,-10],3,'#ffd23f');star5(c,0,-4,4,'#ffd23f');for(const q of[-14,12])Ln(c,[q,5,q,12],3,'#c98a1c');Ln(c,[-34,12,24,12],3.400,'#ffd23f');Ln(c,[24,12,38,12,38,1],3.400,'#ffd23f');c.restore()}
// he crosses every 17 seconds, starting just after the title screen opens
let homeAt=0,rideN=-1;
function santaRide(c,l,r){const wide=r-l>700,z=wide?.88:.66,len=250*z,span=r-l+len+120,D=wide?9.5:7,every=17,q=clock-homeAt-1.2;if(q<0&&!calm)return;const n=Math.floor(q/every),u=calm?.62:(q-n*every)/D;if(n!==rideN){rideN=n;play('sleigh')}if(u>1.35)return;
  const mid=(l+r)/2,Y=x=>{const k=(x-mid)/(r-l);return (wide?92:78)+k*k*24+sin(x*.02+clock*1.5)*3},A=x=>Math.atan2(Y(x+12)-Y(x-12),24),X=l-60+u*span-len*.15,T=clock;
  // stardust and dropped presents
  for(let i=0;i<34;i++){const f=frac(sin(i*91.7)*431.3),x=X-34*z-i*7.500*z,k=1-i/34;if(x<l-20||x>r+20)continue;c.globalAlpha=k*(.5+.5*sin(T*9+i*2));star5(c,x,Y(x)+(f-.3)*18*z+i*.55,(1.200+f*2)*z,i%3?'#ffe27a':'#ffffff',T*2+i)}c.globalAlpha=1;
  for(let i=0;i<3;i++){const at=.24+i*.2,g0=(u-at)*D;if(g0<=0||g0>3.2)continue;const gx=l-60+at*span-len*.15,gy=Y(gx)+g0*42+g0*g0*16;c.globalAlpha=Math.min(1,3.2-g0);gift(c,gx+sin(g0*3)*7,gy,sin(g0*3)*.5,z*1.150,WRAP[(i+n+4)%4]);c.globalAlpha=1}
  if(u<=1.2){const D3=[1,2,3].map(i=>X+(26+i*55)*z);c.strokeStyle='#7a2434';c.lineWidth=2*z;c.beginPath();c.moveTo(X+20*z,Y(X)-22*z);for(const x of D3)c.quadraticCurveTo(x-28*z,Y(x-28*z)+2*z,x+13*z,Y(x)-3*z);c.stroke();
    D3.forEach((x,i)=>{c.save();c.translate(x,Y(x));c.scale(z,z);reindeer(c,0,0,A(x),T+i*.35,i===2);c.restore()});c.save();c.translate(X,Y(X));c.scale(z,z);sleigh(c,0,0,A(X),T);c.restore()}}

/* ---------- the tree of levels ---------- */
const BP=[];{let n=0;for(let r=4;r>=0;r--)for(let i=0;i<=r;i++)BP[n++]=[210+(i-r/2)*63,252+r*68+Math.abs(i-r/2)*5]}
const TS=.88,tx=x=>210+(x-210)*TS,ty=y=>GY+(y-GY)*TS; // a slightly smaller tree leaves open sky for Santa
function tree(c){const all=save.n>=15;E(c,210,GY+2,130,11,'#0004');
  c.fillStyle='#6b3a2a';c.fillRect(192,570,36,66);c.fillStyle='#4e2820';c.fillRect(214,570,14,66);
  drift(c,150,270,GY+2,7);
  c.fillStyle='#d8293f';c.beginPath();c.moveTo(168,606);c.lineTo(252,606);c.lineTo(243,642);c.lineTo(177,642);c.fill();c.fillStyle='#a91c33';c.beginPath();c.moveTo(214,606);c.lineTo(252,606);c.lineTo(243,642);c.lineTo(214,642);c.fill();
  for(let i=4;i>=0;i--){const y=186+i*70,h=126,w=74+i*31;for(const[q,col]of[[0,['#0f5a48','#126350','#156d57','#187760','#1b8168'][4-i]],[1,'#0b463c55']]){c.fillStyle=col;c.beginPath();c.moveTo(210,y);if(q){c.lineTo(210,y+h);c.quadraticCurveTo(210+w*.55,y+h+10,210+w,y+h-14);c.quadraticCurveTo(210+w*.35,y+h*.6,210,y);c.fill();continue}
      c.quadraticCurveTo(210-w*.35,y+h*.6,210-w,y+h-14);const n=5+i;for(let j=0;j<n;j++){const x0=210-w+2*w*j/n,x1=210-w+2*w*(j+1)/n;c.quadraticCurveTo((x0+x1)/2,y+h+16,x1,y+h-14+(j<n-1?7:0))}c.quadraticCurveTo(210+w*.35,y+h*.6,210,y);c.fill()}
    if(snow)for(const q of[-1,1]){const P=t=>{const u=1-t;return[210+q*(2*u*t*w*.35+t*t*w),u*u*y+2*u*t*(y+h*.6)+t*t*(y+h-14)]};for(const[o,col,k]of[[2.5,SNOW[1],0],[0,SNOW[0],0]]){c.strokeStyle=c.fillStyle=col;for(let t=i?.52:.12;t<=1.001;t+=.045){const[a,b]=P(t);E(c,a-q*2,b+o,5.200,(2.600+1.500*Math.abs(sin(t*23+i)))*[0,.6,1,1.4][snow],col,q*.7)}}}}
  const lit=total();for(let i=0;i<45;i++){const r=i/45,y=232+sin(i*2.399+1)*0+r*345,w=14+(y-200)*.36,x=210+sin(i*2.399)*w,on=i<lit,b=BULB[i%5];if(on&&(calm||sin(clock*2+i)>-.6))E(c,x,y,9,undefined,b+'40');E(c,x,y,on?3.600:2.400,undefined,on?b:'#0a3b33')}
  const gl=.6+.4*sin(clock*2);if(all)E(c,210,186,44+gl*6,undefined,'#ffe27a55');star5(c,210,186,20,all?'#ffd23f':'#e9b949',sin(clock)*.08);star5(c,210,186,11,'#fff0b0',sin(clock)*.08);
  BP.forEach(([x,y],i)=>{const k=LEVELS[i].k,r=save.r[i],open=i<=save.n,cur=i===Math.min(save.n,14)&&!r;const q=cur&&!calm?1+sin(clock*4)*.05:1;c.save();c.translate(x,y);c.scale(q,q);
    if(cur)E(c,0,0,29,undefined,'#fff3d966');E(c,0,2,23,undefined,'#0005');c.fillStyle='#e9b949';c.fillRect(-5,-28,10,8);
    const B=['#53b6c9','#f07a4c','#8a57b0','#e5a63a','#d8486f'][k],Gd=c.createRadialGradient(-8,-9,3,0,0,24);if(open){Gd.addColorStop(0,'#fff8');Gd.addColorStop(.35,B);Gd.addColorStop(1,B)}else{Gd.addColorStop(0,'#5f9a86');Gd.addColorStop(1,'#3a7565')}E(c,0,0,22.500,undefined,B);E(c,0,0,22.500,undefined,Gd);
    if(r&&r.p){c.strokeStyle='#ffd23f';c.lineWidth=3.500;c.beginPath();c.arc(0,0,23,0,TAU);c.stroke()}
    if(open){c.save();c.translate(0,5);c.scale(.76,.76);head(c,k,{t:clock+i,joy:!!r});c.restore()}else{c.fillStyle='#d6ebe0';c.font='800 17px Grandstander,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(i+1,0,2)}
    if(r)for(let j=0;j<3;j++){const X=(j-1)*14,Y=24-Math.abs(j-1)*3;E(c,X,Y,7,undefined,'#0f4a3d');if(j<r.s)bell(c,X,Y,5);else E(c,X,Y,2,undefined,'#5f9a86')};c.restore()})}

/* ---------- things in a level ---------- */
function branch(c,b,P,l){wood(c,b,P,l);const x1=Math.min(b[0],b[2]),x2=Math.max(b[0],b[2]);if(x1===x2)drift(c,x1-10,x1+10,Math.min(b[1],b[3])-6,7);else drift(c,x1<20?x1-6:x1-7,x2>W-20?x2+6:x2+7,b[1]-7,6)}
function wood(c,b,P,l){const v=b[0]===b[2];Ln(c,[b[0],b[1]+3,b[2],b[3]+3],20,'#2b1a24');Ln(c,b,18,'#7b4a38');Ln(c,v?[b[0]-4,b[1],b[2]-4,b[3]]:[b[0],b[1]-5,b[2],b[3]-5],4,'#a96c4c');
  if(v){for(let i=0;i<4;i++)leaf(c,b[0]+(i%2?6:-6),lerp(b[1],b[3],i/3),24,i%2?-.5:Math.PI+.5,'#3fa877');E(c,b[0],b[1]-2,9,5,'#d99a6c');E(c,b[0],b[1]-2,5,2.500,'#a96c4c')}
  else{const n=Math.round(Math.abs(b[2]-b[0])/24);for(let i=0;i<=n;i++)leaf(c,lerp(b[0],b[2],i/n),b[1]+8,20+i%3*5,1.200+(i%2)*.7,i%2?'#3fa877':'#2d8a66');const e=b[0]<=20?b[2]:b[0];leaf(c,e,b[1],26,b[0]<=20?-.5:Math.PI+.5,'#5cc48b')}}
function vine(c,v,i){const on=p&&p.on===i&&mode==='fly',a=on?p.th:sin(clock*1.3+i)*(calm?0:.05),x=v[0]+sin(a)*v[2],y=v[1]+cos(a)*v[2];Ln(c,[v[0],-oy/s-10,v[0],v[1]],5,'#2f7f55');Ln(c,[v[0],v[1],x,y],6.500,'#1f5f44');Ln(c,[v[0],v[1],x,y],3.500,'#6fce7f');for(let q=1;q<6;q++)leaf(c,lerp(v[0],x,q/6),lerp(v[1],y,q/6),15,q%2?.4:Math.PI-.4,'#5cc48b');for(let q=0;q<5;q++)leaf(c,v[0],v[1],22,q*1.257+.3,'#3fa877');c.strokeStyle='#1f5f44';c.lineWidth=8;c.beginPath();c.arc(x,y+7,10,0,TAU);c.stroke();c.strokeStyle='#ffe07a';c.lineWidth=4.500;c.stroke()}
function shroom(c,m,i){const q=Math.max(0,1-(clock-(m.t||-9))*3),sq=1-.35*q*cos(q*9);c.save();c.translate(m[0],m[1]+12);c.fillStyle='#ffeed6';c.beginPath();c.roundRect(-13,-4,26,GY-m[1]-8,8);c.fill();c.fillStyle='#e0c4a6';c.fillRect(4,0,9,GY-m[1]-14);c.scale(2-sq,sq);c.fillStyle='#a91c33';c.beginPath();c.ellipse(0,2,46,20,0,Math.PI,TAU);c.quadraticCurveTo(40,12,0,12);c.quadraticCurveTo(-40,12,-46,2);c.fill();c.fillStyle='#e8394d';c.beginPath();c.ellipse(-2,0,43,17,0,Math.PI,TAU);c.quadraticCurveTo(30,7,-2,7);c.quadraticCurveTo(-34,7,-45,0);c.fill();E(c,-22,-6,7,4.500,'#fff3d9',-.4);E(c,3,-10,8,4,'#fff3d9');E(c,26,-4,6,4,'#fff3d9',.4);drift(c,-24,22,-13,6);c.restore()}
function bamboo(c,w,i){if(broke[i]||p&&p.broke[i]){Ln(c,[w[0],w[2],w[0]-3,w[2]-22],14,'#7fae3c');E(c,w[0]-3,w[2]-24,7,4,'#e6f0a6');return}Ln(c,[w[0]+2,w[1],w[0]+2,w[2]],17,'#41641f');Ln(c,[w[0],w[1],w[0],w[2]],14,'#9ccc4a');Ln(c,[w[0]-3,w[1]+4,w[0]-3,w[2]-4],3.500,'#d3ee8a');for(let y=w[1]+34;y<w[2]-10;y+=44){Ln(c,[w[0]-7,y,w[0]+7,y],3,'#5d8a2a');leaf(c,w[0]+(y%88<44?7:-7),y,22,y%88<44?-.7:Math.PI+.7,'#5d8a2a')}}
function spout(c,j){const x=j[0],y=j[1]-86,h=j[2];c.save();const G=c.createLinearGradient(0,y-h,0,y);G.addColorStop(0,'#bff0ff22');G.addColorStop(.3,'#8fe0ff99');G.addColorStop(1,'#e6fbffdd');c.fillStyle=G;c.beginPath();c.moveTo(x-6,y+4);c.quadraticCurveTo(x-20,y-h*.4,x-27,y-h);c.quadraticCurveTo(x,y-h-26,x+27,y-h);c.quadraticCurveTo(x+20,y-h*.4,x+6,y+4);c.fill();for(let i=0;i<16;i++){const t=(clock*(calm?.2:.9)+i/16)%1;E(c,x+sin(i*5)*(5+t*20),y-t*(h+6),3+i%3,5,'#ffffffaa')}for(const q of[-1,1])for(let i=0;i<4;i++){const t=(clock*.8+i/4)%1;E(c,x+q*(18+t*26),y-h-12*sin(t*3)+t*46,3.200*(1-t)+1,undefined,'#d5f6ffcc')}c.restore()}
const puff=(x,y,n,col,sp=140,ty=0)=>{for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(.3,1)*sp;parts.push({x,y,vx:cos(a)*v,vy:sin(a)*v-sp*.4,l:rnd(.5,1.1),a:rnd(0,6),c:Array.isArray(col)?col[i%col.length]:col,ty})}};
const heart=(c,x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.moveTo(x,y+r);c.bezierCurveTo(x-r*1.800,y-r*.3,x-r*.8,y-r*1.300,x,y-r*.4);c.bezierCurveTo(x+r*.8,y-r*1.300,x+r*1.800,y-r*.3,x,y+r);c.fill()};

/* ---------- playing ---------- */
const rest=()=>hold(goalAt(L,at,clock));
const vel=()=>{if(pull){const d=Math.hypot(pull.x,pull.y),f=clamp(d/130,0,1);return d<14?null:{x:-pull.x/d*f*VMAX,y:-pull.y/d*f*VMAX,f}}if(aim.on)return{x:cos(aim.a)*aim.f*VMAX,y:sin(aim.a)*aim.f*VMAX,f:aim.f};return null};
function start(i){lv=i;L=LEVELS[i];S=solids(L);at=0;drops=0;broke={};stars=(STARS[i]?STARS[i].s:[]).map(q=>({x:q[0],y:q[1],got:0}));p=null;pull=null;aim.on=0;aim.a=L.e[0][2]>0?-1:-2.14;parts=[];trail=[];mode='aim';tw=0;$('win').hidden=true;$('help').hidden=true;bg();ui()}
function home(){mode='home';homeAt=clock;rideN=-1;p=null;pull=null;parts=[];$('win').hidden=true;$('help').hidden=true;bg();ui()}
function toss(){const v=vel();pull=null;aim.on=0;if(!v||mode!=='aim')return;p=shot(L,at,v.x,v.y,clock);Object.assign(p.broke,broke);mode='fly';tw=0;trail=[];play('toss');play('honk');ui()}
function act(){const e=tap(L,p);if(e){play(e);if(e==='leap')puff(p.x,p.y+20,8,'#ffffffcc',90)}}
function hit(e){
  if(e==='grab'||e==='knock'||e==='boing')if(e!=='knock'||clock-(p.kn||-1)>.12){p.kn=clock;play(e)}
  if(e==='knock'&&snow&&clock-(p.sn||-1)>.2){p.sn=clock;puff(p.x,p.y,7,'#ffffff',110)}
  if(e==='boing'){if(snow)puff(p.x,p.y+14,14,'#ffffff',190);let b=null;for(const m of L.m)if(!b||Math.abs(m[0]-p.x)<Math.abs(b[0]-p.x))b=m;b.t=clock;puff(p.x,p.y+14,8,'#fff3d9',110)}
  if(e==='smash'){play(e);puff(p.x,p.y,18,['#9ccc4a','#d3ee8a','#5d8a2a'],260,1);shake=calm?0:.25}
  if(e==='wet'&&Math.random()<.15)puff(p.x,p.y+14,1,'#d5f6ff',90);
  if(e==='drop'){mode='drop';tw=0;drops++;from={x:p.x,y:Math.min(p.y,GY-24)};puff(p.x,from.y+16,16,['#5cc48b','#3fa877','#ffd98a'],170,1);if(snow)puff(p.x,from.y+18,22,'#ffffff',230);play('drop');broke={};ui()}
  if(e==='catch'){Object.assign(broke,p.broke);from={x:p.x,y:p.y};at=p.got;puff(p.x,p.y-10,10,['#ff5d7a','#ff9db0'],120,2);play('toot');tw=0;
    if(at===L.e.length-1){mode='caught';nut=0;play('win');puff(p.x,p.y,26,BULB,260,1);const n=stars.filter(q=>q.got).length,o=save.r[lv]||{s:0,p:0};save.r[lv]={s:Math.max(o.s,n),p:o.p||(n===3&&!drops?1:0)};save.n=Math.max(save.n,lv+1);keep()}else mode='relay';ui()}}
let sq=-1;
function tick(){clock+=DT;tw+=DT;if(musT!=null){const n=Math.floor(beatNow());if(n!==sq){sq=n;if(n%32>=24){const i=n%8;if(i<6)play('puff',i);if(i===7)play('whizz')}}}
  if(mode==='fly'){p.t=clock-DT;const ev=step(L,S,p);p.rot+=((p.on>=0?-p.th:clamp(p.vx/900,-.5,.5))-p.rot)*.08;
    for(const q of stars)if(!q.got&&Math.hypot(p.x-q.x,p.y-q.y)<starR(L)){q.got=1;puff(q.x,q.y,10,['#ffd23f','#fff0b0'],150);play('star');ui()}
    if(Math.round(p.age/DT)%5===0){trail.push([p.x,p.y]);if(trail.length>26)trail.shift()}
    for(const e of ev){if(mode!=='fly')break;hit(e)}}
  else if(mode==='drop'&&tw>1.15){mode='aim';p=null;tw=0;ui()}
  else if(mode==='relay'&&tw>.35){mode='aim';p=null;tw=0;aim.a=L.e[at][2]>0?-1:-2.14;ui()}
  else if(mode==='caught'){if(!nut&&tw>NUT[0]){nut=1;play('leaf')}if(nut===1&&tw>NUT[2]){nut=2;play('crunch');const e=goalAt(L,L.e.length-2,clock);puff(e.x+e.d*42,e.y-44,9,['#e3ab5c','#b87c34','#ffe0a8'],80)}}
  if(mode==='caught'&&tw>2.2){mode='win';panel()}
  for(const q of parts){q.x+=q.vx*DT;q.y+=q.vy*DT;q.vy+=(q.ty===2?-60:260)*DT;q.l-=DT;q.a+=3*DT}parts=parts.filter(q=>q.l>0);shake=Math.max(0,shake-DT)}

/* ---------- drawing a frame ---------- */
function draw(){g.setTransform(1,0,0,1,0,0);if(bgC)g.drawImage(bgC,0,0);const q=shake*10;g.setTransform(dpr*s,0,0,dpr*s,dpr*(ox+rnd(-q,q)),dpr*(oy+rnd(-q,q)));const l=-ox/s,r=(cw-ox)/s,top=-oy/s;
  flakes(g,0,l,r,top,(ch-oy)/s);
  if(mode==='home'){lights(g,l-10,top+20,210,Math.max(top+6,-30),26,Math.round((210-l)/26));lights(g,210,Math.max(top+6,-30),r+10,top+20,26,Math.round((r-210)/26));santaRide(g,l,r);g.save();g.translate(210,GY);g.scale(TS,TS);g.translate(-210,-GY);tree(g);g.restore();
    const j=save.n>=15;const small=(x,d,k,o,z)=>{g.save();g.translate(x,GY+4);g.scale(.78,.78);if(k)primate(g,k,-d*20,-94,{t:clock+z,pose:'joy',joy:j,z:.95});else clown(g,-30,-60,1,{t:clock,mood:j?'joy':''});elephant(g,0,0,d,{...o,t:clock+z,joy:j,tip:{x:52,y:-74+sin(clock*2+z)*4}});if(!k)shoe(g,-30,-60,1);g.restore()};small(42,1,0,{c:0,hat:1},0);small(378,-1,1,{c:1,s:'#1b8168'},1);primate(g,0,102,GY-20,{t:clock,z:.78,joy:j});primate(g,2,144,GY-24,{t:clock+3,z:.86,joy:j});primate(g,3,278,GY-24,{t:clock+4,z:.86});if(r>470)primate(g,4,452,GY-26,{t:clock+5});orchestra(l,r);flakes(g,1,l,r,top,(ch-oy)/s);return}
  const P=PAL[L.k];lights(g,0,Math.max(top+66,18),W,Math.max(top+66,18),20,14);
  (L.v||[]).forEach((v,i)=>vine(g,v,i));(L.b||[]).forEach(b=>branch(g,b,P));L.e.forEach((e,i)=>e[1]<GY&&branch(g,ledge(L,i),P,1));(L.w||[]).forEach((w,i)=>bamboo(g,w,i));(L.m||[]).forEach(m=>shroom(g,m));
  for(const j of L.j||[]){elephant(g,j[0]-52,j[1],1,{t:clock,c:2,s:'#ffd23f',tip:{x:52,y:-86}});spout(g,j)}
  // guide arc after a few drops
  const v=vel();if(mode==='aim'&&drops>=4&&STARS[lv]){const o=STARS[lv].a[at];if(o)arc(o[0],o[1],.62,'#ffd23f')}
  if(mode==='aim'&&v)arc(v.x,v.y,lv<3?.75:.6,'#fff');
  for(const t of stars){const b=calm?0:sin(clock*2.5+t.x)*3;if(t.got){star5(g,t.x,t.y,4,'#ffffff55');continue}E(g,t.x,t.y+b,23,undefined,'#ffe27a44');bell(g,t.x,t.y+b,14,0,calm?0:sin(clock*3+t.x)*.22)}
  if(mode==='fly')trail.forEach((t,i)=>E(g,t[0],t[1],1+i*.12,undefined,'#ffffff66'));
  let hp=null,nutAt=null;
  L.e.forEach((e,i)=>{const G=goalAt(L,i,clock),last=i===L.e.length-1;let tip={x:56,y:-86},o={tip,t:clock+i,c:i%2,hat:last,walk:last&&L.mv,s:last?'#1b8168':'#d8293f'};
    const mine=i===at&&(mode==='aim'||mode==='relay'||mode==='caught'||mode==='win'||mode==='drop');
    if(i===at&&mode==='aim'&&v){const m=v.f*30/VMAX/v.f;tip.x-=v.x*m*e[2];tip.y-=v.y*m;o.flap=v.f*.5}
    if(i===at&&mode==='fly'&&tw<.35){const k=sin(tw/.35*Math.PI);tip.x+=k*12*Math.sign(p.vx||1)*e[2];tip.y-=k*18;o.flap=-k*.7}
    if(i>at&&mode==='fly'){const h=hold(G),D=Math.hypot(p.x-h.x,p.y-h.y);if(D<110){const k=(1-D/110)*.5;tip.x+=(p.x-h.x)*k*e[2];tip.y+=(p.y-h.y)*k}}
    if(i>at&&mode==='aim'){tip.y+=sin(clock*4)*4;tip.x+=cos(clock*4)*4}
    if(mine&&(mode==='caught'||mode==='win'||mode==='relay')){o.joy=1;tip.y-=Math.abs(sin(tw*7))*10*(mode==='relay'?0:1);o.flap=sin(tw*14)*.3}
    const rider=i===Math.min(at,L.e.length-2),sx=G.x-e[2]*30,sy=G.y-60;
    if(rider&&(mode==='caught'||mode==='win')){const z=mode==='win'?9:tw,k=clamp((z-NUT[1])/(NUT[2]-NUT[1]),0,1),back=clamp((z-NUT[2]-.15)/.3,0,1),m=k*(1-back);tip.x=lerp(56,40,m);tip.y=lerp(-86,-46,m)-(z<NUT[1]?6:0);o.joy=k>0;
      const hx=G.x-e[2]*11,hy=G.y-98,cx=G.x+tip.x*e[2],cy=G.y+tip.y-6,u=clamp((z-NUT[0])/(NUT[1]-NUT[0]),0,1);if(k<1)nutAt=[lerp(hx,cx,u),lerp(hy,cy,u)-sin(u*Math.PI)*48,u*7]}
    if(rider)clown(g,sx,sy,e[2],{t:clock,pull:mode==='aim'&&v?v.f:0,mood:mode==='fly'?(tw<.9||p.on>=0?'whee':''):mode==='drop'&&tw<.8?'oops':mode==='caught'||mode==='win'||mode==='relay'?'joy':''});
    elephant(g,G.x,G.y,e[2],o);if(rider)shoe(g,sx,sy,e[2]);if(mine)hp={x:G.x+tip.x*e[2],y:G.y+tip.y-13}});
  if(mode==='aim'||mode==='fly'||mode==='drop'||mode==='relay'){const G=goalAt(L,L.e.length-1,clock),y=G.y-134+(calm?0:Math.abs(sin(clock*3))*-7),x=G.x+G.d*14;for(const[q,f]of[[3,'#7a3d00'],[0,'#ffd23f']]){g.fillStyle=g.strokeStyle=f;g.lineWidth=4+q;g.lineJoin='round';g.beginPath();g.moveTo(x,y+12);g.lineTo(x-11,y);g.lineTo(x-4.500,y);g.lineTo(x-4.500,y-12);g.lineTo(x+4.500,y-12);g.lineTo(x+4.500,y);g.lineTo(x+11,y);g.closePath();g.stroke();g.fill()}}
  if(nutAt)peanut(g,...nutAt,1.05);
  if(mode==='fly'){if(p.glide)parasol(p);if(p.on>=0){const c=cos(p.th),n=sin(p.th);primate(g,L.k,p.x+n*28,p.y+c*28+4,{t:clock,pose:'hang',rot:-p.th})}else primate(g,L.k,p.x,p.y-4,{t:clock,pose:p.glide?'hang':'fly',rot:p.rot});
    if(p.y<top-10){g.fillStyle='#fff';g.beginPath();g.moveTo(p.x,top+62);g.lineTo(p.x-9,top+78);g.lineTo(p.x+9,top+78);g.fill()}}
  else if(mode==='drop'){const h=hp;if(tw<.55)primate(g,L.k,from.x,from.y-4,{t:clock,dizzy:1,pose:'sit',rot:sin(tw*18)*.15});else{const t=clamp((tw-.55)/.55,0,1);primate(g,L.k,lerp(from.x,h.x,t),lerp(from.y,h.y,t)-sin(t*Math.PI)*60,{t:clock,pose:'joy',joy:1})}}
  else if(hp){const t=mode==='caught'||mode==='relay'?clamp(tw/.18,0,1):1,j=mode==='caught'||mode==='win';primate(g,L.k,from&&t<1?lerp(from.x,hp.x,t):hp.x,from&&t<1?lerp(from.y,hp.y,t):hp.y,{t:clock,pose:j?'joy':'sit',joy:j||mode==='relay'})}
  for(const q of parts){g.globalAlpha=clamp(q.l*2,0,1);if(q.ty===2)heart(g,q.x,q.y,7,q.c);else if(q.ty===1)leaf(g,q.x,q.y,11,q.a,q.c,.4);else E(g,q.x,q.y,3.500,undefined,q.c);g.globalAlpha=1}
  orchestra(l,r);flakes(g,1,l,r,top,(ch-oy)/s);if(!snow&&L.k>1)flies(l,r)}
function arc(vx,vy,T,col){const h=rest();for(let t=.05;t<T;t+=.045){const a=1-t/T;g.globalAlpha=.25+a*.75;E(g,h.x+vx*t,h.y+vy*t+GRAV*t*t/2,2+a*3.500,undefined,col)}g.globalAlpha=1}
function parasol(p){g.save();g.translate(p.x,p.y-34);g.rotate(sin(clock*3)*.08);g.fillStyle='#2d8a66';g.beginPath();g.moveTo(-40,6);g.quadraticCurveTo(0,-34,40,6);g.quadraticCurveTo(0,-8,-40,6);g.fill();g.fillStyle='#6fce7f';g.beginPath();g.moveTo(-38,4);g.quadraticCurveTo(0,-32,30,-2);g.quadraticCurveTo(0,-16,-38,4);g.fill();Ln(g,[0,-10,0,10],3,'#2d8a66');g.restore()}
function flies(l,r){if(calm)return;for(let i=0;i<14;i++){const x=l+((i*137.5+sin(clock*.4+i)*30)%(r-l)+(r-l))%(r-l),y=330+sin(i*7)*230+sin(clock*.7+i*2)*18,a=Math.max(0,sin(clock*1.6+i*2.1));g.globalAlpha=a*.8;E(g,x,y,6,undefined,'#fff2a033');E(g,x,y,1.900,undefined,'#fff2a0');g.globalAlpha=1}}

/* ---------- page around the canvas ---------- */
function bg(){if(cw)bgC=mode==='home'?paint(homePal,3,1):paint(PAL[L.k],lv+20)}
function ui(){const h=mode==='home';$('home').hidden=!h;for(const i of['back','again','lab','sp'])$(i).hidden=h;$('hud').style.justifyContent=h?'flex-end':'';
  if(h){const all=save.n>=15,n=total();$('sub').textContent=all?'Merry Christmas!':n?`Powered by peanuts and poor judgement\n${n} of 45 lights lit`:'Powered by peanuts and poor judgement';$('play').textContent=all?'Play again':save.n?'Keep going':'Play';
    [...$('bs').children].forEach((b,i)=>{b.disabled=i>save.n;b.setAttribute('aria-label',`Level ${i+1}, ${LEVELS[i].n}, ${KIN[LEVELS[i].k]}${i>save.n?', locked':save.r[i]?`, ${save.r[i].s} of 3 bells`:''}`)});$('tip').textContent='';return}
  $('lab').textContent=`${lv+1}. ${L.n}`;
  $('tip').textContent=mode==='win'?'':drops>=4&&mode==='aim'?'Try matching the golden dots':L.tip;
  $('help').hidden=!(drops>=6&&mode==='aim')}
function panel(){const n=stars.filter(q=>q.got).length,last=lv===14,fin=last&&Object.keys(save.r).length>=15;$('ws').innerHTML=[0,1,2].map(i=>`<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="${i<n?'#ffd23f':'#efe0c4'}" stroke="${i<n?'#d98a12':'#dcc7a6'}" stroke-width="1.500" stroke-linejoin="round"><circle cx="12" cy="20" r="2"/><path d="M12 3c4 0 5.500 3 5.500 7 0 4 1 5.500 3 8h-17c2-2.500 3-4 3-8 0-4 1.500-7 5.500-7z"/></g></svg>`).join('');
  $('ws').setAttribute('aria-label',n+' of 3 bells');$('wt').textContent=last?'Merry Christmas!':n===3&&!drops?'Perfect toss!':['Safe landing!','Nice catch!','Lovely toss!','All three bells!'][n];
  $('wp').textContent=last?(fin?'Every little one made it, and the tree is shining for you.':'Every little one made it. The tree is waiting for you.'):n===3&&!drops?'Three bells and not a single tumble.':n===3?'Get them with no tumbles for a gold ring.':'More bells light more of the tree.';
  $('wn').textContent=last?'See the tree':'Next';$('win').hidden=false;ui();$('wn').focus({preventScroll:true})}
function size(){cw=innerWidth;ch=innerHeight;if(!cw||!ch)return;dpr=Math.min(2,devicePixelRatio||1);cv.width=cw*dpr;cv.height=ch*dpr;s=Math.min(cw/W,ch/H);ox=(cw-W*s)/2;oy=(ch-H*s)*.62;
  const Y=y=>oy+y*s+'px',h1=document.querySelector('#home h1');h1.style.fontSize=clamp(50*s,28,60)+'px';h1.style.top=Y(112);$('sub').style.top=Y(170);$('sub').style.fontSize=clamp(18*s,14,20)+'px';
  $('play').style.top=Math.min(oy+(GY+6)*s,ch-54)+'px';$('tip').style.top=Y(GY+11);$('tip').style.fontSize=clamp(18*s,15,20)+'px';$('help').style.top=Y(84);$('tip').style.maxWidth=cw/s<960?204*s+'px':'400px';
  [...$('bs').children].forEach((b,i)=>{const z=54*s*TS;Object.assign(b.style,{left:ox+tx(BP[i][0])*s-z/2+'px',top:oy+ty(BP[i][1])*s-z/2+'px',width:z+'px',height:z+'px'})});bg()}
$('bs').innerHTML=LEVELS.map((_,i)=>`<button class="b" id="b${i}"></button>`).join('');
$('bs').onclick=e=>{const b=e.target.closest('.b');if(b)start(+b.id.slice(1))};
$('play').onclick=()=>start(save.n>=15?0:save.n);$('back').onclick=home;$('again').onclick=$('wa').onclick=()=>start(lv);$('wn').onclick=()=>lv===14?home():start(lv+1);
$('skip').onclick=()=>{save.n=Math.max(save.n,lv+1);keep();lv===14?home():start(lv+1)};
const showSnd=()=>{$('wv').setAttribute('d',mute?'M17 9.500l5 5M22 9.500l-5 5':'M16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11');$('snd').setAttribute('aria-label',mute?'Turn sound on':'Turn sound off')};
$('snd').onclick=()=>{mute=!mute;if(mg)mg.gain.value=mute?0:.5;try{localStorage.setItem('trunk-mute',mute?'1':'0')}catch(e){}showSnd()};
addEventListener('pointerup',wake);addEventListener('keydown',wake);
let pid=null,p0=null;
cv.addEventListener('pointerdown',e=>{if(mode==='fly'){act();return}if(mode!=='aim'||pid!==null)return;pid=e.pointerId;p0={x:e.clientX,y:e.clientY};pull={x:0,y:0};aim.on=0;try{cv.setPointerCapture(pid)}catch(q){}});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==pid||!pull)return;const z=Math.max(s,.62);pull={x:(e.clientX-p0.x)/z,y:(e.clientY-p0.y)/z}});
cv.addEventListener('pointerup',e=>{if(e.pointerId!==pid)return;pid=null;if(pull)toss()});cv.addEventListener('pointercancel',e=>{if(e.pointerId===pid){pid=null;pull=null}});
addEventListener('keydown',e=>{if(mode==='home'||mode==='win'||e.target.tagName==='BUTTON'&&(e.key===' '||e.key==='Enter'))return;const k=e.key;if(k==='Escape')return home();if(k===' '){e.preventDefault();if(e.repeat)return;if(mode==='fly')act();else if(mode==='aim')aim.on?toss():aim.on=1;return}
  if(mode==='aim'&&k.startsWith('Arrow')){e.preventDefault();aim.on=1;if(k==='ArrowLeft')aim.a-=.03;if(k==='ArrowRight')aim.a+=.03;if(k==='ArrowUp')aim.f=Math.min(1,aim.f+.02);if(k==='ArrowDown')aim.f=Math.max(.2,aim.f-.02)}});
let last=0,acc=0;function frame(t){acc+=Math.min(.05,(t-last)/1000||0);last=t;while(acc>=DT){tick();acc-=DT}draw();requestAnimationFrame(frame)}
addEventListener('resize',size);
const boot=d=>{showSnd();size();d&&Number.isInteger(d.lv)&&d.lv<=save.n&&d.lv<15?start(d.lv):home();requestAnimationFrame(frame)};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({lv:mode==='home'?-1:lv}));hot?.ready?hot.ready(d=>boot(d&&d.lv>=0?d:null)):boot(null);
}
