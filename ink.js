const $ = s => document.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const zen = $('.zen-toggle');
const still = () => reduced.matches || document.documentElement.classList.contains('zen');
let last = 0, tick = 0;
const lines = [
  'and I’m currently brewing something new',
  'a forecast, not a promise',
  'somewhere between a sentence and a receipt',
  'my 2014 portfolio says oi',
  'time limit exceeded, 2011',
  'a snark or two',
  'these curls are Bézier curves',
  'new shirt, same Breno'
];
function tape(id, phrases, speed) {
  const words=$(id), ribbon=words.closest('.tape');
  const unit=document.createDocumentFragment();
  for(let i=0;i<3;i++) for(const phrase of phrases){
    const tile=document.createElementNS(words.namespaceURI,'tspan');
    tile.setAttribute('class','tile'); tile.textContent='◆';
    unit.append(phrase+'　',tile,'　');
  }
  words.replaceChildren(unit.cloneNode(true));
  const period=words.getComputedTextLength();
  for(let i=0;i<Math.ceil(screen.width/period)+2;i++) words.append(unit.cloneNode(true));
  return {words,ribbon,period,speed,offset:0,at:0,bend:0,aim:0,band:ribbon.querySelector('.band'),baseline:ribbon.querySelector('defs path')};
}
const greetings=['oi, eu sou o', 'hi, I am', 'hola, soy', 'salut, moi c’est', 'こんにちは、ブレノです', 'γεια, είμαι ο'];
const tapes=[tape('#words',lines,.032),tape('#hello-words',greetings,-.018)];
function drawWave(tape) {
  const width=document.documentElement.clientWidth, flat=document.documentElement.classList.contains('zen');
  let band='', base='';
  for(let x=-120;x<width+120;x+=20){
    const y=flat ? 36 : 36+7*Math.sin(x/135)+tape.bend*Math.exp(-((x-tape.at)**2)/18000);
    band+=`${band?'L':'M'}${x} ${y.toFixed(2)}`;
    base+=`${base?'L':'M'}${x} ${(y+7).toFixed(2)}`;
  }
  tape.band.setAttribute('d',band); tape.baseline.setAttribute('d',base);
}
function wave(){tapes.forEach(drawWave);}
function flow(now) {
  for(const tape of tapes){
    tape.offset=(tape.offset+Math.min(50,now-(last||now))*tape.speed+tape.period)%tape.period;
    tape.words.setAttribute('startOffset',-tape.offset);
    if(tape.bend!==tape.aim){
      tape.bend=Math.abs(tape.aim-tape.bend)<.04 ? tape.aim : tape.bend+(tape.aim-tape.bend)*.18;
      drawWave(tape);
    }
  }
  last=now; tick=requestAnimationFrame(flow);
}
function sync() {
  cancelAnimationFrame(tick); last=0;
  for(const tape of tapes)tape.bend=tape.aim=0;
  wave();
  if(!still())tick=requestAnimationFrame(flow);
}
function ripple(e) {
  if(still())return;
  let nearest, distance=27;
  for(const tape of tapes){
    tape.aim=0;
    const dy=e.clientY-tape.ribbon.getBoundingClientRect().top-36-7*Math.sin(e.clientX/135);
    if(Math.abs(dy)<distance){nearest=tape; distance=Math.abs(dy); nearest.delta=dy;}
  }
  if(nearest){nearest.at=e.clientX;nearest.aim=nearest.delta*.22*Math.min(1,(27-distance)/5);}
}
function release(){for(const tape of tapes)tape.aim=0;}
window.addEventListener('pointermove',ripple,{passive:true});
window.addEventListener('blur',release);document.addEventListener('pointerleave',release);
window.addEventListener('pointerup',release);
window.addEventListener('resize',wave); reduced.addEventListener('change',sync);
zen.addEventListener('click',()=>{
  const on=document.documentElement.classList.toggle('zen');
  zen.setAttribute('aria-pressed',on);
  document.querySelector('meta[name="theme-color"]').content=on?'#f7fbff':'#f4ebd9';
  sync();
});
sync();

async function wakePortrait(){
  const card=$('.sleeve'), img=$('figure img');
  const response=await fetch(img.src);
  if(!response.ok)return;
  const art=document.importNode(new DOMParser().parseFromString(await response.text(),'image/svg+xml').documentElement,true);
  art.setAttribute('role','img');art.setAttribute('aria-label',img.alt);img.replaceWith(art);
  const pupils=art.querySelectorAll('[id$="-pupil"]');
  function reset(){
    for(const p of pupils)p.style.translate='';
    card.style.removeProperty('--drift');card.style.removeProperty('--rise');
  }
  function follow(e){
    if(still())return;
    const b=art.getBoundingClientRect(),dx=e.clientX-b.x-b.width/2,dy=e.clientY-b.y-b.height*.43;
    const range=Math.max(b.width*.32,Math.hypot(dx,dy));
    const x=dx/range,y=dy/range;
    for(const p of pupils)p.style.translate=`${x*8}px ${y*5}px`;
    card.style.setProperty('--drift',`${-x*8}px`);card.style.setProperty('--rise',`${-y*4}px`);
  }
  window.addEventListener('pointermove',follow,{passive:true});document.addEventListener('pointerleave',reset);
  zen.addEventListener('click',reset);window.addEventListener('blur',reset);reduced.addEventListener('change',reset);
}
wakePortrait().catch(()=>{});
