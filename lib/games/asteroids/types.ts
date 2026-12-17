export type AsteroidsStats = {
  score: number;
  lives: number;
  level: number;
};

export type AsteroidsCallbacks = {
  onStats: (stats: AsteroidsStats) => void; // solo cuando algún valor cambia
  onGameOver: (finalScore: number) => void; // al perder la última vida
};

export type AsteroidsGame = {
  attach: () => void; // registra teclado y arranca el loop, en pausa si ya estaba pausado
  detach: () => void; // quita listeners, cancela el frame y limpia las teclas
  pause: () => void;
  resume: () => void; // reinicia la referencia de tiempo para no dar un salto de dt
  restart: () => void; // nueva partida con 3 vidas, nivel 1 y 0 puntos
};
