// ===== iPhone誤操作対策 =====
document.addEventListener("gesturestart", e => {
  e.preventDefault();
});

document.addEventListener("dblclick", e => {
  e.preventDefault();
}, { passive: false });

// ===== DOM =====
const titleScreen = document.getElementById("titleScreen");
const gameScreen = document.getElementById("gameScreen");
const resultScreen = document.getElementById("resultScreen");

const titleImage = document.getElementById("titleImage");
const startBtn = document.getElementById("startBtn");

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const dialogBox = document.getElementById("dialogBox");
const talkBtn = document.getElementById("talkBtn");
const stopBtn = document.getElementById("stopBtn");

const secretBtn = document.getElementById("secretBtn");
const shareBtn = document.getElementById("shareBtn");
const retryBtn = document.getElementById("retryBtn");
const homeBtn = document.getElementById("homeBtn");

// ===== 基本 =====
const BASE_W = 320;
const BASE_H = 288;
const SIZE = 48;

let currentMap = "field";
let gameMode = "title";
// title / map / startFade / encounterIntro / battle / battleMessage / treasureOpen / clear

let key = null;
let mapChangeCooldown = 0;
let justEnteredCave = 0;
let canExitCave = false;

let hasKey = false;
let nurarihyonDefeated = false;

let enemyHP = 20;
let battleTimeLeft = 10;
let battleMessage = "";
let victoryWaitTimer = 0;

let countdown = 3;
let isCountingDown = false;

let flashTimer = 0;
let shakeTimer = 0;
let shakePower = 0;

let fadeAlpha = 0;
let isFading = false;

let encounterIntroTimer = 0;
let encounterFlash = 0;
let treasureOpenTimer = 0;
let footCooldown = 0;
let messageTimer = 0;

let loopStarted = false;

// ===== 画像 =====
const load = src => {
  const i = new Image();
  i.src = src;
  return i;
};

const mapField = load("assets/map.png");
const mapCave  = load("assets/map2.png");
const caveIcon = load("assets/doukutsu.png");
const hippo    = load("assets/hippo.png");
const nurarihyonImg = load("assets/nurarihyon.png");
const gameClearImg = load("assets/gameclear.png");

const npcImgs = [
  load("assets/npc1.png"),
  load("assets/npc2.png"),
  load("assets/npc3.png"),
  load("assets/npc4.png")
];

const takarabakoImg = load("assets/takarabako.png");

// ===== 音 =====
const music1 = new Audio("assets/music1.mp3");
const music2 = new Audio("assets/music2.mp3");
const music3 = new Audio("assets/music3.mp3");

const seStart = new Audio("assets/enter.mp3");
const seMove  = new Audio("assets/enter2.mp3");
const seGet   = new Audio("assets/get.mp3");
const seTap   = new Audio("assets/tap.mp3");
const seNurarihyon = new Audio("assets/nurarihyon.mp3");
const seFoot  = new Audio("assets/foot.mp3");
const seClear = new Audio("assets/clear.mp3");

// BGMはそのまま、ピコピコ系SEは全体的に約50%へ
[music1, music2, music3].forEach(a => {
  a.volume = 0.6;
});

[seStart, seMove, seGet, seTap, seNurarihyon, seFoot, seClear].forEach(a => {
  a.volume = 0.3;
});

seNurarihyon.volume = 0.35;
seFoot.volume = 0.18;
seClear.volume = 0.35;

// ===== プレイヤー =====
const player = { x: 140, y: 200 };

// ===== NPC =====
const npcsField = [
  {
    x: 100,
    y: 80,
    text: "茄子を食べたら、健康になれるかな？",
    afterText: "ぬらりひょんを倒したんだね！ 洞窟の宝箱を調べてみよう。",
    img: npcImgs[0],
    music: music1
  },
  {
    x: 200,
    y: 150,
    text: "生姜焼きを食べた僕は、しょうがないと呟いた・・・",
    afterText: "すごい！ そのカギ、きっと洞窟で使えるよ。",
    img: npcImgs[1],
    music: music2
  },
  {
    x: 50,
    y: 200,
    text: "歯磨きしようぜ！",
    afterText: "ぬらりひょん退治おめでとう！ 宝箱へ急げ！",
    img: npcImgs[2],
    music: music3
  }
];

