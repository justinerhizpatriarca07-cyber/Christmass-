// ===== EDIT THESE =====
const NAME = "Jarineth";   // or open the site with ?to=AnyName
const MESSAGE = "Sana maging masaya at puno ng pagmamahal ang Pasko mo. I love you! ❤️  (Tap the screen ✨)";
// ======================

const $ = s => document.querySelector(s);
const who = new URLSearchParams(location.search).get('to') ?? NAME;
$('#name').textContent = who ? who + ' ❤' : '';

const cv = $('#c'), g = cv.getContext('2d');
let W, H, S, cx, baseY;
function resize(){
  const d = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  cv.width = W*d; cv.height = H*d; g.setTransform(d,0,0,d,0,0);
  S = Math.min(W/2.5, H*.52/2.2);   // pixels per world unit
  cx = W/2; baseY = H*.79;
}
addEventListener('resize', resize); resize();

const R = (a=1,b=0) => b + Math.random()*(a-b);
const TAU = Math.PI*2;
const clamp = v => Math.max(0, Math.min(1, v));
const ease = t => { t = clamp(t); const c = 1.7; return 1 + (c+1)*Math.pow(t-1,3) + c*Math.pow(t-1,2); };

// ---- pre-drawn sprites (fast on phones) ----
function sprite(size, draw){ const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size/2); return c; }
const glow = color => sprite(64,(x,r)=>{
  const q = x.createRadialGradient(r,r,0,r,r,r);
  q.addColorStop(0,'#fff'); q.addColorStop(.18,color); q.addColorStop(.45,color+'55'); q.addColorStop(1,color+'00');
  x.fillStyle = q; x.fillRect(0,0,64,64);
});
const needle = (col, tip) => sprite(48,(x,r)=>{
  x.lineCap = 'round';
  for(let i=0;i<22;i++){
    const a = R(TAU), l = R(23,10);
    x.strokeStyle = Math.random()<.25 ? tip : col; x.lineWidth = R(2.4,1);
    x.beginPath(); x.moveTo(r,r); x.lineTo(r+Math.cos(a)*l, r+Math.sin(a)*l*.6+4); x.stroke();
  }
});
const ball = (light, mid, dark) => sprite(96,(x)=>{
  const q = x.createRadialGradient(36,38,3,48,52,40);
  q.addColorStop(0,light); q.addColorStop(.45,mid); q.addColorStop(1,dark);
  x.fillStyle = q; x.beginPath(); x.arc(48,52,38,0,TAU); x.fill();
  x.fillStyle = '#d9b45a'; x.fillRect(40,6,16,11);
  x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.ellipse(34,37,9,6,-.7,0,TAU); x.fill();
});

const needles = ['#0f4d2c','#17663a','#1f7a45','#0b3a24'].map(c => needle(c,'#6fbf7f'));
const balls = [ball('#ffb3b3','#d1182b','#4d0009'), ball('#fff4c2','#eaa919','#6b4200'), ball('#ffffff','#e8ddc4','#877a5e')];
const lights = ['#ffd257','#ff5a5a','#7fd4ff','#ffffff'].map(glow);
const gold = lights[0], white = lights[3];

// ---- build the tree (y goes up from 0 to 2) ----
const items = [];
const HT = 2, radius = y => .98*(1-y/HT) + .04;
function add(img, y, a, r, size, delay, extra={}){ items.push({img,y,a,r,size,delay,...extra}); }

const TIERS = 11;
const COUNT = Math.min(innerWidth,innerHeight) < 500 ? 2100 : 3000;
for(let i=0;i<COUNT;i++){
  const y = .16 + (HT-.2)*(1-Math.sqrt(Math.random()));
  const droop = 1 - ((y*TIERS/HT)%1)*.3;   // layered branches
  const r = radius(y)*droop*Math.sqrt(R(1,.12));
  add(needles[i%4], y, R(TAU), r, R(.19,.12)*(1-y/HT*.4), y*.9+R(.25));
}
// spiral string lights
for(let i=0;i<170;i++){
  const t = i/170, y = .22 + t*1.65;
  add(i%9===4?lights[1]:gold, y, t*TAU*5.5, radius(y)*1.03, .085, 1.4+t*1.2, {light:true, ph:R(TAU)});
}
// tiny sparkles
for(let i=0;i<90;i++){
  const y = R(1.85,.2);
  add(lights[i%4], y, R(TAU), radius(y)*R(1,.6), .06, 2+R(1), {light:true, ph:R(TAU)});
}
// baubles, spread with the golden angle
for(let i=0;i<34;i++){
  const t = (i+.5)/34, y = .22 + (1-Math.sqrt(1-t*.93))*1.75;
  add(balls[i%3], y, i*2.39996, radius(y)*.98, R(.17,.13)*(1-y/HT*.3), 2.2+i*.05, {ball:true, ph:R(TAU)});
}

