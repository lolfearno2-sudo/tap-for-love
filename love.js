'use strict';

const phrases = [
  'Я люблю тебя',
  'Ты справишься',
  'Ты милая',
  'Ты умничка',
  'Ты ангелочек',
  'Я только твой',
  'Ты только моя',
  'Не расстраивайся никогда',
  'Всегда будь счастлива'
];

// Amplitude of each spoken phrase at 25 samples per second, for lip movement.
const shapes = [
  '115678997785466578876244654754322110',
  '01289655411296999998564334543222111',
  '01236666787657888887887754322110',
  '11258842116889998888862531354321110',
  '0016999876468654577774123231111100',
  '11469851111399997622762235577753221110',
  '1139993221399997333666555545655332111',
  '01478888755324999999787645545566413652344776421110',
  '0124668845447988863211111345744665975554564444322110'
];

const avatar = document.getElementById('avatar');
const phrase = document.getElementById('phrase');
const bubble = document.querySelector('.balloon');
const player = document.getElementById('player');
const sound = document.getElementById('sound');
const notice = document.getElementById('notice');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

let current = 0;
let bag = [];
function pickPhrase() {
  if (!bag.length) bag = phrases.map((_,i) => i);
  // The first draw in a round excludes the previous round's last line.
  const candidates = bag.filter(i => i !== current);
  const index = candidates[Math.floor(Math.random()*candidates.length)];
  bag.splice(bag.indexOf(index),1);
  return index;
}

let enabled = true;
let serial = 0;
let frame = 0;
let noticeId;
function rest() {
  cancelAnimationFrame(frame);
  avatar.classList.remove('talking');
}
function animateSpeech() {
  if (reduced.matches || player.paused || player.ended || !enabled) return rest();
  const sample = +(shapes[current][Math.floor(player.currentTime*25)] || '0');
  avatar.classList.toggle('talking', sample >= 3);
  avatar.style.setProperty('--open', .16+.84*Math.pow(sample/9,3));
  avatar.style.setProperty('--wide', .52+.48*sample/9);
  frame = requestAnimationFrame(animateSpeech);
}
function stop() {
  serial++;
  player.pause();
  rest();
}
function speak() {
  clearTimeout(noticeId);
  notice.textContent = '';
  stop();
  if (!enabled) return;
  const playId = serial;
  player.src = 'voice/'+(current+1)+'.mp3';
  player.play().then(() => {
    if (playId === serial) animateSpeech();
  }).catch(() => {
    if (playId !== serial) return;
    rest();
    notice.textContent = 'Звук не загрузился. Нажми ещё раз.';
    noticeId = setTimeout(() => {notice.textContent=''}, 3000);
  });
}
player.addEventListener('ended', rest);
sound.addEventListener('click', () => {
  enabled = !enabled;
  sound.setAttribute('aria-pressed', String(enabled));
  sound.title = enabled ? 'Выключить звук' : 'Включить звук';
  if (!enabled) stop();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });

const icon = id => '<svg aria-hidden="true" viewBox="0 0 80 80"><use href="#'+id+'"/></svg>';
const burst = document.getElementById('burst');
function hearts() {
  const box = document.querySelector('.paper').getBoundingClientRect();
  burst.replaceChildren();
  for (let i=0;i<14;i++) {
    const holder = document.createElement('span');
    holder.innerHTML = icon(i%4===1 ? 'glint':'sweet');
    const node = holder.firstElementChild;
    const size = Math.min(48,box.width*(.04+Math.random()*.075));
    const direction = i%2 ? -1 : 1;
    const x = direction*box.width*(.12+.24*Math.random());
    const y = (Math.random()-.5)*box.height*.5;
    const dx = direction*(.12+Math.random()*.26)*box.width;
    const rise = box.height*(.23+.38*Math.random());
    Object.assign(node.style, {
      width:size+'px',height:size+'px',color:'#fffad7',
      left:box.left+box.width/2+x-size/2+'px',
      top:box.top+box.height*.52+y+'px'
    });
    burst.append(node);
    const fly = node.animate([
      {transform:'scale(.15)',opacity:0},
      {opacity:1,offset:.21},
      {opacity:1,transform:'translate('+dx*.75+'px,'+-rise*.5+'px) rotate('+direction*23+'deg) scale(1)',offset:.59},
      {opacity:0,transform:'translate('+dx+'px,'+-rise+'px) rotate('+direction*45+'deg) scale(.6)'}
    ],{duration:700+Math.random()*550,delay:Math.random()*140,fill:'both',easing:'ease-out'});
    fly.onfinish=()=>node.remove();
  }
}

