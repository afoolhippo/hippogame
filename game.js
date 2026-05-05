// ===== iPhone誤操作対策 =====
document.addEventListener("gesturestart", e => e.preventDefault());
document.addEventListener("dblclick", e => e.preventDefault(), { passive: false });

// ===== 基本 =====
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const dialogBox = document.getElementById("dialogBox");
const talkBtn = document.getElementById("talkBtn");
const stopBtn = document.getElementById("stopBtn");

const BASE_W = 320;
const BASE_H = 288;
const SIZE = 48;

let currentMap = "field";
let gameMode = "map";

let key = null;
let hasKey = false;
let nurarihyonDefeated = false;

let enemyHP = 20;
let battleTimeLeft = 10;
let countdown = 3;
let isCountingDown = false;

let flashTimer = 0;
let shakeTimer = 0;
let shakePower = 0;

let encounterIntroTimer = 0;
let encounterFlash = 0;

let treasureOpenTimer = 0;
let messageTimer = 0;

// ===== 画像 =====
const load = src => { const i = new Image(); i.src = src; return i; };

const mapField = load("assets/map.png");
const mapCave  = load("assets/map2.png");
const caveIcon = load("assets/doukutsu.png");
const hippo    = load("assets/hippo.png");
const nurarihyonImg = load("assets/nurarihyon.png");
const gameClearImg = load("assets/gameclear.png");
const takarabakoImg = load("assets/takarabako.png");

// ===== 音 =====
const seTap = new Audio("assets/tap.mp3");
const seClear = new Audio("assets/clear.mp3");
const seNurarihyon = new Audio("assets/nurarihyon.mp3");

// ===== プレイヤー =====
const player = { x: 140, y: 200 };

// ===== NPC =====
const npc = {
  x: 120,
  y: 100,
  text: "合言葉はbakanakabaじゃ・・・"
};

// ===== ぬらりひょん =====
const enemy = { x: 230, y: 90, w: SIZE, h: SIZE };

// ===== 宝箱 =====
const treasure = { x: 200, y: 120, w: SIZE, h: SIZE };

// ===== リサイズ（★ここが今回の本体修正） =====
function resize(){
  const controlsH = 145;
  const dialogH = 74;
  const marginH = 10;

  const usableH = innerHeight - controlsH - dialogH - marginH;
  const scale = Math.min(innerWidth / BASE_W, usableH / BASE_H);

  const displayW = BASE_W * scale;
  const displayH = BASE_H * scale;

  canvas.width = BASE_W;
  canvas.height = BASE_H;

  canvas.style.width = displayW + "px";
  canvas.style.height = displayH + "px";

  const gameArea = document.getElementById("gameArea");
  if (gameArea) {
    gameArea.style.width = displayW + "px";
  }
}

addEventListener("resize", resize);
resize();

// ===== 入力 =====
document.addEventListener("keydown", e => key = e.key);
document.addEventListener("keyup", () => key = null);

document.querySelectorAll("[data-key]").forEach(b => {
  b.onpointerdown = e => {
    e.preventDefault();
    key = b.dataset.key;
  };
  b.onpointerup = () => key = null;
});

// ===== メッセージ =====
function showMessage(text, duration = 180){
  dialogBox.textContent = text;
  messageTimer = duration;
}

function updateMessage(){
  if (messageTimer > 0) {
    messageTimer--;
    if (messageTimer <= 0) dialogBox.textContent = "";
  }
}

// ===== 当たり判定 =====
function hit(a, b){
  return (
    a.x < b.x + b.w &&
    a.x + SIZE > b.x &&
    a.y < b.y + b.h &&
    a.y + SIZE > b.y
  );
}

// ===== 戦闘開始 =====
function startBattle(){
  gameMode = "battle";
  enemyHP = 20;
  battleTimeLeft = 10;
  countdown = 3;
  isCountingDown = true;

  seNurarihyon.play();
}

// ===== 更新 =====
function update(){
  updateMessage();

  if (gameMode === "map") {
    if (key === "ArrowUp") player.y -= 2;
    if (key === "ArrowDown") player.y += 2;
    if (key === "ArrowLeft") player.x -= 2;
    if (key === "ArrowRight") player.x += 2;

    if (!nurarihyonDefeated && hit(player, enemy)) {
      startBattle();
    }
  }

  if (gameMode === "battle") {
    if (isCountingDown) {
      countdown -= 1/60;
      if (countdown <= 0) isCountingDown = false;
      return;
    }

    battleTimeLeft -= 1/60;

    if (battleTimeLeft <= 0) {
      if (enemyHP <= 0) {
        hasKey = true;
        nurarihyonDefeated = true;
        showMessage("ぬらりひょんを倒した！カギを手に入れた！");
        gameMode = "map";
      } else {
        showMessage("逃げられた…");
        gameMode = "map";
      }
    }
  }
}

// ===== 描画 =====
function draw(){
  ctx.clearRect(0,0,BASE_W,BASE_H);

  ctx.drawImage(mapField,0,0,BASE_W,BASE_H);

  if (!nurarihyonDefeated) {
    ctx.drawImage(nurarihyonImg, enemy.x, enemy.y, SIZE, SIZE);
  }

  ctx.drawImage(hippo, player.x, player.y, SIZE, SIZE);

  ctx.drawImage(takarabakoImg, treasure.x, treasure.y, SIZE, SIZE);
}

// ===== 戦闘描画 =====
canvas.addEventListener("pointerdown", e=>{
  e.preventDefault();

  if (gameMode !== "battle") return;
  if (isCountingDown) return;

  enemyHP--;
  seTap.play();
});

// ===== ループ =====
function loop(){
  update();
  draw();
  requestAnimationFrame(loop);
}

// ===== スタート =====
document.getElementById("titleImage").onclick = () => {
  document.getElementById("titleScreen").classList.add("hidden");
  document.getElementById("gameScreen").classList.remove("hidden");
  loop();
};