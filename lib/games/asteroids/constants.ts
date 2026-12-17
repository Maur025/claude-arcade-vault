// Tamaño lógico del canvas. Origen arriba a la izquierda.
export const W = 800;
export const H = 600;

// ── Power-up: disparo triple ──────────────────────────────────────────────────
export const TRIPLE_SHOT_DURATION = 5; // segundos de efecto
export const POWERUP_MAX_FRACTION = 0.7; // el drop ocurre antes de este % de destrucciones del nivel
export const POWERUP_TTL = 8; // segundos visible antes de desaparecer
export const FAN_ANGLE = 0.26; // ~15° entre balas del abanico

// ── Power-up: escudo ──────────────────────────────────────────────────────────
export const SHIELD_DURATION = 5; // segundos de efecto
export const SHIELD_RADIUS = 22; // radio del círculo de energía
export const SHIELD_SPAWN_MIN = 15; // intervalo mínimo entre apariciones (s)
export const SHIELD_SPAWN_MAX = 25; // intervalo máximo entre apariciones (s)
export const SHIELD_GRACE = 1; // invencibilidad breve tras absorber un golpe
export const SHIELD_SAFE_DIST = 150; // distancia mínima a la nave al aparecer

// ── Asteroides ────────────────────────────────────────────────────────────────
export const RADII = [0, 16, 30, 50]; // por tamaño 1, 2, 3
export const SPEEDS = [0, 85, 55, 32]; // velocidad base por tamaño
export const POINTS = [0, 100, 50, 20]; // puntos por tamaño

// Forma fija (de imagen) para asteroides grandes; puntos en px de imagen 400x400
export const BIG_SHAPE: [number, number][] = (
  [
    [189, 63],
    [267, 86],
    [251, 171],
    [331, 195],
    [308, 282],
    [238, 279],
    [205, 335],
    [108, 287],
    [62, 206],
    [83, 119],
  ] as [number, number][]
).map(([x, y]) => [(x - 200) / 138, (y - 200) / 138]);
