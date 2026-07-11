/* -------------------------------------------------------------
 * 소화기관 미로탐험: 영양소 변신 대작전 - Game Engine
 * ------------------------------------------------------------- */

// --- 1. Sound Effects Generator (Web Audio API) ---
class SoundEffects {
  constructor() {
    this.ctx = null;
  }
  
  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playEat() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(350, t);
    osc.frequency.exponentialRampToValueAtTime(900, t + 0.12);
    
    gain.gain.setValueAtTime(0.1, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.12);
    
    osc.start(t);
    osc.stop(t + 0.12);
  }

  playTransform() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // Ascending arpeggio chord
    const freqs = [261.63, 329.63, 392.00, 523.25, 659.25]; // C4, E4, G4, C5, E5
    freqs.forEach((freq, index) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + index * 0.08);
      
      gain.gain.setValueAtTime(0, t + index * 0.08);
      gain.gain.linearRampToValueAtTime(0.12, t + index * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.01, t + index * 0.08 + 0.18);
      
      osc.start(t + index * 0.08);
      osc.stop(t + index * 0.08 + 0.22);
    });
  }

  playHit() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, t);
    osc.frequency.linearRampToValueAtTime(50, t + 0.22);
    
    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.22);
    
    osc.start(t);
    osc.stop(t + 0.22);
  }

  playGameOver() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const freqs = [196.00, 164.81, 130.81, 110.00]; // G3, E3, C3, A2
    freqs.forEach((freq, index) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t + index * 0.2);
      
      gain.gain.setValueAtTime(0.15, t + index * 0.2);
      gain.gain.exponentialRampToValueAtTime(0.01, t + index * 0.2 + 0.35);
      
      osc.start(t + index * 0.2);
      osc.stop(t + index * 0.2 + 0.4);
    });
  }

  playWin() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // Joyful fanfare
    const notes = [261.63, 329.63, 392.00, 523.25, 392.00, 523.25, 783.99, 1046.50];
    const delays = [0, 0.08, 0.16, 0.24, 0.32, 0.40, 0.48, 0.60];
    
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + delays[idx]);
      
      gain.gain.setValueAtTime(0.1, t + delays[idx]);
      gain.gain.exponentialRampToValueAtTime(0.01, t + delays[idx] + 0.35);
      
      osc.start(t + delays[idx]);
      osc.stop(t + delays[idx] + 0.4);
    });
  }
}

const sfx = new SoundEffects();

// --- 2. Level Grid Maps Configuration ---
const TILE_SIZE = 40;

// Symbol Meanings:
// '#' : Wall (1)
// '.' : Walkable path (0)
// ' ' : Walkable path (0)
// 'O' : Stone obstacle (2) - Blocks movement, no damage
// 'A' : Acid pool (3) - Blocks movement & deals damage
// 'S' : Spawning position (Set player coordinates, parsed as empty 0)
// 'G' : Goal portal (5)
// 'X' : Amylase item (10) - Stage 1
// '1' : Maltase item (11) - Stage 3
// '2' : Sucrase item (12) - Stage 3
// '3' : Lactase item (13) - Stage 3

const STAGE_1_MAP = [
  "########################################",
  "#S        #                            #",
  "#   X     #                            #",
  "#         #   ######################   #",
  "#######   #   #                    #   #",
  "#     #   #   #   ##############   #   #",
  "#     #   #   #   #            #   #   #",
  "#     #   #   #   #            #   #   G",
  "#     #   #   #   #            #   #   #",
  "#     #   #   #   ##############   #####",
  "#     #   #   #                        #",
  "#     #   #####   ######################",
  "#     #                                #",
  "########################################"
];

const STAGE_2_MAP = [
  "##############################",
  "#S                           #",
  "#      O    AAAAAA           #",
  "#           AAAAAA           #",
  "#                            #",
  "##########################   #",
  "#                            #",
  "#          AAAAA             #",
  "#          AAAAA             #",
  "#                            #",
  "#   ##########################",
  "#                            #",
  "#               AAAAAA       #",
  "#               AAAAAA       #",
  "#                            #",
  "##########################   #",
  "#                            #",
  "#      AAAAA                 #",
  "#      AAAAA                 #",
  "#                            #",
  "#   ##########################",
  "#                            #",
  "#                 AAAAAA     #",
  "#                 AAAAAA     #",
  "#                            #",
  "##########################   #",
  "#                            #",
  "#                            #",
  "#                           G#",
  "##############################"
];

const STAGE_3_MAP = [
  "########################################",
  "#S        #         #                  #",
  "#         #   #     #                  #",
  "#         #   #     #                  #",
  "#             #                        #",
  "#################### ###################",
  "#                   #                  #",
  "#                   #                  #",
  "#                   #                 1#",
  "#   ####################################",
  "#                   #                  #",
  "#                   #                  #",
  "#                   #                 3#",
  "#                   #                  #",
  "############################### ########",
  "#                                      #",
  "#                                      #",
  "#                                      #",
  "#2                                     #",
  "############## #########################",
  "#                                      #",
  "#                                      #",
  "#                                      #",
  "#                                      #",
  "#                                      #",
  "#                                      #",
  "#                                      #",
  "#                                      #",
  "#                                     G#",
  "########################################"
];

// Education summaries shown upon stage clears
const STAGE_STORIES = {
  1: `<strong>입 ~ 식도 구간 정복!</strong><br><br>
      입에서 분비된 침 속의 <strong>아밀레이스</strong> 효소가 탄수화물인 <strong>녹말(100%)</strong>을 엿당과 덱스트린으로 조각냈습니다.<br>
      부피가 <strong>50%</strong>로 아담해진 당신은 좁은 식도 관문을 매끄럽게 활공해 다음 관문인 '위'로 미끄러집니다.`,
  2: `<strong>위 구간 탈출 성공!</strong><br><br>
      위에서는 강산성 <strong>위산(염산)</strong>과 <strong>펩신</strong> 효소가 단백질을 주로 공격했습니다. <br>
      당신(엿당 상태)은 위산의 위험 속에서도 부서지지 않고 무사히 살아남아 최종 소화가 이루어지는 <strong>소장</strong>에 안착했습니다!`,
};

