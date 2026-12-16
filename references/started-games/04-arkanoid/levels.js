// 10 niveles fijos. Cada fila tiene 10 caracteres, uno por columna:
// .  vacío      R  red       Y  yellow    G  green
// C  cyan       M  magenta   H  hotpink   X  gray (2 golpes)
const LEVELS = [
  // 1: la rejilla actual
  ["RRRRRRRRRR", "YYYYYYYYYY", "GGGGGGGGGG", "CCCCCCCCCC", "MMMMMMMMMM", "HHHHHHHHHH"],
  // 2: pirámide
  ["....RR....", "...YYYY...", "..GGGGGG..", ".CCCCCCCC.", "MMMMMMMMMM", "HHHHHHHHHH"],
  // 3: columnas
  ["RR.YY.GG.C", "RR.YY.GG.C", "XX.YY.GG.X", "RR.YY.GG.C", "RR.YY.GG.C", "RR.YY.GG.C"],
  // 4: tablero
  [
    "R.R.R.R.R.",
    ".Y.Y.Y.Y.Y",
    "X.X.X.X.X.",
    ".G.G.G.G.G",
    "C.C.C.C.C.",
    ".M.M.M.M.M",
    "H.H.H.H.H.",
  ],
  // 5: rombo
  [
    "....XX....",
    "...RRRR...",
    "..YYXXYY..",
    ".GGXXXXGG.",
    "..CCXXCC..",
    "...MMMM...",
    "....XX....",
  ],
  // 6: marco
  [
    "XXXXXXXXXX",
    "R........R",
    "R.YYYYYY.R",
    "R.GXXXXG.R",
    "R.CCCCCC.R",
    "R........R",
    "XXXXXXXXXX",
  ],
  // 7: franjas
  [
    "XXXXXXXXXX",
    "RRRRRRRRRR",
    "XXXXXXXXXX",
    "GGGGGGGGGG",
    "XXXXXXXXXX",
    "MMMMMMMMMM",
    "HHHHHHHHHH",
  ],
  // 8: cruz
  [
    "RR..XX..RR",
    "YY..XX..YY",
    "XXXXXXXXXX",
    "XXXXXXXXXX",
    "GG..XX..GG",
    "CC..XX..CC",
    "MM..XX..MM",
  ],
  // 9: fortaleza
  [
    "XXXXXXXXXX",
    "XRRRRRRRRX",
    "XYXXXXXXYX",
    "XGXCCCCXGX",
    "XMXXXXXXMX",
    "XHHHHHHHHX",
    "XXXXXXXXXX",
    "RRRRRRRRRR",
  ],
  // 10: muro gris
  [
    "XXXXXXXXXX",
    "XXXXXXXXXX",
    "XXRRXXRRXX",
    "XXXXXXXXXX",
    "XYYXXXXYYX",
    "XXXXXXXXXX",
    "XXGGXXGGXX",
    "XXXXXXXXXX",
    "XXXXXXXXXX",
  ],
];
