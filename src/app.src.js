import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const press=(g,b)=>$$('button',g).forEach(x=>x.setAttribute('aria-pressed',x===b));
// lane: the runner walks towards the fortress as you read
const secs=['fit','towers','game','editions','get'].map(i=>document.getElementById(i)),lane=$('#lane'),pins=$$('.track a');let st;
function walk(){
  const y=scrollY+innerHeight*.45,t=secs.map(s=>s.getBoundingClientRect().top+scrollY),P=[0,.1,.3,.5,.7,.9,1],Y=[innerHeight*.45,...t,t[4]+secs[4].offsetHeight*.6];
  let w=1;for(let i=0;i<6;i++)if(y<Y[i+1]){w=P[i]+(P[i+1]-P[i])*Math.max(0,(y-Y[i])/(Y[i+1]-Y[i]));break}
  lane.style.setProperty('--w',w.toFixed(4));pins.forEach((p,i)=>p.classList.toggle('on',w>=P[i+1]-.002&&(i==4||w<P[i+2]-.002)));
  lane.classList.add('walk');clearTimeout(st);st=setTimeout(()=>lane.classList.remove('walk'),160)}
addEventListener('scroll',walk,{passive:true});addEventListener('resize',walk);walk();
// comparison slider
const K=[['Ballista','5,324'],['Cannon','4,611'],['Flame','4,617'],['Frost','4,132'],['Lightning','4,150'],['Totem','4,084'],['Fortress','5,952']];
const src=(n,l,k='Material')=>`i/${n==='Fortress'?'':'Tower_'}${n}_L${l}_${k}.webp`;let cur='Ballista',mode='lvl';const cmp=$('#cmp'),rg=$('input',cmp);
function show(){const L=mode==='lvl';$('.a',cmp).src=L?src(cur,1):src(cur,3,'Wire');$('.b',cmp).src=src(cur,3);
  $('.a',cmp).alt=L?`${cur}, level 1`:`${cur} wireframe`;$('.b',cmp).alt=`${cur}, level 3`;$('.tag.l',cmp).textContent=L?'Level 1':'Wireframe';$('.tag.r',cmp).textContent=L?'Level 3':'Final'}