// Digestion trivia shown randomly on death
const EDUCATIONAL_TRIVIA = [
  "입안의 침 속 '아밀레이스'는 녹말을 포도당이 아닌, 포도당이 2개 묶인 '엿당' 상태로만 분해합니다.",
  "위샘에서 분비되는 '위산(염산)'은 세균을 살균하고, 단백질 분해 효소인 '펩신'의 활성화를 돕습니다. 탄수화물은 위에서 분해되지 않습니다.",
  "소장에서 탄수화물을 최종 분해하는 효소에는 '말테이스', '수크레이스', '락테이스' 등이 있으며 이들이 모여 엿당, 설탕, 젖당을 최종 산물인 '포도당'으로 쪼갭니다.",
  "소장의 안쪽 벽에는 수많은 손가락 모양의 '융털'이 돋아 있어, 표면적을 넓혀 분해된 영양소(포도당 등)를 매우 효율적으로 흡수합니다."
];

// --- 3. Core Engine Variables ---
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

let gameState = 'START_SCREEN'; // START_SCREEN | PLAYING | STAGE_CLEAR | GAME_OVER | VICTORY
let currentStage = 1;
let currentMapData = [];
let gridRows = 0;
let gridCols = 0;

// Player Entity
const player = {
  x: 100,
  y: 100,
  vx: 0,
  vy: 0,
  radius: 20,       // Current rendering radius
  targetRadius: 20, // Animating target
  speed: 3.0,       // Movement speed multiplier
  state: 'starch',  // starch | maltose | glucose
  hearts: 5,
  invulnerable: false,
  invulnerableTimer: 0,
  inventory: {
    amylase: false,
    maltase: false,
    sucrase: false,
    lactase: false
  }
};

// Stage collectibles
let stageItems = [];

// FX
let particles = [];
let floatingTexts = [];
let shakeTimer = 0;
const shakeIntensity = 5;

// Timing
let stageStartTime = 0;
let stageElapsedTime = 0;
let totalTimeSec = 0;
let timeTickerInterval = null;

// Controls map
const keys = {
  ArrowUp: false,
  ArrowDown: false,
  ArrowLeft: false,
  ArrowRight: false,
  w: false,
  a: false,
  s: false,
  d: false
};

// DOM Overlays elements
const titleScreen = document.getElementById('title-screen');
const stageClearScreen = document.getElementById('stage-clear-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const victoryScreen = document.getElementById('victory-screen');

// --- 4. Controls Listeners ---
window.addEventListener('keydown', (e) => {
  if (e.key in keys) {
    keys[e.key] = true;
    sfx.init(); // Initialize audio context on keyboard interaction
  }
  // Prevent scrolling page when playing
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key) && gameState === 'PLAYING') {
    e.preventDefault();
  }
});

window.addEventListener('keyup', (e) => {
  if (e.key in keys) {
    keys[e.key] = false;
  }
});

// Button Bindings
document.getElementById('btn-start-game').addEventListener('click', () => {
  sfx.init();
  startGame();
});

document.getElementById('btn-next-stage').addEventListener('click', () => {
  sfx.init();
  loadStage(currentStage + 1);
});

document.getElementById('btn-retry-stage').addEventListener('click', () => {
  sfx.init();
  retryStage();
});

document.getElementById('btn-restart-game').addEventListener('click', () => {
  sfx.init();
  resetEntireGame();
});

// --- 5. Map & Level Initialization ---
function parseMap(mapStringArray) {
  gridRows = mapStringArray.length;
  gridCols = mapStringArray[0].length;
  
  const parsed = [];
  stageItems = [];
  
  for (let r = 0; r < gridRows; r++) {
    const rowArray = [];
    const rowStr = mapStringArray[r];
    for (let c = 0; c < gridCols; c++) {
      const char = rowStr[c];
      let val = 0; // default walkable path
      
      switch (char) {
        case '#':
          val = 1; // wall
          break;
        case 'O':
          val = 2; // stone block
          break;
        case 'A':
          val = 3; // acid pool
          break;
        case 'G':
          val = 5; // goal
          break;
        case 'S':
          // Start position
          player.x = c * TILE_SIZE + TILE_SIZE / 2;
          player.y = r * TILE_SIZE + TILE_SIZE / 2;
          val = 0;
          break;
        case 'X': // Amylase
          stageItems.push({
            x: c * TILE_SIZE + TILE_SIZE / 2,
            y: r * TILE_SIZE + TILE_SIZE / 2,
            type: 'amylase',
            radius: 12,
            color: '#00e5ff',
            name: '아밀레이스',
            active: true
          });
          val = 0;
          break;
        case '1': // Maltase
          stageItems.push({
            x: c * TILE_SIZE + TILE_SIZE / 2,
            y: r * TILE_SIZE + TILE_SIZE / 2,
            type: 'maltase',
            radius: 12,
            color: '#00e676',
            name: '말테이스',
            active: true
          });
          val = 0;
          break;
        case '2': // Sucrase
          stageItems.push({
            x: c * TILE_SIZE + TILE_SIZE / 2,
            y: r * TILE_SIZE + TILE_SIZE / 2,
            type: 'sucrase',
            radius: 12,
            color: '#d500f9',
            name: '수크레이스',
            active: true
          });
          val = 0;
          break;
        case '3': // Lactase
          stageItems.push({
            x: c * TILE_SIZE + TILE_SIZE / 2,
            y: r * TILE_SIZE + TILE_SIZE / 2,
            type: 'lactase',
            radius: 12,
            color: '#ffd600',
            name: '락테이스',
            active: true
          });
          val = 0;
          break;
        default:
          val = 0;
          break;
      }
      rowArray.push(val);
    }
    parsed.push(rowArray);
  }
  return parsed;
}