// ---- snow, bursts, gifts ----
const snow = Array.from({length:170},()=>({x:R(1),y:R(1),z:R(1,.3),ph:R(TAU)}));
let sparks = [];
function burst(x,y){
  const img = lights[Math.random()*4|0];
  for(let i=0;i<46;i++){ const a=R(TAU), v=R(190,40); sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,img:i%5?img:gold}); }
  for(let i=0;i<7;i++) sparks.push({x,y,vx:R(70,-70),vy:R(-60,-150),life:1.6,heart:true,s:R(24,14)});
}

// ---- drag to spin, tap for fireworks ----
let angle = 0, spin = .35, down = null;
cv.addEventListener('pointerdown', e => { down = {x:e.clientX, sx:e.clientX, sy:e.clientY}; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => { if(!down) return; const dx = e.clientX-down.x; angle += dx*.01; spin = dx*.25; down.x = e.clientX; });
cv.addEventListener('pointerup', e => { if(down && Math.hypot(e.clientX-down.sx, e.clientY-down.sy)<8) burst(e.clientX,e.clientY); down = null; });
cv.addEventListener('pointercancel', () => down = null);

function project(x,y,z){
  const p = 4.5/(4.5 - z);
  return {x: cx + x*S*p, y: baseY - (y*S + z*S*.16)*p, p};
}
function drawImg(img,x,y,s){ g.drawImage(img, x-s/2, y-s/2, s, s); }

function gift(px, size, box, ribbon, t){
  const s = ease((t-3)/.8) * size*S; if(s<=0) return;
  const x = cx + px*S, y = baseY + .09*S;
  g.fillStyle = box; g.fillRect(x-s/2, y-s*.8, s, s*.8);
  g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x+s*.2, y-s*.8, s*.3, s*.8);
  g.fillStyle = box; g.fillRect(x-s*.56, y-s*.98, s*1.12, s*.22);
  g.fillStyle = ribbon; g.fillRect(x-s*.09, y-s*.98, s*.18, s*.98);
  g.strokeStyle = ribbon; g.lineWidth = s*.08;
  for(const k of [-1,1]){ g.beginPath(); g.ellipse(x+k*s*.16, y-s*1.08, s*.17, s*.09, k*-.5, 0, TAU); g.stroke(); }
}

function star(x,y,r,rot){
  g.save(); g.translate(x,y);
  g.globalCompositeOperation = 'lighter';
  drawImg(gold,0,0,r*7);
  g.rotate(rot*.4);
  g.strokeStyle = 'rgba(255,230,150,.25)'; g.lineWidth = 1.5;
  for(let i=0;i<12;i++){ g.rotate(TAU/12); g.beginPath(); g.moveTo(0,r*1.3); g.lineTo(0,r*(2.4+(i%2))); g.stroke(); }
  g.rotate(-rot*.4);
  g.globalCompositeOperation = 'source-over';
  g.scale(Math.max(.35,Math.abs(Math.cos(rot))),1);
  g.fillStyle = '#ffe27a'; g.shadowColor = '#ffb700'; g.shadowBlur = 25;
  g.beginPath();
  for(let i=0;i<10;i++){ const a = i*Math.PI/5 - Math.PI/2, q = i%2 ? r*.45 : r; g.lineTo(Math.cos(a)*q, Math.sin(a)*q); }
  g.fill(); g.restore();
}

