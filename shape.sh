#!/usr/bin/env bash
# ============================================================
# SHARED STANDARD: DO NOT EDIT WITHOUT EXPLICIT AUTHORIZATION
# SOURCE: https://github.com/pup-pack/templates
# ============================================================
# shape.sh (ALL-REPOS) - Show Project Shape
# ============================================================
# Updated: 2026-12-23
# FOR: macOS and Linux (bash or zsh). On Windows, use shape.ps1 instead.
#
# WHAT: Lists the files and folders in a project, skipping generated
#       folders such as .venv and site. Read-only: changes nothing.
#
# HOW: 1. Open the project folder in VS Code.
#         Use one VS Code window per project.
#         Check: the Explorer (left side) shows shape.sh at the top level,
#         not inside another folder. If not, choose File > Open Folder
#         and select the folder that contains shape.sh.
#      2. Open a terminal: in the VS Code menu, choose Terminal > New Terminal.
#         It opens in the project folder.
#      3. Paste this command and press Return (Mac) or Enter (Linux):
#
#         bash shape.sh
#
# CUSTOM: Uses the same optional shape.config.psd1 as shape.ps1.
# ============================================================

set -euo pipefail

# === CONFIGURE EXCLUDED DIRECTORIES ===

# WHY: These directories contain generated, cached, downloaded, or temporary
#      content rather than authored project structure.
# NOTE: Entries are directory names matched at any depth.
# NOTE: Keep in sync with shape.ps1.

excluded=(
    ".cache"
    ".eggs"
    ".git"
    ".ipynb_checkpoints"
    ".lake"
    ".mypy_cache"
    ".nox"
    ".pytest_cache"
    ".pytype"
    ".ruff_cache"
    ".tox"
    ".venv"
    ".vscode-test"
    "__pycache__"
    "bin"
    "build"
    "coverage"
    "dist"
    "htmlcov"
    "node_modules"
    "out"
    "site"
    "target"
    "venv"
)

# === CONFIGURE COLLAPSED DIRECTORIES ===

# WHY: Show these directories but not the many files beneath them.
# NOTE: Entries are paths relative to the project root, with forward slashes.

collapsed=(
    "docs/app/assets"
)

# === LOAD OPTIONAL PROJECT CONFIGURATION ===

# WHY: Print the quoted entries of one array in shape.config.psd1.
config_entries() {
    awk -v key="$1" '
        { sub(/#.*/, "") }
        $0 ~ "^[[:space:]]*" key "[[:space:]]*=" { inside = 1 }
        inside {
            line = $0
            while (match(line, /"[^"]*"/)) {
                print substr(line, RSTART + 1, RLENGTH - 2)
                line = substr(line, RSTART + RLENGTH)
            }
            if ($0 ~ /\)/) { inside = 0 }
        }
    ' shape.config.psd1
}

if [ -f shape.config.psd1 ]; then
    while IFS= read -r entry; do
        [ -n "$entry" ] && excluded+=("$entry")
    done < <(config_entries "ExcludedDirectories")

    while IFS= read -r entry; do
        [ -n "$entry" ] && collapsed+=("${entry%/}")
    done < <(config_entries "CollapsedDirectories")
fi

# === GET PROJECT SHAPE ===

# OBS: The ${arr[@]+"${arr[@]}"} form keeps empty lists safe in bash 3.2.
# WHY: Build one find expression:
#      excluded names are pruned (with everything beneath them),
#      collapsed paths are printed but not descended into,
#      everything else is printed.
expr=( "(" )
for name in ${excluded[@]+"${excluded[@]}"}; do
    [ "${#expr[@]}" -gt 1 ] && expr+=( -o )
    expr+=( -name "$name" )
done
expr+=( ")" -prune )

collapse_expr=()
for path in ${collapsed[@]+"${collapsed[@]}"}; do
    [ "${#collapse_expr[@]}" -gt 0 ] && collapse_expr+=( -o )
    collapse_expr+=( -ipath "./$path" )
done

if [ "${#collapse_expr[@]}" -gt 0 ]; then
    find . -mindepth 1 "${expr[@]}" -o "(" "${collapse_expr[@]}" ")" -print -prune -o -print
else
    find . -mindepth 1 "${expr[@]}" -o -print
fi |
while IFS= read -r item; do
    item="${item#./}"
    # WHY: A trailing slash distinguishes directories from files.
    if [ -d "$item" ]; then
        printf '%s/\n' "$item"
    else
        printf '%s\n' "$item"
    fi
done |
LC_ALL=C sort -f -u
