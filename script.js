const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const startBtn = document.getElementById('start');
const restartBtn = document.getElementById('restart');

const W = canvas.width; const H = canvas.height;

let player, obstacles, lastSpawn, spawnInterval, running, score, lastTime;

function reset() {
  player = {w:40,h:12,x:W/2-20,y:H-30,speed:280};
  obstacles = [];
  lastSpawn = 0;
  spawnInterval = 800;
  running = false;
  score = 0;
  lastTime = 0;
  updateScore();
}

function startGame(){ reset(); running = true; startBtn.style.display='none'; restartBtn.style.display='none'; requestAnimationFrame(loop); }

function endGame(){ running = false; restartBtn.style.display = 'inline-block'; ctx.fillStyle='rgba(0,0,0,0.45)'; ctx.fillRect(0,H/2-40,W,90); ctx.fillStyle='#ffccd5'; ctx.font='28px sans-serif'; ctx.textAlign='center'; ctx.fillText('Game Over', W/2, H/2); }

function updateScore(){ scoreEl.textContent = 'Score: ' + Math.floor(score); }

function spawn(){
  const w = 20 + Math.random()*40;
  const x = Math.random()*(W-w-20)+10;
  const speed = 120 + Math.random()*120 + score*0.2;
  obstacles.push({x,y: -20,w,h: w*0.6, speed});
}

const keys = {};
window.addEventListener('keydown', e=>{ keys[e.key.toLowerCase()]=true; if(['arrowleft','arrowright'].includes(e.key.toLowerCase())) e.preventDefault(); });
window.addEventListener('keyup', e=>{ keys[e.key.toLowerCase()]=false; });

function loop(ts){
  if(!lastTime) lastTime = ts; const dt = (ts-lastTime)/1000; lastTime = ts;
  ctx.clearRect(0,0,W,H);

  if(running){
    // spawn
    lastSpawn += dt*1000;
    if(lastSpawn > spawnInterval){ lastSpawn = 0; spawn(); if(spawnInterval>350) spawnInterval -= 6; }

    // move player
    if(keys['arrowleft'] || keys['a']) player.x -= player.speed*dt;
    if(keys['arrowright'] || keys['d']) player.x += player.speed*dt;
    player.x = Math.max(6, Math.min(W-player.w-6, player.x));

    // move obstacles
    for(let i=obstacles.length-1;i>=0;i--){
      const o = obstacles[i];
      o.y += o.speed*dt;
      if(o.y > H+50) obstacles.splice(i,1);
    }

    // collision
    for(const o of obstacles){
      if(rectsOverlap(player.x, player.y, player.w, player.h, o.x, o.y, o.w, o.h)){
        endGame();
      }
    }

    // update score
    score += dt*10;
    updateScore();
  }

  drawScene();
  if(running) requestAnimationFrame(loop);
}

function rectsOverlap(x1,y1,w1,h1,x2,y2,w2,h2){
  return x1 < x2+w2 && x1+w1 > x2 && y1 < y2+h2 && y1+h1 > y2;
}

function drawScene(){
  // draw obstacles
  for(const o of obstacles){
    const g = ctx.createLinearGradient(o.x,o.y,o.x,o.y+o.h);
    g.addColorStop(0,'#ff9b9b'); g.addColorStop(1,'#ff5d7a');
    ctx.fillStyle = g;
    ctx.fillRect(o.x, o.y, o.w, o.h);
    ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(o.x+4,o.y+4,o.w-8, o.h-4);
  }

  // draw player
  ctx.fillStyle = '#7dd3fc'; ctx.fillRect(player.x, player.y, player.w, player.h);
  ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(player.x+2, player.y+2, player.w-4, player.h-2);
}

startBtn.addEventListener('click', ()=>{ startGame(); });
restartBtn.addEventListener('click', ()=>{ reset(); startGame(); });

// init
reset(); drawScene();