const setX=v=>cmp.style.setProperty('--x',v+'%');rg.addEventListener('input',()=>{touched=1;setX(rg.value)});let touched=0;
K.forEach(([n,t])=>{const li=document.createElement('li');li.innerHTML=`<button aria-pressed="${n===cur}"><img src="${src(n,3)}" alt="" loading="lazy"><span>${n}</span><span>${t} tris</span></button>`;li.firstChild.onclick=e=>{cur=n;press($('#pick'),li.firstChild);show()};$('#pick').append(li)});
$$('[data-m]').forEach(b=>b.onclick=()=>{mode=b.dataset.m;press(b.parentNode,b);show()});show();
// one short nudge so the slider explains itself
if(!calm)new IntersectionObserver((e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();const s=performance.now();(function f(n){if(touched)return;const k=(n-s)/1700;setX(k>=1?50:50+Math.sin(k*Math.PI*2)*24);if(k<1)requestAnimationFrame(f)})(s)},{threshold:.6}).observe(cmp);
// clips
const vid=(f,n,s='')=>`<figure><video src="v/${f}.mp4" poster="v/${f}.jpg" muted loop playsinline preload="none"></video><figcaption>${n}${s&&`<small>${s}</small>`}</figcaption></figure>`;
$('#fx').innerHTML=K.slice(0,6).map(([n])=>vid('fx_'+n.toLowerCase(),n)).join('');
$('#foes').innerHTML=[['runner','Runner','3,000 tris, 19 bones'],['crusher','Crusher','2,750 tris, 11 bones'],['slime','Slime','1,587 tris, 8 bones']].map(a=>vid('en_'+a[0],a[1],a[2])).join('');
const io=new IntersectionObserver(e=>e.forEach(x=>x.isIntersecting?x.target.play().catch(()=>{}):x.target.pause()),{rootMargin:'120px'});$$('video').forEach(v=>io.observe(v));
// stages
$$('#lvls button').forEach(b=>b.onclick=()=>{const i=b.dataset.i;press(b.parentNode,b);$('#lvl').src=`i/Gameplay60_Showcase${i}_01.webp`;$('#lvl').alt=`Stage ${i} island in game`});
// 3D
const M=[['Crusher','crusher','2,750 triangles, 11 bones, 5 clips. The defeat clip is in the video above.',2.7],['Ballista L3','ballistaD','5,324 triangles. The weapon is a separate mesh, so it can aim.',5.4],['Royal Fortress L3','fortress','5,952 triangles, the heaviest asset in the pack.',8.4]];
const stage=$('#stage');let go;
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();boot()}},{rootMargin:'500px'}).observe(stage);
M.forEach((m,i)=>{const b=document.createElement('button');b.textContent=m[0];b.setAttribute('aria-pressed',!i);b.onclick=()=>{press($('#models'),b);go&&go(i)};$('#models').append(b)});$('#fact').textContent=M[0][2];
function boot(){let R;try{R=new T.WebGLRenderer({canvas:$('canvas',stage),antialias:true,alpha:true})}catch(e){$('.load').textContent='3D view needs WebGL';return}
  R.setPixelRatio(Math.min(devicePixelRatio,2));R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
  const S=new T.Scene(),C=new T.PerspectiveCamera(32,1,.1,60);S.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.75;
  const sun=new T.DirectionalLight('#fff0d2',2.6);sun.position.set(-4,8,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-4,right:4,top:6,bottom:-3});sun.shadow.normalBias=.03;S.add(sun);
  const fl=new T.Mesh(new T.CircleGeometry(9,48),new T.ShadowMaterial({opacity:.22}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;S.add(fl);
  const O=new OrbitControls(C,R.domElement);O.enableDamping=true;O.enablePan=false;O.enableZoom=false;O.maxPolarAngle=1.52;O.autoRotate=!calm;O.autoRotateSpeed=1.1;O.addEventListener('start',()=>O.autoRotate=false);
  stage.addEventListener('wheel',e=>{O.enableZoom=e.ctrlKey},{capture:true,passive:true});stage.addEventListener('touchstart',e=>{O.enableZoom=e.touches.length>1},{capture:true,passive:true});
  const L=new GLTFLoader(),cache={};let cur,mix,vis=true,tk=0;
  go=async i=>{const m=M[i],id=++tk;$('#fact').textContent=m[2];stage.classList.remove('ok');
    const g=cache[i]||(cache[i]=await L.loadAsync(`a/${m[1]}.glb`));if(id!==tk)return;if(cur)S.remove(cur);cur=g.scene;
    cur.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;if(/ground/i.test(o.material.name)){o.material.alphaTest=.4;o.material.transparent=false;o.castShadow=false}}});S.add(cur);
    const bx=new T.Box3().setFromObject(cur),c=bx.getCenter(new T.Vector3());O.target.set(0,c.y,0);O.minDistance=m[3]*.7;O.maxDistance=m[3]*2.2;C.position.set(.55,.42,1).normalize().multiplyScalar(m[3]*1.75).add(O.target);
    const cl=$('#clips');cl.innerHTML='';mix=null;if(g.animations.length){mix=new T.AnimationMixer(cur);let ac;g.animations.forEach((a,k)=>{const b=document.createElement('button');b.textContent=a.name;b.setAttribute('aria-pressed',!k);b.onclick=()=>{press(cl,b);const n=mix.clipAction(a).reset().play();ac&&ac!==n&&n.crossFadeFrom(ac,.2);ac=n};cl.append(b);if(!k)b.onclick()})}
    stage.classList.add('ok')};
  const fit=()=>{const w=stage.clientWidth,h=stage.clientHeight;R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix()};new ResizeObserver(fit).observe(stage);fit();
  new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(stage);const ck=new T.Clock();
  R.setAnimationLoop(()=>{const d=ck.getDelta();if(!vis||window.__stop)return;mix&&mix.update(Math.min(d,.1));O.update();R.render(S,C)});
  const i=$$('#models button').findIndex(b=>b.getAttribute('aria-pressed')==='true');go(i).catch(()=>$('.load').textContent='Model did not load');}
