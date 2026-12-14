## Arcade Vault

Es una plataforma para jugar online y competir por la mayor cantidad de puntos.

## Usa Spec Driven Design

Basado en /spec y /spec-impl

Siguiendo las buenas practicas recomendadas aquí:
https://github.com/Klerith/fernando-skills

## Skills usadas

```bash
npx skills@latest add Klerith/fernando-skills
```

## Comandos

Usar `pnpm` (fijado en `packageManager`).

```bash
pnpm dev                                        # servidor de desarrollo
pnpm build                                      # build de producción
pnpm start                                      # servir el build
pnpm lint                                       # ESLint; para un archivo: pnpm lint app/page.tsx
pnpm exec next typegen && pnpm exec tsc --noEmit  # type-check
```

`next typegen` genera los tipos globales de rutas (como `LayoutProps<"/">`), que `tsc` necesita.

No hay framework de tests configurado.
