# WholeSaleApp Deterministic PreToolUse Guardrail Hook (Windows PowerShell)
# Reads Antigravity PreToolUse JSON from stdin and emits camelCase JSON on stdout.

$ErrorActionPreference = "Stop"

function Emit-Allow {
    Write-Output '{"decision":"allow"}'
    exit 0
}

function Emit-Deny([string]$Reason) {
    $payload = @{
        decision = "deny"
        reason   = $Reason
    } | ConvertTo-Json -Compress
    Write-Output $payload
    exit 0
}

function Emit-ForceAsk([string]$Reason) {
    $payload = @{
        decision = "force_ask"
        reason   = $Reason
    } | ConvertTo-Json -Compress
    Write-Output $payload
    exit 0
}

try {
    $rawInput = [Console]::In.ReadToEnd()
    if ([string]::IsNullOrWhiteSpace($rawInput)) {
        Emit-Allow
    }

    $data = $rawInput | ConvertFrom-Json
    $toolName = ""
    if ($null -ne $data.toolCall -and $null -ne $data.toolCall.name) {
        $toolName = [string]$data.toolCall.name
    }

    $argsObj = $null
    if ($null -ne $data.toolCall -and $null -ne $data.toolCall.args) {
        $argsObj = $data.toolCall.args
    }

    # 1. Secret Read Guardrail (Global across all agents)
    if ($toolName -eq "read_file") {
        $readPath = ""
        if ($null -ne $argsObj) {
            if ($null -ne $argsObj.Path) { $readPath = [string]$argsObj.Path }
            elseif ($null -ne $argsObj.path) { $readPath = [string]$argsObj.path }
        }

        if (-not [string]::IsNullOrWhiteSpace($readPath)) {
            $fileName = [System.IO.Path]::GetFileName($readPath)
            if (
                ($fileName -match "^\.env($|\.(?!example$))") -or
                ($fileName -match "\.(pem|key|jks|keystore|p12)$")
            ) {
                Emit-Deny "Guardrail blocked: Reading sensitive env/secret file '$fileName' is forbidden."
            }
        }

        Emit-Allow
    }

    # 2. File Write/Edit Guardrails
    if ($toolName -eq "write_file" -or $toolName -eq "edit_file") {
        $targetPath = ""
        if ($null -ne $argsObj) {
            if ($null -ne $argsObj.Path) { $targetPath = [string]$argsObj.Path }
            elseif ($null -ne $argsObj.path) { $targetPath = [string]$argsObj.path }
        }

        if (-not [string]::IsNullOrWhiteSpace($targetPath)) {
            $normPath = $targetPath -replace "\\", "/"
            $fileName = [System.IO.Path]::GetFileName($targetPath)

            # Block editing .git internals
            if ($normPath -match "(^|/)\.git(/|$)") {
                Emit-Deny "Guardrail blocked: Direct edits inside .git/ are forbidden."
            }

            # Block editing sensitive environment / secret / keystore files (allow .env.example)
            if (
                ($fileName -match "^\.env($|\.(?!example$))" ) -or
                ($fileName -match "\.(pem|key|jks|keystore|p12)$")
            ) {
                Emit-Deny "Guardrail blocked: Editing sensitive env/secret file '$fileName' is forbidden."
            }

            # Require explicit user confirmation for any edits to rules, hooks, skills, or agent prompts
            if (
                ($normPath -match "(^|/)\.agents(/|$)") -or
                ($fileName -ieq "GEMINI.md")
            ) {
                Emit-ForceAsk "Guardrail confirmation required: Modifying workflow rules, hooks, skills, or agent prompts ('$fileName') requires explicit developer approval."
            }
        }

        Emit-Allow
    }

    # 2. Shell Command Guardrails
    if ($toolName -eq "run_command") {
        $cmd = ""
        if ($null -ne $argsObj) {
            if ($null -ne $argsObj.CommandLine) { $cmd = [string]$argsObj.CommandLine }
            elseif ($null -ne $argsObj.commandLine) { $cmd = [string]$argsObj.commandLine }
        }

        if (-not [string]::IsNullOrWhiteSpace($cmd)) {
            # Block force-push
            if ($cmd -match "(?i)\bgit\s+push\b.*(--force\b|-f\b)") {
                Emit-Deny "Guardrail blocked: Force-pushing is forbidden."
            }

            # Block pushing directly to main
            if ($cmd -match "(?i)\bgit\s+push\b.*\bmain\b") {
                Emit-Deny "Guardrail blocked: Pushing directly to 'main' is forbidden."
            }

            # Block committing directly on main branch
            if ($cmd -match "(?i)\bgit\s+commit\b") {
                $workDir = if ($null -ne $data.cwd -and -not [string]::IsNullOrWhiteSpace([string]$data.cwd)) { [string]$data.cwd } else { (Get-Location).Path }
                $branch = (& git -C $workDir branch --show-current 2>$null)
                if ($branch -and $branch.Trim() -eq "main") {
                    Emit-Deny "Guardrail blocked: Direct commits to 'main' are forbidden. Branch from 'dev/feature' instead."
                }
            }

            # Block destructive SQL statements
            if ($cmd -match "(?i)\b(DROP\s+DATABASE|DROP\s+SCHEMA)\b") {
                Emit-Deny "Guardrail blocked: Destructive DROP DATABASE/SCHEMA command is forbidden."
            }
        }

        Emit-Allow
    }

    Emit-Allow
}
catch {
    # Fail-open on unexpected hook parse errors so valid dev commands aren't broken
    Emit-Allow
}