const caveNPC = {
  x: 140,
  y: 120,
  text: "合言葉はbakanakabaじゃ・・・",
  afterText: "合言葉はbakanakabaじゃ・・・忘れるでないぞ。",
  img: npcImgs[3]
};

const treasure = {
  x: caveNPC.x + 60,
  y: caveNPC.y - 40,
  w: SIZE,
  h: SIZE
};

function getNPCs() {
  return currentMap === "field" ? npcsField : [caveNPC];
}

// ===== ぬらりひょん =====
const nurarihyonEnemy = {
  x: 230,
  y: 90,
  w: SIZE,
  h: SIZE
};

// ===== 洞窟 =====
const caveEntrance = {
  x: BASE_W / 2 - SIZE / 2,
  y: 10,
  w: SIZE,
  h: SIZE
};

const caveSpawn = {
  x: BASE_W / 2 - SIZE / 2,
  y: BASE_H - SIZE - 10
};

const caveExit = {
  x: caveSpawn.x + 10,
  y: caveSpawn.y + 10,
  w: SIZE - 20,
  h: SIZE - 20
};

// ===== リサイズ =====
function resize() {
  const controlsH = 145;
  const dialogH = dialogBox ? (dialogBox.offsetHeight || 74) : 74;
  const marginH = 12;

  const viewportH =
    window.visualViewport
      ? window.visualViewport.height
      : window.innerHeight;

  const usableH = Math.max(240, viewportH - controlsH - dialogH - marginH);
  const scale = Math.min(window.innerWidth / BASE_W, usableH / BASE_H);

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

window.addEventListener("resize", resize);

if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", resize);
}

resize();

// ===== メッセージ =====
function showMessage(text, duration = 180, isHtml = false) {
  messageTimer = duration;

  if (isHtml) {
    dialogBox.innerHTML = text;
  } else {
    dialogBox.textContent = text;
  }

  resize();
}

function closeDialog() {
  messageTimer = 0;
  dialogBox.textContent = "";
  talkBtn.textContent = "話す";
  resize();
}

function updateMessage() {
  if (gameMode === "clear") return;
  if (gameMode === "treasureOpen") return;

  if (messageTimer > 0) {
    messageTimer--;

    if (messageTimer <= 0) {
      closeDialog();
    }
  }
}

// ===== 入力 =====
document.addEventListener("keydown", e => {
  if (gameMode !== "map") return;
  key = e.key;
});

document.addEventListener("keyup", () => {
  key = null;
});

document.querySelectorAll("[data-key]").forEach(b => {
  b.onpointerdown = e => {
    e.preventDefault();

    if (gameMode !== "map") return;

    key = b.dataset.key;
  };

  b.onpointerup = e => {
    e.preventDefault();
    key = null;
  };

  b.onpointercancel = () => {
    key = null;
  };
});

// ===== 音停止 =====
function stopAllMusic() {
  [music1, music2, music3].forEach(a => {
    a.pause();
    a.currentTime = 0;
  });
}

if (stopBtn) {
  stopBtn.onclick = () => {
    stopAllMusic();
  };
}

function playFootstep() {
  if (footCooldown > 0) return;

  seFoot.currentTime = 0;
  seFoot.playbackRate = 0.9 + Math.random() * 0.2;
  seFoot.play().catch(() => {});

  footCooldown = 18;
}

// ===== 当たり判定 =====
function isHit(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + SIZE > b.x &&
    a.y < b.y + b.h &&
    a.y + SIZE > b.y
  );
}

// ===== エンカウント予兆 =====
function startEncounterIntro() {
  gameMode = "encounterIntro";
  key = null;
  closeDialog();
  stopAllMusic();

  encounterIntroTimer = 90;
  encounterFlash = 0;
}

function updateEncounterIntro() {
  encounterIntroTimer--;

  if (encounterIntroTimer <= 10 && encounterFlash === 0) {
    encounterFlash = 10;
  }

  if (encounterIntroTimer <= 0) {
    startBattle();
  }
}

function drawEncounterIntro() {
  draw();

  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.fillRect(20, 105, BASE_W - 40, 70);

  ctx.strokeStyle = "black";
  ctx.strokeRect(20, 105, BASE_W - 40, 70);

  ctx.fillStyle = "black";
  ctx.font = "14px monospace";
  ctx.fillText("ぬらりひょんが", 85, 135);
  ctx.fillText("うごめいている……", 75, 158);

  if (encounterFlash > 0) {
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, BASE_W, BASE_H);
    encounterFlash--;
  }
}

