#Requires -Version 5.1

<#
============================================================
SHARED STANDARD: DO NOT EDIT WITHOUT EXPLICIT AUTHORIZATION
SOURCE: https://github.com/pup-pack/templates
============================================================
shape.ps1 (ALL-REPOS) - Show Project Shape
============================================================
Updated: 2026-12-23
FOR: Windows PowerShell. On macOS or Linux, use shape.sh instead.

WHAT: Lists the files and folders in a project, skipping generated
      folders such as .venv and site. Read-only: changes nothing.

HOW: 1. Open the project folder in VS Code.
        Use one VS Code window per project.
        Check: the Explorer (left side) shows shape.ps1 at the top level,
        not inside another folder. If not, choose File > Open Folder
        and select the folder that contains shape.ps1.
     2. Open a terminal: in the VS Code menu, choose Terminal > New Terminal.
        It opens in the project folder and uses PowerShell.
     3. Paste this command and press Enter:

        .\shape.ps1

     If Windows says running scripts is disabled, paste this,
     press Enter, then run the command above again:

        Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass

     This allows scripts in this terminal window only.

CUSTOM: To skip or collapse more folders in one project,
        add shape.config.psd1 (see the CONFIGURE sections below).
============================================================
#>

# === CONFIGURE EXCLUDED DIRECTORIES ===

# WHY: These directories contain generated, cached, downloaded, or temporary
#      content rather than authored project structure.
#
# NOTE: Entries are directory names, not path or .gitignore patterns.
# NOTE: Do not include leading or trailing slashes.
# NOTE: Each name is matched against every directory component in the project,
#       so "bin" excludes directories named bin at any depth.

$excludedDirectories = @(
    ".cache",
    ".eggs",
    ".git",
    ".ipynb_checkpoints",
    ".lake",
    ".mypy_cache",
    ".nox",
    ".pytest_cache",
    ".pytype",
    ".ruff_cache",
    ".tox",
    ".venv",
    ".vscode-test",
    "__pycache__",
    "bin",
    "build",
    "coverage",
    "dist",
    "htmlcov",
    "node_modules",
    "out",
    "site",
    "target",
    "venv"
)


# === CONFIGURE COLLAPSED DIRECTORIES ===

# WHY: Some directories are useful to show as part of the project
#      structure but contain too many files to list individually.
#
# NOTE: Entries are paths relative to the project root.
# NOTE: Use forward slashes for cross-platform consistency.
# NOTE: The directory itself remains visible.
# NOTE: All files and subdirectories beneath it are omitted.
# NOTE: Unlike excluded directory names, these paths match only
#       their specified location in the project.
#
# CUSTOM: Add other generated asset directories when needed.

$collapsedDirectories = @(
    "docs/app/assets"
)

# === LOAD OPTIONAL PROJECT CONFIGURATION ===

# WHY: Support project-specific exclusions and collapsed directories
#      without modifying the standard ALL-REPOS script.
#
# NOTE: PowerShell data files (.psd1) support comments and annotations.
# NOTE: Project configuration extends rather than replaces defaults.
# NOTE: No additional configuration file is required for most projects.

$configPath = Join-Path (Get-Location).Path "shape.config.psd1"

if (Test-Path -LiteralPath $configPath -PathType Leaf) {
    $config = Import-PowerShellDataFile -LiteralPath $configPath

    if ($config.ContainsKey("ExcludedDirectories")) {
        $excludedDirectories += @($config.ExcludedDirectories)
    }

    if ($config.ContainsKey("CollapsedDirectories")) {
        $collapsedDirectories += @($config.CollapsedDirectories)
    }
}


# === GET PROJECT SHAPE ===

$projectRoot = (Get-Location).Path

Get-ChildItem -Path $projectRoot -Recurse -Force |
    Where-Object {
        $relativePath = $_.FullName.Substring($projectRoot.Length).TrimStart('\', '/')

        $pathParts = $relativePath -split '[\\/]'

        $exclude = $false

        # WHY: Exclude generated directories and everything beneath them.
        foreach ($directory in $excludedDirectories) {
            if ($pathParts -contains $directory) {
                $exclude = $true
                break
            }
        }

        # WHY: Keep selected generated directories visible while hiding
        #      their contents from the project shape.
        if (-not $exclude) {
            $normalizedPath = $relativePath -replace '\\', '/'

            foreach ($directory in $collapsedDirectories) {
                if ($normalizedPath.StartsWith(
                    "$directory/",
                    [System.StringComparison]::OrdinalIgnoreCase
                )) {
                    $exclude = $true
                    break
                }
            }
        }

        -not $exclude
    } |
ForEach-Object {
        $relativePath = $_.FullName.Substring($projectRoot.Length).TrimStart('\', '/')

        # WHY: Use concise, platform-independent relative paths.
        $normalizedPath = $relativePath -replace '\\', '/'

        # WHY: A trailing slash distinguishes directories from files.
        if ($_.PSIsContainer) {
            "$normalizedPath/"
        }
        else {
            $normalizedPath
        }
    } |
    Sort-Object -Unique
