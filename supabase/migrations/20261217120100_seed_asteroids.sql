-- Seed de Asteroids con los datos actuales de lib/games.ts (SPEC 06)

insert into public.games (id, title, short, long, cat, cover, color)
values (
  'asteroids',
  'ASTEROIDS',
  'Pulveriza asteroides en gravedad cero.',
  'Tu nave triangular flota en vacío absoluto. Dispara y rota para dividir asteroides en fragmentos cada vez más pequeños. Recoge el disparo triple y activa el escudo para sobrevivir.',
  'SHOOTER',
  'cover-asteroids',
  'yellow'
)
on conflict (id) do nothing;