// ===== ミニゲーム開始 =====
function startBattle() {
  gameMode = "battle";
  key = null;

  stopAllMusic();

  seNurarihyon.currentTime = 0;
  seNurarihyon.play().catch(() => {});

  shakeTimer = 25;
  shakePower = 4;

  enemyHP = 20;
  battleTimeLeft = 10;
  battleMessage = "";
  victoryWaitTimer = 0;

  countdown = 3;
  isCountingDown = true;

  flashTimer = 0;
  fadeAlpha = 0;
  isFading = false;

  closeDialog();
}

// ===== canvasタップ =====
canvas.addEventListener("pointerdown", e => {
  e.preventDefault();

  if (gameMode !== "battle") return;
  if (isCountingDown) return;

  enemyHP = Math.max(0, enemyHP - 1);

  seTap.currentTime = 0;
  seTap.play().catch(() => {});

  flashTimer = 5;

  if (enemyHP <= 0) {
    winBattle();
  }
}, { passive: false });

function updateBattle() {
  if (gameMode !== "battle") return;

  if (isCountingDown) {
    countdown -= 1 / 60;

    if (countdown <= 0) {
      isCountingDown = false;
    }

    return;
  }

  battleTimeLeft -= 1 / 60;

  if (flashTimer > 0) flashTimer--;

  if (battleTimeLeft <= 0) {
    if (enemyHP <= 0) {
      winBattle();
    } else {
      loseBattle();
    }
  }
}

function winBattle() {
  hasKey = true;
  nurarihyonDefeated = true;

  battleMessage = "ぬらりひょんを倒した！\n何かのカギを手に入れた！";
  victoryWaitTimer = 240;

  isFading = false;
  fadeAlpha = 0;

  gameMode = "battleMessage";

  seGet.cloneNode().play().catch(() => {});
}

function loseBattle() {
  gameMode = "map";
  battleMessage = "";
  victoryWaitTimer = 0;

  player.x = nurarihyonEnemy.x - SIZE - 20;
  player.y = nurarihyonEnemy.y + SIZE + 30;

  clampPlayer();

  showMessage("逃げられた……もう一度挑戦しよう！", 180);
}

function updateBattleMessage() {
  if (gameMode !== "battleMessage") return;

  if (victoryWaitTimer > 0) {
    victoryWaitTimer--;

    if (victoryWaitTimer <= 0) {
      isFading = true;
    }

    return;
  }

  if (isFading) {
    fadeAlpha += 0.03;

    if (fadeAlpha >= 1) {
      fadeAlpha = 1;
      isFading = false;

      gameMode = "map";

      player.x = nurarihyonEnemy.x - SIZE - 20;
      player.y = nurarihyonEnemy.y + SIZE + 30;

      clampPlayer();
    }
  }
}

// ===== 会話＆宝箱 =====
talkBtn.onpointerdown = e => {
  e.preventDefault();

  if (gameMode !== "map") return;

  if (currentMap === "cave" && isHit(player, treasure)) {
    if (!hasKey) {
      showMessage("カギがかかっている……どこかにカギを持つ者がいるようだ。", 220);
      return;
    }

    stopAllMusic();

    seClear.currentTime = 0;
    seClear.play().catch(() => {});

    gameMode = "treasureOpen";
    treasureOpenTimer = 180;

    showMessage("カチャ……宝箱が開いた！", 9999);
    talkBtn.textContent = "・・・";

    return;
  }

  for (let n of getNPCs()) {
    const dx = (player.x + SIZE / 2) - (n.x + SIZE / 2);
    const dy = (player.y + SIZE / 2) - (n.y + SIZE / 2);

    if (Math.sqrt(dx * dx + dy * dy) < 40) {
      const text =
        (nurarihyonDefeated && n.afterText)
          ? n.afterText
          : n.text;

      showMessage(text, 220);

      stopAllMusic();

      if (!nurarihyonDefeated && n.music) {
        n.music.currentTime = 0;
        n.music.play().catch(() => {});
      }

      return;
    }
  }
};

// ===== 宝箱開封 =====
function updateTreasureOpen() {
  treasureOpenTimer--;

  if (treasureOpenTimer <= 0) {
    showResultScreen();
  }
}

function drawTreasureOpen() {
  draw();
}

