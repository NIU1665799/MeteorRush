function novaPartida() {
  return {x:400, y:450, punts:0, vides:3, escut:0, temps:0, meteorits:[], estat:'jugant'};
}

function pas(j, dt, direccio, aleatori=Math.random) {
  if (j.estat !== 'jugant') return;
  j.escut = Math.max(0,j.escut-dt);
  if (j.escut < 1e-9) j.escut=0;
  j.x = Math.min(782, Math.max(18, j.x + direccio * 400 * dt));
  for (const m of j.meteorits) {
    m.y += velocitat(j) * dt;
    if (Math.hypot(j.x-m.x, j.y-m.y) <= 38) {
      m.retirat = true;
      if (j.escut>0) continue;
      j.vides--;
      if (j.vides>0) j.escut=2;
      if (!j.vides) {
        j.estat = 'fi';
        j.meteorits = [];
        return;
      }
    } else if (m.y > 520) {
      j.punts++;
      m.retirat = true;
    }
  }
  j.meteorits = j.meteorits.filter(m => !m.retirat);
  j.temps += dt;
  if (j.temps >= 0.85 - 1e-10) {
    j.temps -= 0.85;
    j.meteorits.push({x:20 + aleatori()*760, y:-20});
  }
}

function nivell(j) { return 1+Math.floor(j.punts/10); }
function velocitat(j) { return 180+25*(nivell(j)-1); }

function pausa(j) {
  if (j.estat==='jugant') j.estat='pausa';
  else if (j.estat==='pausa') j.estat='jugant';
}

function millorMarca(punts, magatzem) {
  const clau='meteorRush.record';
  const anterior=Number(magatzem.getItem(clau)) || 0;
  if (punts>anterior) magatzem.setItem(clau,String(punts));
  return Math.max(punts,anterior);
}