function loadStage(stageNum) {
  currentStage = stageNum;
  
  // Hide overlays
  closeAllOverlays();
  
  // Setup maps
  if (currentStage === 1) {
    currentMapData = parseMap(STAGE_1_MAP);
    // Reset player state to Starch
    player.state = 'starch';
    player.radius = 20;
    player.targetRadius = 20;
    player.speed = 3.0;
    player.inventory = { amylase: false, maltase: false, sucrase: false, lactase: false };
    
    document.getElementById('current-stage-badge').innerText = "1단계: 입 ~ 식도 구간";
    document.getElementById('current-stage-badge').style.borderColor = "var(--color-s1)";
    document.getElementById('current-stage-badge').style.boxShadow = "0 0 10px var(--color-s1-glow)";
    
  } else if (currentStage === 2) {
    currentMapData = parseMap(STAGE_2_MAP);
    // Maintain Maltose state from Stage 1 if somehow reset, but normally they transition.
    // Ensure player is at least Maltose
    if (player.state === 'starch') {
      player.state = 'maltose';
      player.radius = 12;
      player.targetRadius = 12;
      player.speed = 3.8;
      player.inventory.amylase = true;
    }
    document.getElementById('current-stage-badge').innerText = "2단계: 위 구간";
    document.getElementById('current-stage-badge').style.borderColor = "var(--color-s2)";
    document.getElementById('current-stage-badge').style.boxShadow = "0 0 10px var(--color-s2-glow)";
    
  } else if (currentStage === 3) {
    currentMapData = parseMap(STAGE_3_MAP);
    // Maintain Maltose state
    document.getElementById('current-stage-badge').innerText = "3단계: 소장 구간";
    document.getElementById('current-stage-badge').style.borderColor = "var(--color-s3)";
    document.getElementById('current-stage-badge').style.boxShadow = "0 0 10px var(--color-s3-glow)";
  }
  
  // Reset dynamics
  player.vx = 0;
  player.vy = 0;
  player.invulnerable = false;
  player.invulnerableTimer = 0;
  particles = [];
  floatingTexts = [];
  
  // HUD update
  updateHUD();
  
  // Set stage timer
  stageElapsedTime = 0;
  stageStartTime = Date.now();
  if (timeTickerInterval) clearInterval(timeTickerInterval);
  timeTickerInterval = setInterval(() => {
    if (gameState === 'PLAYING') {
      stageElapsedTime = Math.floor((Date.now() - stageStartTime) / 1000);
      updateTimerDisplay();
    }
  }, 1000);
  
  gameState = 'PLAYING';
}

function updateTimerDisplay() {
  const displaySec = stageElapsedTime + totalTimeSec;
  const mins = Math.floor(displaySec / 60).toString().padStart(2, '0');
  const secs = (displaySec % 60).toString().padStart(2, '0');
  document.getElementById('game-timer').innerText = `${mins}:${secs}`;
}

// --- 6. HUD UI Management ---
function updateHUD() {
  // Render health hearts
  const heartContainer = document.getElementById('hearts-container');
  heartContainer.innerHTML = '';
  for (let i = 0; i < 5; i++) {
    const heartSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    heartSvg.setAttribute("class", `heart-icon ${i < player.hearts ? 'active' : ''}`);
    heartSvg.setAttribute("viewBox", "0 0 24 24");
    
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z");
    
    heartSvg.appendChild(path);
    heartContainer.appendChild(heartSvg);
  }

  // Update Transformation Timeline
  const nodeStarch = document.getElementById('node-starch');
  const nodeMaltose = document.getElementById('node-maltose');
  const nodeGlucose = document.getElementById('node-glucose');
  const line1 = document.getElementById('line-starch-maltose');
  const line2 = document.getElementById('line-maltose-glucose');

  // Reset classes
  nodeStarch.className = 'timeline-node';
  nodeMaltose.className = 'timeline-node';
  nodeGlucose.className = 'timeline-node';
  line1.className = 'timeline-line';
  line2.className = 'timeline-line';

  if (player.state === 'starch') {
    nodeStarch.classList.add('active');
  } else if (player.state === 'maltose') {
    nodeMaltose.classList.add('active-stage2');
    nodeStarch.classList.add('active');
    line1.classList.add('active');
  } else if (player.state === 'glucose') {
    nodeGlucose.classList.add('active-stage3');
    nodeMaltose.classList.add('active-stage2');
    nodeStarch.classList.add('active');
    line1.classList.add('active');
    line2.classList.add('active');
  }

  // Update Enzymes Inventory
  toggleEnzymeUI('enz-amylase', player.inventory.amylase);
  toggleEnzymeUI('enz-maltase', player.inventory.maltase);
  toggleEnzymeUI('enz-sucrase', player.inventory.sucrase);
  toggleEnzymeUI('enz-lactase', player.inventory.lactase);

  // Speed
  document.getElementById('game-speed').innerText = `${player.speed.toFixed(1)} px/f`;
  
  // Footer science tip depending on stage
  const tips = {
    1: "입안의 아밀레이스는 녹말을 단당류가 아닌 이당류인 엿당으로까지만 분해합니다.",
    2: "위는 주로 단백질을 소화하는 장소입니다. 강산성의 위액이 펩신과 함께 고기를 소화합니다.",
    3: "소장 융털은 매우 넓은 표면적을 통해 소화 완료된 포도당, 아미노산 등 영양소를 흡수합니다."
  };
  document.getElementById('dynamic-footer-tip').innerHTML = tips[currentStage];
}

function toggleEnzymeUI(id, active) {
  const elem = document.getElementById(id);
  if (active) {
    elem.classList.remove('locked');
    elem.classList.add('active');
    elem.querySelector('.enzyme-status').innerText = '보유함';
  } else {
    elem.classList.remove('active');
    elem.classList.add('locked');
    elem.querySelector('.enzyme-status').innerText = '미획득';
  }
}

