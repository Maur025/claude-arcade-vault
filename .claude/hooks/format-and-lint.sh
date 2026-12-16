#!/usr/bin/env bash
# PostToolUse: pasa por Prettier (y oxlint si es JS/TS) el archivo que Claude acaba de escribir.

file=$(jq -r '.tool_input.file_path // empty')
root=$(realpath "${CLAUDE_PROJECT_DIR:?}")

[[ -n $file && -f $file ]] || exit 0
file=$(realpath "$file")
[[ $file == "$root"/* ]] || exit 0

case ${file#"$root"/} in
  node_modules/* | .next/* | references/*) exit 0 ;;
esac

# Node instalado con nvm no está en el PATH de shells no interactivos.
if ! command -v node >/dev/null; then
  export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
  [[ -s $NVM_DIR/nvm.sh ]] && . "$NVM_DIR/nvm.sh" >/dev/null
fi

cd "$root" || exit 0

if ! out=$(pnpm exec prettier --write --ignore-unknown "$file" 2>&1); then
  printf 'Prettier falló:\n%s\n' "$out" >&2
  exit 2
fi

case $file in
  *.js | *.jsx | *.ts | *.tsx | *.mjs | *.cjs)
    if ! out=$(pnpm exec oxlint --fix "$file" 2>&1); then
      printf 'oxlint encontró errores:\n%s\n' "$out" >&2
      exit 2
    fi
    ;;
esac

exit 0
