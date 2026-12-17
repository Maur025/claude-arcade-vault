import {
  H,
  POINTS,
  POWERUP_MAX_FRACTION,
  SHIELD_DURATION,
  SHIELD_GRACE,
  SHIELD_RADIUS,
  SHIELD_SAFE_DIST,
  SHIELD_SPAWN_MAX,
  SHIELD_SPAWN_MIN,
  TRIPLE_SHOT_DURATION,
  W,
} from "./constants";
import {
  Asteroid,
  Bullet,
  Particle,
  PowerUp,
  Ship,
  dist,
  rand,
  randInt,
  type Keys,
} from "./entities";
import type {
  AsteroidsCallbacks,
  AsteroidsGame,
  AsteroidsStats,
} from "./types";

const GAME_KEYS = [
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "Space",
];

type GameState = "playing" | "dead" | "gameover";

/**
 * Crea el motor de Asteroids sobre un canvas. Todo el estado vive en esta
 * clausura y no se toca `window` hasta `attach`.
 */
export function createAsteroids(
  canvas: HTMLCanvasElement,
  callbacks: AsteroidsCallbacks,
): AsteroidsGame {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D no disponible");
  canvas.width = W;
  canvas.height = H;

  // ── Input ───────────────────────────────────────────────────────────────────
  const keys: Keys = {}; // teclas mantenidas
  const justPressed: Keys = {}; // teclas recién presionadas (un solo uso)

  function clearKeys() {
    for (const k of Object.keys(keys)) delete keys[k];
    for (const k of Object.keys(justPressed)) delete justPressed[k];
  }

  function pressed(code: string) {
    const val = !!justPressed[code];
    justPressed[code] = false;
    return val;
  }

  // El teclado solo se captura mientras la partida corre.
  function isActive() {
    return !paused && state !== "gameover";
  }

  function onKeyDown(e: KeyboardEvent) {
    if (!isActive()) return;
    if (GAME_KEYS.includes(e.code)) e.preventDefault(); // evita scroll de página
    if (!e.repeat) justPressed[e.code] = true;
    keys[e.code] = true;
  }

  function onKeyUp(e: KeyboardEvent) {
    keys[e.code] = false;
  }

  // ── Estado del juego ────────────────────────────────────────────────────────
  let ship = new Ship();
  let bullets: Bullet[] = [];
  let asteroids: Asteroid[] = [];
  let particles: Particle[] = [];
  let powerUp: PowerUp | null = null;
  let powerUpKillTarget = 0;
  let levelKills = 0;
  let tripleShotTimer = 0;
  let shieldPickup: PowerUp | null = null;
  let shieldSpawnTimer = 0;
  let shieldTimer = 0;
  let score = 0;
  let lives = 3;
  let level = 1;
  let state: GameState = "playing";
  let deadTimer = 0;

  let attached = false;
  let paused = false;
  let rafId = 0;
  let lastTime: number | null = null;
  let lastStats: AsteroidsStats | null = null;

  function notifyStats() {
    if (
      lastStats &&
      lastStats.score === score &&
      lastStats.lives === lives &&
      lastStats.level === level
    )
      return;
    lastStats = { score, lives, level };
    callbacks.onStats(lastStats);
  }

  function spawnAsteroids(count: number) {
    const SAFE_DIST = 130;
    for (let i = 0; i < count; i++) {
      let x, y;
      do {
        x = rand(0, W);
        y = rand(0, H);
      } while (Math.hypot(x - W / 2, y - H / 2) < SAFE_DIST);
      asteroids.push(new Asteroid(x, y, 3));
    }
  }

  // Elige al azar en qué destrucción del nivel aparece el power-up (garantiza uno por nivel).
  // Un asteroide grande requiere 7 destrucciones para limpiarse (1 + 2 + 4).
  function setupLevelPowerUp(count: number) {
    levelKills = 0;
    powerUp = null;
    powerUpKillTarget = randInt(
      1,
      Math.floor(count * 7 * POWERUP_MAX_FRACTION),
    );
  }

  // Reinicia la cuenta atrás hasta la próxima aparición del escudo (≥ 15 s).
  function resetShieldSpawn() {
    shieldSpawnTimer = rand(SHIELD_SPAWN_MIN, SHIELD_SPAWN_MAX);
  }

  function spawnShieldPickup() {
    let x, y;
    do {
      x = rand(0, W);
      y = rand(0, H);
    } while (Math.hypot(x - ship.x, y - ship.y) < SHIELD_SAFE_DIST);
    shieldPickup = new PowerUp(x, y, "shield");
  }

  // Mueve el ítem de escudo; si expira, arranca la espera de la siguiente aparición.
  function updateShieldPickup(dt: number) {
    if (!shieldPickup) return;
    shieldPickup.update(dt);
    if (shieldPickup.dead) {
      shieldPickup = null;
      resetShieldSpawn();
    }
  }

  function explode(x: number, y: number, count = 8) {
    for (let i = 0; i < count; i++) particles.push(new Particle(x, y));
  }

  // Destruye un asteroide: puntos, partículas, drop de triple shot y fragmentos (en `out`).
  function destroyAsteroid(a: Asteroid, out: Asteroid[]) {
    a.dead = true;
    score += POINTS[a.size];
    explode(a.x, a.y, a.size * 5);
    // El power-up aparece una vez por nivel, en una destrucción al azar
    levelKills++;
    if (levelKills === powerUpKillTarget) powerUp = new PowerUp(a.x, a.y);
    out.push(...a.split());
  }

  function initGame() {
    ship = new Ship();
    bullets = [];
    asteroids = [];
    particles = [];
    tripleShotTimer = 0;
    shieldTimer = 0;
    shieldPickup = null;
    resetShieldSpawn();
    score = 0;
    lives = 3;
    level = 1;
    state = "playing";
    lastStats = null;
    spawnAsteroids(4);
    setupLevelPowerUp(4);
  }

  function nextLevel() {
    level++;
    bullets = [];
    particles = [];
    ship.reset();
    spawnAsteroids(3 + level);
    setupLevelPowerUp(3 + level);
  }

  function killShip() {
    explode(ship.x, ship.y, 14);
    ship.dead = true;
    tripleShotTimer = 0;
    shieldTimer = 0;
    lives--;
    if (lives <= 0) {
      state = "gameover";
      clearKeys();
      callbacks.onGameOver(score);
    } else {
      state = "dead";
      deadTimer = 2;
    }
  }

  // ── Update ──────────────────────────────────────────────────────────────────
  function update(dt: number) {
    if (state === "gameover") {
      particles.forEach((p) => p.update(dt));
      particles = particles.filter((p) => !p.dead);
      return;
    }

    if (state === "dead") {
      deadTimer -= dt;
      particles.forEach((p) => p.update(dt));
      particles = particles.filter((p) => !p.dead);
      asteroids.forEach((a) => a.update(dt));
      if (powerUp) {
        powerUp.update(dt);
        if (powerUp.dead) powerUp = null;
      }
      updateShieldPickup(dt);
      if (deadTimer <= 0) {
        state = "playing";
        ship.reset();
      }
      return;
    }

    // Disparar
    if (pressed("Space")) {
      bullets.push(...ship.tryShoot(tripleShotTimer));
    }

    ship.update(dt, keys);
    bullets.forEach((b) => b.update(dt));
    asteroids.forEach((a) => a.update(dt));
    particles.forEach((p) => p.update(dt));
    tripleShotTimer = Math.max(0, tripleShotTimer - dt);
    shieldTimer = Math.max(0, shieldTimer - dt);
    if (powerUp) {
      powerUp.update(dt);
      if (powerUp.dead) powerUp = null;
    }

    // Escudo: un ítem a la vez, con espera mínima entre apariciones
    if (shieldPickup) {
      updateShieldPickup(dt);
    } else {
      shieldSpawnTimer -= dt;
      if (shieldSpawnTimer <= 0) spawnShieldPickup();
    }

    bullets = bullets.filter((b) => !b.dead);
    particles = particles.filter((p) => !p.dead);

    // Nave vs power-up
    if (powerUp && dist(ship, powerUp) < ship.radius + powerUp.radius) {
      tripleShotTimer = TRIPLE_SHOT_DURATION;
      explode(powerUp.x, powerUp.y, 6);
      powerUp = null;
    }

    // Nave vs ítem de escudo
    if (
      shieldPickup &&
      dist(ship, shieldPickup) < ship.radius + shieldPickup.radius
    ) {
      shieldTimer = SHIELD_DURATION;
      explode(shieldPickup.x, shieldPickup.y, 6);
      shieldPickup = null;
      resetShieldSpawn();
    }

    // Bala vs asteroide
    const newAsteroids: Asteroid[] = [];
    for (const b of bullets) {
      for (const a of asteroids) {
        if (!a.dead && !b.dead && dist(b, a) < a.radius) {
          b.dead = true;
          destroyAsteroid(a, newAsteroids);
        }
      }
    }
    asteroids = asteroids.filter((a) => !a.dead).concat(newAsteroids);
    bullets = bullets.filter((b) => !b.dead);

    // Nave vs asteroide
    if (ship.invincible <= 0) {
      const hitRadius = shieldTimer > 0 ? SHIELD_RADIUS : ship.radius;
      for (const a of asteroids) {
        if (dist(ship, a) < hitRadius + a.radius * 0.82) {
          if (shieldTimer > 0) {
            // El escudo absorbe el golpe y destruye el asteroide
            shieldTimer = 0;
            const fragments: Asteroid[] = [];
            destroyAsteroid(a, fragments);
            asteroids = asteroids.filter((x) => !x.dead).concat(fragments);
            ship.invincible = SHIELD_GRACE;
          } else {
            killShip();
          }
          break;
        }
      }
    }

    // Nivel completado
    if (state === "playing" && asteroids.length === 0) nextLevel();
  }

  // ── Draw ────────────────────────────────────────────────────────────────────
  // Puntuación, nivel y vidas los dibuja el HUD HTML de la plataforma.
  function drawPowerUpTimers() {
    if (!ctx) return;
    ctx.font = "15px monospace";
    ctx.textAlign = "left";
    let hudY = 26;
    if (tripleShotTimer > 0) {
      ctx.fillStyle = "#0ff";
      ctx.fillText(`TRIPLE  ${Math.ceil(tripleShotTimer)}s`, 14, hudY);
      hudY += 20;
    }
    if (shieldTimer > 0) {
      ctx.fillStyle = "#6f6";
      ctx.fillText(`ESCUDO  ${Math.ceil(shieldTimer)}s`, 14, hudY);
    }
    ctx.fillStyle = "#fff";
  }

  function draw() {
    if (!ctx) return;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, H);

    particles.forEach((p) => p.draw(ctx));
    asteroids.forEach((a) => a.draw(ctx));
    bullets.forEach((b) => b.draw(ctx));
    if (powerUp) powerUp.draw(ctx);
    if (shieldPickup) shieldPickup.draw(ctx);
    ship.draw(ctx, shieldTimer);

    drawPowerUpTimers();
  }

  // ── Loop principal ──────────────────────────────────────────────────────────
  function loop(ts: number) {
    const dt =
      lastTime === null ? 0 : Math.min((ts - lastTime) / 1000, 0.05);
    lastTime = ts;
    update(dt);
    draw();
    notifyStats();
    rafId = requestAnimationFrame(loop);
  }

  function startLoop() {
    if (!attached || paused || rafId) return;
    lastTime = null;
    rafId = requestAnimationFrame(loop);
  }

  function stopLoop() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    lastTime = null;
  }

  initGame();

  // ── API ─────────────────────────────────────────────────────────────────────
  return {
    attach() {
      if (attached) return;
      attached = true;
      window.addEventListener("keydown", onKeyDown);
      window.addEventListener("keyup", onKeyUp);
      notifyStats();
      draw();
      startLoop();
    },

    detach() {
      attached = false;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      stopLoop();
      clearKeys();
    },

    pause() {
      if (paused) return;
      paused = true;
      stopLoop();
      clearKeys();
    },

    resume() {
      if (!paused) return;
      paused = false;
      clearKeys();
      startLoop(); // startLoop reinicia lastTime: sin salto de dt
    },

    restart() {
      clearKeys();
      initGame();
      paused = false;
      notifyStats();
      draw();
      stopLoop();
      startLoop();
    },
  };
}