let smileId;
let motion;
avatar.addEventListener('click', () => {
  current = pickPhrase();
  phrase.textContent = phrases[current];
  phrase.classList.toggle('long', phrases[current].length>15);
  speak();
  clearTimeout(smileId);
  avatar.dataset.pose = ['joy','right','wink','joy','left','wink','left','right','joy'][current];
  smileId = setTimeout(()=>{avatar.dataset.pose=''}, 1250);
  if (reduced.matches || !bubble.animate) return;
  motion?.cancel();
  motion = bubble.animate([
    {transform:'translateY(7px) scale(.89)',opacity:.68},
    {transform:'translateY(-2px) scale(1.04)',opacity:1,offset:.6},
    {transform:'none',opacity:1}
  ],{duration:350,easing:'ease-out'});
  hearts();
});

function wallpaper() {
  const paper = document.getElementById('writing');
  const fontSize = parseFloat(getComputedStyle(paper).fontSize);
  const w = innerWidth,h = innerHeight;
  const repeatX = Math.ceil((w+.3*h)/(fontSize*9))+3;
  const repeatY = Math.ceil((h+.3*w)/(fontSize*2.72))+2;
  const line = ('<span>Соня, я тебя люблю</span>'+icon('scribble')).repeat(repeatX);
  paper.innerHTML = ('<div class="row">'+line+'</div>').repeat(repeatY);
  const desktop = [
    ['sweet',12,18,94,-18],['glint',19,15,30,5],['glint',7,32,22,-10],
    ['flower',23,36,62,6],['scribble',11,48,55,-17],['glint',26,55,36,9],
    ['sweet',18,71,90,14],['sweet',12,76,44,-12],['glint',8,65,26,-5],
    ['flower',29,87,66,-13],['glint',10,91,16,5],['scribble',26,8,35,21],
    ['flower',77,12,61,-15],['glint',86,21,22,7],['sweet',82,34,109,17],
    ['sweet',89,29,49,-16],['glint',72,30,29,3],['glint',92,43,34,9],
    ['scribble',76,54,58,18],['flower',91,65,65,-18],['glint',72,74,28,2],
    ['sweet',80,82,81,-19],['glint',94,88,19,-8],['scribble',63,92,34,13]
  ];
  const mobile = [
    ['sweet',13,9,52,-20],['glint',24,6,19,9],['flower',65,9,36,11],
    ['glint',7,34,22,-5],['scribble',90,34,32,12],
    ['sweet',8,47,41,-16],['glint',96,54,22,-10],
    ['sweet',90,64,54,17],['sweet',95,58,25,-9],
    ['flower',10,69,40,-7],['glint',15,79,23,-6],
    ['scribble',76,91,32,13],['glint',92,85,20,5],['sweet',23,91,50,-11]
  ];
  const small=w<755;
  const scale=small ? Math.min(1.24,w/390,h/740) : Math.min(1.5,w/1280,h/760);
  document.getElementById('decorations').innerHTML=(small?mobile:desktop).map(([name,x,y,s,a],i) =>
    '<i class="'+name+'" style="--x:'+x+'%;--y:'+y+'%;--size:'+s*scale+'px;--a:'+a+'deg;--lag:-'+(i*1.35)+'s">'+icon(name)+'</i>'
  ).join('');
}
wallpaper();
let resize;
window.addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(wallpaper,140)});