function closeAllOverlays() {
  titleScreen.classList.remove('active');
  stageClearScreen.classList.remove('active');
  gameOverScreen.classList.remove('active');
  victoryScreen.classList.remove('active');
}

// --- 7. Physics & Collision Resolvers ---

// Circle-to-AABB Box Collision Check
function checkCollision(x, y, radius) {
  const startCol = Math.floor((x - radius) / TILE_SIZE);
  const endCol = Math.floor((x + radius) / TILE_SIZE);
  const startRow = Math.floor((y - radius) / TILE_SIZE);
  const endRow = Math.floor((y + radius) / TILE_SIZE);
  
  const result = {
    collided: false,
    tileX: -1,
    tileY: -1,
    tileType: 0
  };
  
  for (let r = startRow; r <= endRow; r++) {
    for (let c = startCol; c <= endCol; c++) {
      if (r < 0 || r >= gridRows || c < 0 || c >= gridCols) {
        // Out of boundary acts as wall
        result.collided = true;
        result.tileType = 1;
        return result;
      }
      
      const tile = currentMapData[r][c];
      
      // Obstacle tiles (1: Wall, 2: Stone, 5: Goal)
      // Note: Goal is solid only if in Stage 3 and player is not glucose
      let isSolid = (tile === 1 || tile === 2);
      if (tile === 5) {
        if (currentStage === 3 && player.state !== 'glucose') {
          isSolid = true; // Block passage
        }
      }
      
      if (isSolid) {
        const tileLeft = c * TILE_SIZE;
        const tileRight = (c + 1) * TILE_SIZE;
        const tileTop = r * TILE_SIZE;
        const tileBottom = (r + 1) * TILE_SIZE;
        
        // Find closest point on AABB to circle center
        const closestX = Math.max(tileLeft, Math.min(x, tileRight));
        const closestY = Math.max(tileTop, Math.min(y, tileBottom));
        
        const distX = x - closestX;
        const distY = y - closestY;
        const distSq = distX * distX + distY * distY;
        
        if (distSq < radius * radius) {
          result.collided = true;
          result.tileX = c;
          result.tileY = r;
          result.tileType = tile;
          return result;
        }
      }
    }
  }
  return result;
}

// Check if player stands on Acid Pool (tile 3)
function checkAcidPools() {
  if (player.invulnerable || gameState !== 'PLAYING') return;

  const startCol = Math.floor((player.x - player.radius) / TILE_SIZE);
  const endCol = Math.floor((player.x + player.radius) / TILE_SIZE);
  const startRow = Math.floor((player.y - player.radius) / TILE_SIZE);
  const endRow = Math.floor((player.y + player.radius) / TILE_SIZE);

  for (let r = startRow; r <= endRow; r++) {
    for (let c = startCol; c <= endCol; c++) {
      if (r < 0 || r >= gridRows || c < 0 || c >= gridCols) continue;
      
      if (currentMapData[r][c] === 3) { // Acid Pool
        const tileLeft = c * TILE_SIZE;
        const tileRight = (c + 1) * TILE_SIZE;
        const tileTop = r * TILE_SIZE;
        const tileBottom = (r + 1) * TILE_SIZE;
        
        const closestX = Math.max(tileLeft, Math.min(player.x, tileRight));
        const closestY = Math.max(tileTop, Math.min(player.y, tileBottom));
        
        const distX = player.x - closestX;
        const distY = player.y - closestY;
        const distSq = distX * distX + distY * distY;
        
        if (distSq < player.radius * player.radius) {
          damagePlayer();
          return; // Trigger hit once per frame
        }
      }
    }
  }
}

// Touch Gate Trigger Check
function checkGoalTrigger() {
  if (gameState !== 'PLAYING') return;

  const startCol = Math.floor((player.x - player.radius) / TILE_SIZE);
  const endCol = Math.floor((player.x + player.radius) / TILE_SIZE);
  const startRow = Math.floor((player.y - player.radius) / TILE_SIZE);
  const endRow = Math.floor((player.y + player.radius) / TILE_SIZE);

  for (let r = startRow; r <= endRow; r++) {
    for (let c = startCol; c <= endCol; c++) {
      if (r < 0 || r >= gridRows || c < 0 || c >= gridCols) continue;
      
      if (currentMapData[r][c] === 5) { // Goal
        const tileLeft = c * TILE_SIZE;
        const tileRight = (c + 1) * TILE_SIZE;
        const tileTop = r * TILE_SIZE;
        const tileBottom = (r + 1) * TILE_SIZE;
        
        const closestX = Math.max(tileLeft, Math.min(player.x, tileRight));
        const closestY = Math.max(tileTop, Math.min(player.y, tileBottom));
        
        const distX = player.x - closestX;
        const distY = player.y - closestY;
        const distSq = distX * distX + distY * distY;
        
        if (distSq < player.radius * player.radius) {
          if (currentStage === 3) {
            if (player.state === 'glucose') {
              triggerGameClear();
            } else {
              triggerGoalWarning();
            }
          } else {
            triggerStageClear();
          }
          return;
        }
      }
    }
  }
}

// Damage Trigger
function damagePlayer() {
  player.hearts--;
  sfx.playHit();
  
  // Screen shake
  shakeTimer = 18;
  canvas.parentElement.classList.add('shake-element');
  setTimeout(() => {
    canvas.parentElement.classList.remove('shake-element');
  }, 400);

  // Red damage particles burst
  spawnParticles(player.x, player.y, '#ff4e6e', 24);

  // Text Popup
  addFloatingText(player.x, player.y - 20, "-1 HP", "#ff4e6e");
  
  updateHUD();

  if (player.hearts <= 0) {
    triggerGameOver();
  } else {
    // Start temporary invulnerability
    player.invulnerable = true;
    player.invulnerableTimer = 60; // 1 second (60 frames)
  }
}