// ===== RESULT =====
function showResultScreen() {
  gameMode = "clear";
  key = null;

  stopAllMusic();

  gameScreen.classList.add("hidden");
  resultScreen.classList.remove("hidden");
}

if (secretBtn) {
  secretBtn.onclick = () => {
    window.location.href =
      "https://bakanakaba.wixsite.com/afoolhippo/portfolio";
  };
}

if (shareBtn) {
  shareBtn.onclick = () => {
    const text =
`ぬらりひょんを倒した！👻🦛🗝️

隠しサイトを発見……
「バカなカバの大冒険」

無料ブラウザゲーム
https://afoolhippo.github.io/hippogame/

#バカなカバの大冒険
#カバゲーセン`;

    const url =
      "https://twitter.com/intent/tweet?text=" +
      encodeURIComponent(text);

    window.open(url, "_blank");
  };
}

if (retryBtn) {
  retryBtn.onclick = () => {
    location.reload();
  };
}

if (homeBtn) {
  homeBtn.onclick = () => {
    window.location.href =
      "https://afoolhippo.github.io/home/?skipTitle=1";
  };
}

// ===== マップ切り替え =====
function checkMapChange() {
  if (mapChangeCooldown > 0) return;
  if (gameMode !== "map") return;

  if (currentMap === "field" && isHit(player, caveEntrance)) {
    currentMap = "cave";

    player.x = caveSpawn.x;
    player.y = caveSpawn.y;

    seMove.cloneNode().play().catch(() => {});

    mapChangeCooldown = 20;
    justEnteredCave = 30;
    canExitCave = false;
  }

  else if (
    currentMap === "cave" &&
    canExitCave &&
    isHit(player, caveExit) &&
    player.y > caveSpawn.y + 5
  ) {
    currentMap = "field";

    player.x = caveEntrance.x;
    player.y = caveEntrance.y + 60;

    seMove.cloneNode().play().catch(() => {});

    mapChangeCooldown = 20;
  }
}

// ===== 画面制限 =====
function clampPlayer() {
  player.x = Math.max(0, Math.min(BASE_W - SIZE, player.x));
  player.y = Math.max(0, Math.min(BASE_H - SIZE, player.y));
}

// ===== ぬらりひょん接触 =====
function checkNurarihyonEncounter() {
  if (gameMode !== "map") return;
  if (currentMap !== "field") return;
  if (nurarihyonDefeated) return;

  if (isHit(player, nurarihyonEnemy)) {
    startEncounterIntro();
  }
}

// ===== 通常描画 =====
function draw() {
  ctx.clearRect(0, 0, BASE_W, BASE_H);

  ctx.drawImage(
    currentMap === "field" ? mapField : mapCave,
    0,
    0,
    BASE_W,
    BASE_H
  );

  if (currentMap === "field") {
    ctx.drawImage(caveIcon, caveEntrance.x, caveEntrance.y, SIZE, SIZE);

    if (!nurarihyonDefeated) {
      ctx.drawImage(
        nurarihyonImg,
        nurarihyonEnemy.x,
        nurarihyonEnemy.y,
        SIZE,
        SIZE
      );
    }
  }

  getNPCs().forEach(n => {
    ctx.drawImage(n.img, n.x, n.y, SIZE, SIZE);
  });

  if (currentMap === "cave") {
    ctx.drawImage(takarabakoImg, treasure.x, treasure.y, SIZE, SIZE);
  }

  ctx.drawImage(hippo, player.x, player.y, SIZE, SIZE);
}

// ===== 開始フェード =====
function updateStartFade() {
  fadeAlpha -= 0.03;

  if (fadeAlpha <= 0) {
    fadeAlpha = 0;
    gameMode = "map";
  }
}

function drawStartFade() {
  draw();

  ctx.fillStyle = `rgba(0,0,0,${fadeAlpha})`;
  ctx.fillRect(0, 0, BASE_W, BASE_H);
}

