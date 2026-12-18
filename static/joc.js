const element = id => document.getElementById(id);
const ctx = document.querySelector('canvas').getContext('2d');
const tecles = new Set();
const estels = Array.from({length:160}, () => [Math.random()*800,Math.random()*500,Math.random()*1.5+.25]);
let joc = novaPartida();
joc.estat = 'inici';
let record=0;
try { record=millorMarca(0,window.localStorage); } catch { /* Emmagatzematge desactivat. */ }

function cercle(x,y,r,color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x,y,r,0,Math.PI*2);
  ctx.fill();
}

function meteorit(m) {
  ctx.save();
  ctx.translate(m.x,m.y);
  const cua = ctx.createLinearGradient(0,-80,0,0);
  cua.addColorStop(0,'#ff754000');
  cua.addColorStop(1,'#ff8545cc');
  ctx.fillStyle = cua;
  ctx.beginPath();
  ctx.moveTo(-19,0); ctx.lineTo(0,-80); ctx.lineTo(19,0); ctx.fill();
  cercle(0,0,20,'#ffac60');
  cercle(0,-2,17,'#c45337');
  cercle(-6,-7,6,'#813143');
  cercle(8,4,4,'#813143');
  cercle(-7,9,3,'#ff965b');
  ctx.restore();
}

function dibuixa() {
  ctx.clearRect(0,0,800,500);
  for (const [x,y,r] of estels) cercle(x,y,r,'#c5dcff99');
  if (joc.estat==='inici') {
    for (const [x,y] of [[85,145],[645,80],[715,394],[146,373]]) meteorit({x,y});
  }
  joc.meteorits.forEach(meteorit);
  ctx.save();
  ctx.translate(joc.x,joc.y);
  ctx.shadowBlur=14; ctx.shadowColor='#50ffee';
  ctx.fillStyle='#5af0ee';
  ctx.beginPath(); ctx.moveTo(-6,10); ctx.lineTo(0,32); ctx.lineTo(6,10); ctx.fill();
  ctx.fillStyle='#eef7ff';
  ctx.beginPath(); ctx.moveTo(0,-22); ctx.lineTo(19,16); ctx.lineTo(0,10); ctx.lineTo(-19,16); ctx.fill();
  cercle(0,0,6,'#2464bc');
  if (joc.escut>0) {
    cercle(0,0,31,'#70ffe631');
    ctx.strokeStyle='#75fff2'; ctx.lineWidth=2; ctx.stroke();
  }
  ctx.restore();
  element('escut').textContent=joc.escut>0 ? 'Escut · '+joc.escut.toFixed(1)+' s' : '';
  element('vides').textContent=joc.vides;
  element('nivell').textContent=nivell(joc);
  element('record').textContent=record;
  element('punts').textContent=joc.punts;
}

function inicia() {
  joc=novaPartida();
  element('panell').hidden=true;
  tecles.clear();
}
element('juga').onclick=inicia;
window.addEventListener('keydown', e => {
  if (e.code==='KeyP' && !e.repeat && ['jugant','pausa'].includes(joc.estat)) {
    pausa(joc);
    element('titol').textContent='Pausa';
    element('missatge').textContent='Prem P per continuar';
    element('juga').hidden=true;
    element('panell').hidden=joc.estat!=='pausa';
  }
  if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
    e.preventDefault();
    tecles.add(e.key);
  }
});
window.addEventListener('keyup', e => tecles.delete(e.key));
window.addEventListener('blur', () => tecles.clear());

let anterior=performance.now();
function fotograma(ara) {
  let temps=Math.min((ara-anterior)/1000,0.1);
  anterior=ara;
  if (joc.estat==='jugant') {
    const direccio=Number(tecles.has('ArrowRight'))-Number(tecles.has('ArrowLeft'));
    while (temps>0) {
      const dt=Math.min(temps,1/120);
      pas(joc,dt,direccio);
      temps-=dt;
    }
    if (joc.punts>record) {
      record=joc.punts;
      try { record=millorMarca(record,window.localStorage); } catch { /* Mantén la marca en memòria. */ }
    }
    if (joc.estat==='fi') {
      element('juga').hidden=false;
      element('titol').textContent='Fi de partida';
      element('missatge').textContent='Punts: '+joc.punts+' · Rècord: '+record;
      element('juga').textContent='Torna a jugar';
      element('panell').hidden=false;
    }
  }
  dibuixa();
  requestAnimationFrame(fotograma);
}
requestAnimationFrame(fotograma);