// Invulnerability visual timer tick
function updateInvulnerability() {
  if (player.invulnerable) {
    player.invulnerableTimer--;
    if (player.invulnerableTimer <= 0) {
      player.invulnerable = false;
    }
  }
}

// Goal Gate Warning popup (glucose check)
let lastWarningTime = 0;
function triggerGoalWarning() {
  const now = Date.now();
  if (now - lastWarningTime > 2000) { // Throttle messages every 2 seconds
    addFloatingText(player.x, player.y - 30, "더 작게 분해되어야 통과할 수 있어요!", "#ffd600", 2.0);
    sfx.playHit();
    lastWarningTime = now;
  }
}

// --- 8. Particle & Floating Text FX System ---
function spawnParticles(x, y, color, count = 10) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 3 + 1.5;
    particles.push({
      x: x,
      y: y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: Math.random() * 5 + 3,
      color: color,
      alpha: 1,
      decay: Math.random() * 0.03 + 0.015
    });
  }
}

function addFloatingText(x, y, text, color, scale = 1.0) {
  floatingTexts.push({
    x: x,
    y: y,
    text: text,
    color: color,
    scale: scale,
    alpha: 1.0,
    vy: -1.2
  });
}

function updateFX() {
  // Update particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.alpha -= p.decay;
    p.size -= 0.05;
    if (p.alpha <= 0 || p.size <= 0) {
      particles.splice(i, 1);
    }
  }

  // Update floating text
  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.y += ft.vy;
    ft.alpha -= 0.015;
    if (ft.alpha <= 0) {
      floatingTexts.splice(i, 1);
    }
  }
}

// Spawn trail particles based on current state
function spawnTrail() {
  if (gameState !== 'PLAYING') return;
  // Slow down frequency of trails
  if (Math.random() > 0.3) return;

  let color = '#ffffff';
  if (player.state === 'starch') color = '#ffcbd1';
  else if (player.state === 'maltose') color = '#ffd54f';
  else if (player.state === 'glucose') color = '#00e5ff';

  particles.push({
    x: player.x + (Math.random() * 6 - 3),
    y: player.y + (Math.random() * 6 - 3),
    vx: (Math.random() * 0.4 - 0.2) - (player.vx * 0.1),
    vy: (Math.random() * 0.4 - 0.2) - (player.vy * 0.1),
    size: Math.random() * 4 + 2,
    color: color,
    alpha: 0.7,
    decay: 0.02
  });
}

// --- 9. Item Pickups Transformations ---
function checkItemPickups() {
  if (gameState !== 'PLAYING') return;

  for (let item of stageItems) {
    if (!item.active) continue;

    const dx = player.x - item.x;
    const dy = player.y - item.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < player.radius + item.radius) {
      item.active = false;
      pickupItem(item);
    }
  }
}

function pickupItem(item) {
  // Sparkle burst
  spawnParticles(item.x, item.y, item.color, 30);
  
  if (item.type === 'amylase') {
    player.inventory.amylase = true;
    player.state = 'maltose';
    player.targetRadius = 12; // smoothly animate size down
    player.speed = 3.8;
    
    sfx.playTransform();
    addFloatingText(player.x, player.y - 25, "녹말 ➔ 엿당 분해 완료! (크기 50%↓)", "#ffd54f", 1.5);
    
  } else {
    // Stage 3 Enzymes
    player.inventory[item.type] = true;
    sfx.playEat();
    addFloatingText(item.x, item.y - 15, `${item.name} 획득!`, item.color, 1.2);
    
    // Check if all 3 stage-3 enzymes are active
    if (player.inventory.maltase && player.inventory.sucrase && player.inventory.lactase) {
      player.state = 'glucose';
      player.targetRadius = 7; // shrink to 25% size
      player.speed = 4.5;
      
      sfx.playTransform();
      
      // Double radial sparkles
      setTimeout(() => spawnParticles(player.x, player.y, '#00e5ff', 40), 50);
      addFloatingText(player.x, player.y - 30, "엿당 ➔ 포도당 최종 분해! (크기 25%↓)", "#00e5ff", 1.6);
    }
  }
  
  updateHUD();
}

// Smoothly animate player size transition
function animatePlayerSize() {
  if (player.radius !== player.targetRadius) {
    const diff = player.targetRadius - player.radius;
    if (Math.abs(diff) < 0.1) {
      player.radius = player.targetRadius;
    } else {
      player.radius += diff * 0.1; // Ease sizes
    }
  }
}

// --- 10. Core Game Loop & Physics ---
function update() {
  if (gameState !== 'PLAYING') return;

  // 1. Friction & Keyboard Input forces
  const accel = 0.5;
  const friction = 0.82;
  
  let moveX = 0;
  let moveY = 0;
  
  if (keys.ArrowUp || keys.w) moveY -= 1;
  if (keys.ArrowDown || keys.s) moveY += 1;
  if (keys.ArrowLeft || keys.a) moveX -= 1;
  if (keys.ArrowRight || keys.d) moveX += 1;
  
  // Normalize vector
  if (moveX !== 0 && moveY !== 0) {
    const len = Math.sqrt(moveX * moveX + moveY * moveY);
    moveX /= len;
    moveY /= len;
  }
  
  player.vx += moveX * accel;
  player.vy += moveY * accel;
  
  player.vx *= friction;
  player.vy *= friction;
  
  // Cap speed
  const currentMaxSpeed = player.speed;
  const speedMag = Math.sqrt(player.vx * player.vx + player.vy * player.vy);
  if (speedMag > currentMaxSpeed) {
    player.vx = (player.vx / speedMag) * currentMaxSpeed;
    player.vy = (player.vy / speedMag) * currentMaxSpeed;
  }

  // 2. Sliding collision resolution (Axis separation)
  
  // Update X first
  player.x += player.vx;
  let collisionX = checkCollision(player.x, player.y, player.radius);
  if (collisionX.collided) {
    if (player.vx > 0) {
      player.x = collisionX.tileX * TILE_SIZE - player.radius - 0.05;
    } else if (player.vx < 0) {
      player.x = (collisionX.tileX + 1) * TILE_SIZE + player.radius + 0.05;
    }
    player.vx = 0;
  }

  // Update Y next
  player.y += player.vy;
  let collisionY = checkCollision(player.x, player.y, player.radius);
  if (collisionY.collided) {
    if (player.vy > 0) {
      player.y = collisionY.tileY * TILE_SIZE - player.radius - 0.05;
    } else if (player.vy < 0) {
      player.y = (collisionY.tileY + 1) * TILE_SIZE + player.radius + 0.05;
    }
    player.vy = 0;
  }

  // 3. Size animation, items, hazards, and goal triggers
  animatePlayerSize();
  checkItemPickups();
  checkAcidPools();
  checkGoalTrigger();
  updateInvulnerability();
  spawnTrail();
  
  // 4. Update effects
  updateFX();
}