// ===== ミニゲーム描画 =====
function drawBattle() {
  let offsetX = 0;
  let offsetY = 0;

  if (shakeTimer > 0) {
    offsetX = (Math.random() - 0.5) * shakePower * 2;
    offsetY = (Math.random() - 0.5) * shakePower * 2;
    shakeTimer--;
  }

  ctx.save();
  ctx.translate(offsetX, offsetY);

  ctx.fillStyle = "white";
  ctx.fillRect(-10, -10, BASE_W + 20, BASE_H + 20);

  if (flashTimer % 2 === 0) {
    ctx.drawImage(nurarihyonImg, 120, 35, 80, 80);
  }

  ctx.fillStyle = "black";
  ctx.font = "14px monospace";

  if (isCountingDown) {
    ctx.font = "30px monospace";
    ctx.fillText(Math.ceil(countdown), 145, 160);
    ctx.restore();
    return;
  }

  ctx.font = "14px monospace";
  ctx.fillText("ぬらりひょんがあらわれた！", 55, 140);
  ctx.fillText("画面をタップして攻撃だ！", 58, 162);

  const maxHpWidth = 220;
  const hpX = 50;
  const hpY = 185;
  const hpH = 18;

  const hpWidth = maxHpWidth * (enemyHP / 20);

  let hpColor = "green";

  if (enemyHP <= 5) {
    hpColor = "red";
  } else if (enemyHP <= 10) {
    hpColor = "gold";
  }

  ctx.strokeStyle = "black";
  ctx.strokeRect(hpX, hpY, maxHpWidth, hpH);

  ctx.fillStyle = hpColor;
  ctx.fillRect(hpX, hpY, hpWidth, hpH);

  ctx.fillStyle = "black";
  ctx.fillText(`HP: ${enemyHP} / 20`, 112, 225);
  ctx.fillText(`残り: ${Math.max(0, Math.ceil(battleTimeLeft))}秒`, 112, 245);

  ctx.restore();
}

function drawBattleMessage() {
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, BASE_W, BASE_H);

  ctx.drawImage(nurarihyonImg, 120, 45, 80, 80);

  ctx.fillStyle = "black";
  ctx.font = "14px monospace";

  const paragraphs = battleMessage.split("\n");
  let y = 165;

  paragraphs.forEach(p => {
    const lines = splitText(p, 18);

    lines.forEach(line => {
      ctx.fillText(line, 35, y);
      y += 22;
    });

    y += 8;
  });

  if (isFading) {
    ctx.fillStyle = `rgba(0,0,0,${fadeAlpha})`;
    ctx.fillRect(0, 0, BASE_W, BASE_H);
  }
}

function splitText(text, count) {
  const result = [];

  for (let i = 0; i < text.length; i += count) {
    result.push(text.slice(i, i + count));
  }

  return result;
}

// ===== ループ =====
function loop() {
  updateMessage();

  if (footCooldown > 0) footCooldown--;

  if (gameMode === "startFade") {
    updateStartFade();
    drawStartFade();
  }

  else if (gameMode === "map") {
    let moved = false;

    if (key) {
      if (key === "ArrowUp") {
        player.y -= 2;
        moved = true;
      }

      if (key === "ArrowDown") {
        player.y += 2;
        moved = true;
      }

      if (key === "ArrowLeft") {
        player.x -= 2;
        moved = true;
      }

      if (key === "ArrowRight") {
        player.x += 2;
        moved = true;
      }
    }

    if (moved) playFootstep();

    if (mapChangeCooldown > 0) mapChangeCooldown--;
    if (justEnteredCave > 0) justEnteredCave--;

    if (currentMap === "cave") {
      if (Math.abs(player.y - caveSpawn.y) > 5) {
        canExitCave = true;
      }
    }

    clampPlayer();
    checkMapChange();
    checkNurarihyonEncounter();
    draw();
  }

  else if (gameMode === "encounterIntro") {
    updateEncounterIntro();
    drawEncounterIntro();
  }

  else if (gameMode === "battle") {
    updateBattle();
    drawBattle();
  }

  else if (gameMode === "battleMessage") {
    updateBattleMessage();
    drawBattleMessage();
  }

  else if (gameMode === "treasureOpen") {
    updateTreasureOpen();
    drawTreasureOpen();
  }

  requestAnimationFrame(loop);
}

// ===== スタート =====
function startGame() {
  if (gameMode !== "title") return;

  [music1, music2, music3].forEach(a => {
    a.play().then(() => a.pause()).catch(() => {});
  });

  seStart.cloneNode().play().catch(() => {});

  titleScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");

  fadeAlpha = 1;
  gameMode = "startFade";

  resize();

  if (!loopStarted) {
    loopStarted = true;
    loop();
  }
}

if (titleImage) {
  titleImage.onclick = startGame;
}

if (startBtn) {
  startBtn.onclick = startGame;
}