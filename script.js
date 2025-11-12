// Basic Snake game using canvas and a grid
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('highScore');
const timeEl = document.getElementById('time');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const restartBtn = document.getElementById('restartBtn');

const CELL = 20;                 // grid cell size in px
const COLS = Math.floor(canvas.width / CELL);
const ROWS = Math.floor(canvas.height / CELL);

let snake = [{x: Math.floor(COLS/2), y: Math.floor(ROWS/2)}];
let dir = {x:1, y:0};            // current direction (grid steps)
let nextDir = dir;
let food = {};
let score = 0;
let speed = 8;                   // frames per second
let intervalId = null;
let running = false;
let startTime = 0;
let paused = false;

// High score from localStorage
let highScore = parseInt(localStorage.getItem('snake_high') || '0', 10);
highScoreEl.textContent = highScore;

// place first food
placeFood();

// Draw grid background
function drawGrid(){
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0,0,canvas.width,canvas.height);

  ctx.strokeStyle = 'rgba(255,255,255,0.03)';
  ctx.lineWidth = 1;
  // vertical lines
  for(let c=0;c<=COLS;c++){
    const x = c * CELL + 0.5;
    ctx.beginPath();
    ctx.moveTo(x,0);
    ctx.lineTo(x,canvas.height);
    ctx.stroke();
  }
  // horizontal lines
  for(let r=0;r<=ROWS;r++){
    const y = r * CELL + 0.5;
    ctx.beginPath();
    ctx.moveTo(0,y);
    ctx.lineTo(canvas.width,y);
    ctx.stroke();
  }
}

function draw(){
  drawGrid();

  // draw food
  ctx.fillStyle = '#ff6b6b';
  ctx.fillRect(food.x*CELL + 2, food.y*CELL + 2, CELL-4, CELL-4);

  // draw snake
  for(let i=0;i<snake.length;i++){
    ctx.fillStyle = (i===0) ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.6)';
    ctx.fillRect(snake[i].x*CELL + 2, snake[i].y*CELL + 2, CELL-4, CELL-4);
  }
}

function placeFood(){
  // find free cell
  while(true){
    const x = Math.floor(Math.random()*COLS);
    const y = Math.floor(Math.random()*ROWS);
    if(!snake.some(s => s.x === x && s.y === y)){
      food = {x,y}; break;
    }
  }
}

function update(){
  if(paused) return;

  // update direction
  dir = nextDir;

  // compute new head
  const head = {x: snake[0].x + dir.x, y: snake[0].y + dir.y};

  // wall collision (you can wrap instead by modulo)
  if(head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS){
    return gameOver();
  }

  // self-collision
  if(snake.some(seg => seg.x === head.x && seg.y === head.y)){
    return gameOver();
  }

  // add head
  snake.unshift(head);

  // food check
  if(head.x === food.x && head.y === food.y){
    score += 1;
    scoreEl.textContent = score;
    if(score > highScore){
      highScore = score;
      localStorage.setItem('snake_high', highScore);
      highScoreEl.textContent = highScore;
    }
    placeFood();
    // optional: speed up slightly
    if(score % 5 === 0) speed = Math.min(18, speed + 1);
  } else {
    snake.pop(); // move by removing tail
  }
}

function tick(){
  update();
  draw();
}

function startGame(){
  if(running) return;
  running = true;
  paused = false;
  startTime = Date.now();
  score = 0; snake = [{x: Math.floor(COLS/2), y: Math.floor(ROWS/2)}];
  dir = {x:1,y:0}; nextDir = dir;
  scoreEl.textContent = score;
  speed = 8;
  placeFood();
  if(intervalId) clearInterval(intervalId);
  intervalId = setInterval(tick, 1000/speed);
  updateClock();
}

function pauseGame(){
  paused = !paused;
  pauseBtn.textContent = paused ? 'Resume' : 'Pause';
}

function restartGame(){
  if(intervalId) clearInterval(intervalId);
  running = false;
  startGame();
}

function gameOver(){
  running = false;
  paused = false;
  if(intervalId) clearInterval(intervalId);
  alert('Game Over! Your score: ' + score);
}

// clock (time since start)
function updateClock(){
  if(!running) {
    timeEl.textContent = '00:00';
    return;
  }
  const now = Date.now();
  const diff = Math.floor((now - startTime) / 1000); // seconds
  const mm = String(Math.floor(diff/60)).padStart(2,'0');
  const ss = String(diff % 60).padStart(2,'0');
  timeEl.textContent = `${mm}:${ss}`;
  if(!paused && running) requestAnimationFrame(updateClock);
}

// keyboard controls
window.addEventListener('keydown', (e) => {
  const key = e.key;
  if(key === 'ArrowUp' || key === 'w'){
    if(dir.y !== 1) nextDir = {x:0,y:-1};
  } else if(key === 'ArrowDown' || key === 's'){
    if(dir.y !== -1) nextDir = {x:0,y:1};
  } else if(key === 'ArrowLeft' || key === 'a'){
    if(dir.x !== 1) nextDir = {x:-1,y:0};
  } else if(key === 'ArrowRight' || key === 'd'){
    if(dir.x !== -1) nextDir = {x:1,y:0};
  } else if(key === ' '){
    pauseGame();
  }
});

// buttons
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', pauseGame);
restartBtn.addEventListener('click', restartGame);

// initial draw
draw();