// --- 11. Custom Canvas Rendering ---
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // 1. Calculate camera viewport coordinates centered on Player
  const mapWidth = gridCols * TILE_SIZE;
  const mapHeight = gridRows * TILE_SIZE;
  
  let camX = player.x - canvas.width / 2;
  let camY = player.y - canvas.height / 2;
  
  // Clamping camera to bounds
  camX = Math.max(0, Math.min(camX, mapWidth - canvas.width));
  camY = Math.max(0, Math.min(camY, mapHeight - canvas.height));
  
  ctx.save();
  
  // Screen shake translation
  if (shakeTimer > 0) {
    const dx = (Math.random() * 2 - 1) * shakeIntensity;
    const dy = (Math.random() * 2 - 1) * shakeIntensity;
    ctx.translate(dx, dy);
  }
  
  ctx.translate(-camX, -camY);
  
  // 2. Draw map tiles
  const startCol = Math.max(0, Math.floor(camX / TILE_SIZE));
  const endCol = Math.min(gridCols - 1, Math.floor((camX + canvas.width) / TILE_SIZE));
  const startRow = Math.max(0, Math.floor(camY / TILE_SIZE));
  const endRow = Math.min(gridRows - 1, Math.floor((camY + canvas.height) / TILE_SIZE));
  
  for (let r = startRow; r <= endRow; r++) {
    for (let c = startCol; c <= endCol; c++) {
      const tile = currentMapData[r][c];
      const tx = c * TILE_SIZE;
      const ty = r * TILE_SIZE;
      
      if (tile === 1) {
        // Wall: Custom organ structures based on stage
        drawOrganWall(ctx, tx, ty, TILE_SIZE, currentStage);
      } else if (tile === 2) {
        // Stone obstacle
        drawStoneObstacle(ctx, tx, ty, TILE_SIZE);
      } else if (tile === 3) {
        // Acid Pool
        drawAcidPool(ctx, tx, ty, TILE_SIZE);
      } else if (tile === 5) {
        // Goal Portal
        drawGoalPortal(ctx, tx, ty, TILE_SIZE);
      } else {
        // Path background cells
        drawPathCell(ctx, tx, ty, TILE_SIZE, currentStage);
      }
    }
  }
  
  // 3. Draw collectible items
  for (let item of stageItems) {
    if (item.active) {
      drawItemPotion(ctx, item);
    }
  }

  // 4. Draw FX particles
  for (let p of particles) {
    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  
  // 5. Draw Player with specialized states animations
  let drawPlayerEntity = true;
  if (player.invulnerable) {
    // Blinking effect
    if (Math.floor(Date.now() / 90) % 2 === 0) {
      drawPlayerEntity = false;
    }
  }
  
  if (drawPlayerEntity) {
    drawPlayer(ctx, player.x, player.y, player.radius, player.state);
  }
  
  // 6. Draw Floating Texts
  for (let ft of floatingTexts) {
    ctx.save();
    ctx.globalAlpha = ft.alpha;
    ctx.fillStyle = ft.color;
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.font = `bold ${Math.floor(13 * ft.scale)}px 'Noto Sans KR', sans-serif`;
    ctx.textAlign = 'center';
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }
  
  ctx.restore();
}

// Procedural Art Functions for Canvas

function drawPathCell(ctx, x, y, size, stage) {
  // Semi-dark background corresponding to theme
  let cellBg = '#0b0c15';
  let gridColor = 'rgba(255, 255, 255, 0.01)';
  
  if (stage === 1) {
    cellBg = '#140c11'; // Peach pink tint
    gridColor = 'rgba(255, 126, 138, 0.02)';
  } else if (stage === 2) {
    cellBg = '#0b140f'; // Lime tint
    gridColor = 'rgba(78, 255, 138, 0.02)';
  } else if (stage === 3) {
    cellBg = '#070f1a'; // Blue tint
    gridColor = 'rgba(78, 172, 255, 0.02)';
  }
  
  ctx.fillStyle = cellBg;
  ctx.fillRect(x, y, size, size);
  
  // Grid lines
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, size, size);
}

