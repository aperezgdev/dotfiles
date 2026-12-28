#!/usr/bin/env node
const ALLOWED_ENV_SUFFIXES = ["example", "sample", "template", "dist"];

const SECRET_PATTERNS = [
  new RegExp(
    String.raw`(^|[\s"'\x60/\\=:(<])\.env(\.(?!(?:${ALLOWED_ENV_SUFFIXES.join("|")})\b)[\w.-]+)?(?=$|[\s"'\x60;|&)>,])`,
  ),
  /\bid_(rsa|dsa|ecdsa|ed25519)\b(?!\.pub)/,
  /\.(pem|p12|pfx)\b/,
  /[\/\\]\.ssh[\/\\]/,
  /[\/\\]\.aws[\/\\]credentials\b/,
  /\.credentials\.json\b/,
];

function textsToCheck(toolName, input) {
  switch (toolName) {
    case "Bash":
    case "PowerShell":
      return [input.command];
    case "Read":
    case "Edit":
    case "Write":
      return [input.file_path];
    case "Grep":
    case "Glob":
      return [input.path, input.pattern, input.glob];
    default:
      return [];
  }
}

let raw = "";
process.stdin.on("data", (chunk) => (raw += chunk));
process.stdin.on("end", () => {
  let event;
  try {
    event = JSON.parse(raw);
  } catch {
    process.exit(0);
  }

  const texts = textsToCheck(event.tool_name, event.tool_input || {}).filter(
    (t) => typeof t === "string" && t.length > 0,
  );

  for (const text of texts) {
    const hit = SECRET_PATTERNS.find((re) => re.test(text));
    if (hit) {
      process.stderr.write(
        `Blocked by block-secrets hook: this ${event.tool_name} call references a secret file ` +
          `(matched ${hit}). Do not read or print secrets; ask the user for the specific ` +
          `non-secret value you need, or use the .env.example file.\n`,
      );
      process.exit(2);
    }
  }
  process.exit(0);
});