// ---- main loop ----
let last = 0, time = 0;
function frame(now){
  const dt = Math.min((now-last)/1000 || 0, .05); last = now; time += dt;
  if(!down){ spin += (.35-spin)*dt*1.5; angle += spin*dt; }
  g.clearRect(0,0,W,H);

  // snowy ground glow
  g.save(); g.translate(cx, baseY+.04*S); g.scale(1,.24);
  const q = g.createRadialGradient(0,0,0,0,0,S*1.7);
  q.addColorStop(0,'rgba(235,250,255,.8)'); q.addColorStop(.45,'rgba(190,230,235,.3)'); q.addColorStop(1,'rgba(190,230,235,0)');
  g.fillStyle = q; g.beginPath(); g.arc(0,0,S*1.7,0,TAU); g.fill(); g.restore();

  // trunk
  g.fillStyle = '#4a2c17'; g.fillRect(cx-.08*S, baseY-.35*S, .16*S, .37*S*ease(time));

  // tree, sorted back to front
  for(const o of items){
    const a = o.a + angle;
    o.z = Math.cos(a)*o.r; o.x = Math.sin(a)*o.r;
  }
  items.sort((a,b)=>a.z-b.z);
  for(const o of items){
    const s = ease((time-o.delay)/.8); if(s<=0) continue;
    const p = project(o.x, o.y, o.z), size = o.size*S*p.p*s;
    if(o.light){
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = .55 + .45*Math.sin(time*3+o.ph);
      drawImg(o.img, p.x, p.y, size*1.7);
      g.globalCompositeOperation = 'source-over';
    } else {
      g.globalAlpha = 1;
      drawImg(o.img, p.x, p.y + (o.ball ? Math.sin(time*2+o.ph)*1.5 : 0), size);
      if(o.ball){ g.globalAlpha = Math.max(0,Math.sin(time*2.5+o.ph))*.7; drawImg(white, p.x-size*.14, p.y-size*.1, size*.45); }
    }
  }
  g.globalAlpha = 1;

  const sp = ease((time-2.6)/1);
  if(sp>0) star(cx, baseY-(HT+.05)*S, .14*S*sp, time*1.6);

  gift(-.72,.34,'#c2182f','#ffd76a',time);
  gift(-.4,.23,'#f2e8d0','#c2182f',time-.25);
  gift(.68,.3,'#1c6fa8','#ffffff',time-.5);

  // snow
  for(const f of snow){
    f.y += dt*.07*f.z; f.x += Math.sin(time+f.ph)*dt*.012;
    if(f.y>1.02){ f.y = -.02; f.x = R(1); }
    g.fillStyle = `rgba(255,255,255,${f.z*.8})`;
    g.beginPath(); g.arc(f.x*W, f.y*H, f.z*2.4, 0, TAU); g.fill();
  }

  // fireworks and hearts
  sparks = sparks.filter(k => k.life>0);
  for(const k of sparks){
    k.life -= dt*.9; k.x += k.vx*dt; k.y += k.vy*dt;
    k.vy += (k.heart?20:110)*dt; k.vx *= .985;
    g.globalAlpha = clamp(k.life);
    if(k.heart){ g.fillStyle='#ff5c7a'; g.font=`${k.s}px serif`; g.fillText('❤',k.x,k.y); }
    else { g.globalCompositeOperation='lighter'; drawImg(k.img,k.x,k.y,18*k.life); g.globalCompositeOperation='source-over'; }
  }
  g.globalAlpha = 1;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// opening fireworks, then random ones
setTimeout(()=>{ burst(W*.22,H*.3); setTimeout(()=>burst(W*.78,H*.34),400); }, 3200);
setInterval(()=>{ if(!document.hidden) burst(R(W*.9,W*.1), R(H*.4,H*.2)); }, 6000);

// typewriter message
const chars = Array.from(MESSAGE); let n = 0;
setTimeout(function type(){ $('#msg').textContent = chars.slice(0,++n).join(''); if(n<chars.length) setTimeout(type,45); }, 3600);

// ---- music box: Jingle Bells, made in the browser (no audio file) ----
const F = {C:523.25,D:587.33,E:659.25,F:698.46,G:783.99};
const tune = "E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 E1 D1 D1 E1 D2 G2 E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 G1 G1 F1 D1 C4"
  .split(' ').map(n => [F[n[0]], +n.slice(1)]);
let ac, timer, playing = false, i = 0;
function note(){
  const [f,len] = tune[i], t = ac.currentTime;
  for(const [mul,vol] of [[1,.12],[2,.04],[3,.015]]){
    const o = ac.createOscillator(), v = ac.createGain();
    o.frequency.value = f*mul; v.gain.setValueAtTime(vol,t); v.gain.exponentialRampToValueAtTime(.0001,t+.9);
    o.connect(v).connect(ac.destination); o.start(t); o.stop(t+1);
  }
  const rest = i === tune.length-1 ? 900 : 0;
  i = (i+1) % tune.length;
  timer = setTimeout(note, len*260 + rest);
}
$('#music').onclick = () => {
  playing = !playing;
  clearTimeout(timer);
  if(playing){ ac ||= new (window.AudioContext||window.webkitAudioContext)(); ac.resume(); note(); }
  $('#music').textContent = playing ? '❚❚ Pause music' : '♪ Play music';
};