function drawOrganWall(ctx, x, y, size, stage) {
  let strokeColor = '#3a3d52';
  let fillColor = '#171926';
  
  if (stage === 1) {
    strokeColor = '#ff8f9a'; // pink
    fillColor = '#3a131b';
  } else if (stage === 2) {
    strokeColor = '#5cfa95'; // green
    fillColor = '#10301d';
  } else if (stage === 3) {
    strokeColor = '#5cc6fa'; // blue
    fillColor = '#0f2438';
  }
  
  // Base Wall Block
  ctx.fillStyle = fillColor;
  ctx.fillRect(x, y, size, size);
  
  // Outer cell wall borders
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x + 1, y + 1, size - 2, size - 2);

  // Biological structures inside walls
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 1.5;
  
  if (stage === 1) {
    // Esophagus cell tubes
    ctx.beginPath();
    ctx.arc(x + size/2, y + size/2, size*0.25, 0, Math.PI*2);
    ctx.stroke();
  } else if (stage === 2) {
    // Stomach inner folds (rugae) lines
    ctx.beginPath();
    ctx.moveTo(x + 5, y + size/2);
    ctx.bezierCurveTo(x + size*0.3, y + 5, x + size*0.7, y + size - 5, x + size - 5, y + size/2);
    ctx.stroke();
  } else if (stage === 3) {
    // Intestinal villi loops inside walls
    ctx.beginPath();
    ctx.arc(x + size/2, y + size, size*0.35, Math.PI, 0);
    ctx.stroke();
  }
}

function drawStoneObstacle(ctx, x, y, size) {
  const cx = x + size/2;
  const cy = y + size/2;
  const r = size * 0.4;
  
  // Grey rough rock
  ctx.fillStyle = '#4c4e5c';
  ctx.strokeStyle = '#2b2c34';
  ctx.lineWidth = 2;
  
  ctx.beginPath();
  ctx.moveTo(cx - r*0.8, cy - r*0.8);
  ctx.lineTo(cx + r*0.6, cy - r*1.0);
  ctx.lineTo(cx + r*0.9, cy - r*0.2);
  ctx.lineTo(cx + r*0.7, cy + r*0.8);
  ctx.lineTo(cx - r*0.5, cy + r*0.9);
  ctx.lineTo(cx - r*0.9, cy + r*0.1);
  ctx.closePath();
  
  ctx.fill();
  ctx.stroke();
  
  // Highlights
  ctx.strokeStyle = '#71748a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - r*0.4, cy - r*0.4);
  ctx.lineTo(cx + r*0.1, cy + r*0.1);
  ctx.lineTo(cx + r*0.5, cy - r*0.1);
  ctx.stroke();
}

function drawAcidPool(ctx, x, y, size) {
  const cx = x + size/2;
  const cy = y + size/2;
  const time = Date.now() * 0.005;
  
  // Acid base container
  ctx.fillStyle = '#3a0910';
  ctx.fillRect(x, y, size, size);
  
  // Acid liquid bubble
  const r = size * 0.35 + Math.sin(time + cx + cy) * 2;
  
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  
  // Glowing acid gradient
  const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, r + 5);
  grad.addColorStop(0, '#ff445a');
  grad.addColorStop(0.7, '#c61b2f');
  grad.addColorStop(1, '#660b16');
  
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
  
  // Warning spiky border
  ctx.strokeStyle = '#ff445a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.strokeRect(x + 2, y + 2, size - 4, size - 4);
}

function drawGoalPortal(ctx, x, y, size) {
  const cx = x + size/2;
  const cy = y + size/2;
  const time = Date.now() * 0.006;
  
  ctx.save();
  // Glow background
  const glowRadius = size * 0.6 + Math.abs(Math.sin(time)) * 6;
  const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, glowRadius);
  
  let pColor = '#ffa040'; // stage 1/2 portals (orange)
  let glowColor = 'rgba(255, 160, 64, 0.4)';
  if (currentStage === 3) {
    pColor = '#ffd600'; // Villi Gate gold
    glowColor = 'rgba(255, 214, 0, 0.5)';
  }
  
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.3, pColor);
  grad.addColorStop(1, 'transparent');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, glowRadius, 0, Math.PI * 2);
  ctx.fill();
  
  if (currentStage === 3) {
    // Villi Gate visual: Glowing doorway outline with cellular hairs on the sides
    ctx.strokeStyle = '#ffd600';
    ctx.lineWidth = 3;
    ctx.shadowBlur = 12;
    ctx.shadowColor = '#ffd600';
    ctx.beginPath();
    ctx.rect(x + 8, y + 8, size - 16, size - 16);
    ctx.stroke();
    
    // Tiny villi bumps
    ctx.fillStyle = '#ffd600';
    ctx.shadowBlur = 0;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      // left villi
      ctx.arc(x + 4, y + 8 + i * 8, 3, 0, Math.PI * 2);
      // right villi
      ctx.arc(x + size - 4, y + 8 + i * 8, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Portal ring swirl
    ctx.strokeStyle = '#ffa040';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.35, time, time + Math.PI * 1.5);
    ctx.stroke();
  }
  
  ctx.restore();
}

function drawItemPotion(ctx, item) {
  const bobbing = Math.sin(Date.now() * 0.005 + item.x) * 3.5;
  const x = item.x;
  const y = item.y + bobbing;
  
  ctx.save();
  // 1. Glow ring behind bottle
  const glowGrad = ctx.createRadialGradient(x, y, 2, x, y, 14);
  glowGrad.addColorStop(0, item.color);
  glowGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = glowGrad;
  ctx.beginPath();
  ctx.arc(x, y, 15, 0, Math.PI*2);
  ctx.fill();
  
  // 2. Neck
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.fillRect(x - 3, y - 9, 6, 5);
  
  // 3. Body potion sphere
  ctx.beginPath();
  ctx.arc(x, y + 2, 7.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 1.5;
  ctx.fill();
  ctx.stroke();
  
  // 4. Liquid inside potion
  ctx.beginPath();
  ctx.arc(x, y + 3, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = item.color;
  ctx.fill();
  
  // 5. Cork top
  ctx.fillStyle = '#a06a42';
  ctx.fillRect(x - 2.5, y - 12, 5, 3.5);
  
  ctx.restore();
}

function drawPlayer(ctx, x, y, radius, state) {
  const time = Date.now() * 0.005;
  
  if (state === 'starch') {
    // Starch: Multi-blob polymer shape. Circles cluster breathing dynamically.
    ctx.save();
    ctx.beginPath();
    
    // Draw 6 surrounding interconnected circles (polymer chain mock)
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3 + time * 0.12;
      const dist = radius * 0.45 + Math.sin(time + i) * 1.5;
      const ox = Math.cos(angle) * dist;
      const oy = Math.sin(angle) * dist;
      ctx.arc(x + ox, y + oy, radius * 0.55, 0, Math.PI * 2);
    }
    
    // Center circle
    ctx.arc(x, y, radius * 0.5, 0, Math.PI*2);
    
    ctx.fillStyle = '#ffcbd1'; // Light pinkish starch
    ctx.fill();
    ctx.strokeStyle = '#ff4e7c';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    
    // Draw molecule details / nucleus nodes
    ctx.fillStyle = '#ff7e8a';
    ctx.beginPath();
    ctx.arc(x, y, 2.5, 0, Math.PI * 2);
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3 + time * 0.12;
      ctx.arc(x + Math.cos(angle)*10, y + Math.sin(angle)*10, 1.5, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
    
  } else if (state === 'maltose') {
    // Maltose: Disaccharide structure. Two joined molecules spinning.
    ctx.save();
    
    const spinAngle = time * 0.05;
    const offset = radius * 0.65;
    
    const x1 = x + Math.cos(spinAngle) * offset;
    const y1 = y + Math.sin(spinAngle) * offset;
    const x2 = x - Math.cos(spinAngle) * offset;
    const y2 = y - Math.sin(spinAngle) * offset;
    
    // Connecting chemical bond lines
    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    
    // Circle 1
    ctx.beginPath();
    ctx.arc(x1, y1, radius * 0.65, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe082';
    ctx.fill();
    ctx.strokeStyle = '#ffb300';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Circle 2
    ctx.beginPath();
    ctx.arc(x2, y2, radius * 0.65, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe082';
    ctx.fill();
    ctx.strokeStyle = '#ffb300';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    ctx.restore();
    
  } else if (state === 'glucose') {
    // Glucose: Hexagonal monosaccharide structure. Small glowing molecule.
    ctx.save();
    
    // Outer radial glow
    const glowGrad = ctx.createRadialGradient(x, y, 1, x, y, radius + 4);
    glowGrad.addColorStop(0, '#00e5ff');
    glowGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(x, y, radius + 4, 0, Math.PI*2);
    ctx.fill();
    
    // Hexagon drawing
    ctx.strokeStyle = '#00b0ff';
    ctx.fillStyle = '#e1f5fe';
    ctx.lineWidth = 2.5;
    
    const rot = time * 0.03;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = rot + (i * Math.PI * 2) / 6;
      const px = x + Math.cos(a) * radius;
      const py = y + Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    
    // Center carbon core
    ctx.fillStyle = '#0091ea';
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI*2);
    ctx.fill();
    
    ctx.restore();
  }
}

// --- 12. Game State Handlers & Transitions ---

function startGame() {
  closeAllOverlays();
  
  // Fresh starts state
  player.hearts = 5;
  totalTimeSec = 0;
  
  loadStage(1);
}

function triggerStageClear() {
  gameState = 'STAGE_CLEAR';
  
  // Calculate elapsed time
  const elapsed = Math.floor((Date.now() - stageStartTime) / 1000);
  totalTimeSec += elapsed;
  if (timeTickerInterval) clearInterval(timeTickerInterval);
  
  sfx.playWin();

  // Render Story dynamic box
  const storyBox = document.getElementById('stage-clear-story');
  storyBox.innerHTML = STAGE_STORIES[currentStage];
  
  document.getElementById('stage-clear-title').innerText = `${currentStage}단계 통과!`;
  
  stageClearScreen.classList.add('active');
}

function retryStage() {
  // Restore health
  player.hearts = 5;
  
  // Re-load the current stage (maintains player transformation stage logic correctly)
  loadStage(currentStage);
}

function triggerGameOver() {
  gameState = 'GAME_OVER';
  if (timeTickerInterval) clearInterval(timeTickerInterval);
  
  sfx.playGameOver();
  
  // Draw random education trivia on death screen
  const index = Math.floor(Math.random() * EDUCATIONAL_TRIVIA.length);
  document.getElementById('game-over-tip').innerHTML = `<strong>💡 소화 상식:</strong> ${EDUCATIONAL_TRIVIA[index]}`;
  
  gameOverScreen.classList.add('active');
}

function triggerGameClear() {
  gameState = 'VICTORY';
  
  const elapsed = Math.floor((Date.now() - stageStartTime) / 1000);
  totalTimeSec += elapsed;
  if (timeTickerInterval) clearInterval(timeTickerInterval);
  
  sfx.playWin();
  
  // Render final timer
  const mins = Math.floor(totalTimeSec / 60).toString().padStart(2, '0');
  const secs = (totalTimeSec % 60).toString().padStart(2, '0');
  document.getElementById('final-time').innerText = `${mins}:${secs}`;
  
  // Render remaining hearts
  let heartStr = '';
  for (let i = 0; i < player.hearts; i++) {
    heartStr += '❤️';
  }
  if (heartStr === '') heartStr = '없음';
  document.getElementById('final-hearts').innerText = heartStr;
  
  victoryScreen.classList.add('active');
}

function resetEntireGame() {
  closeAllOverlays();
  
  // Reset all
  player.hearts = 5;
  player.state = 'starch';
  player.radius = 20;
  player.targetRadius = 20;
  player.speed = 3.0;
  player.inventory = { amylase: false, maltase: false, sucrase: false, lactase: false };
  totalTimeSec = 0;
  
  loadStage(1);
}

// --- 13. Game loop execution ---
function gameLoop() {
  // Update physics and events
  update();
  
  // Draw elements
  draw();
  
  requestAnimationFrame(gameLoop);
}

// Start game loop immediately (title screen is active overlay blocking canvas)
requestAnimationFrame(gameLoop);
