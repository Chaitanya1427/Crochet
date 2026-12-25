import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();
const envPath = path.join(root, ".env");

function readEnvUrl() {
  if (!fs.existsSync(envPath)) return "";
  const raw = fs.readFileSync(envPath, "utf8");
  const match = raw.match(/^DATABASE_URL\s*=\s*"?([^"\r\n]+)"?/m);
  return match ? match[1].trim() : "";
}

function writeEnvUrl(dbUrl) {
  let content = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8") : "";
  if (/^DATABASE_URL\s*=/m.test(content)) {
    content = content.replace(/^DATABASE_URL\s*=.*$/m, `DATABASE_URL="${dbUrl}"`);
  } else {
    content = `DATABASE_URL="${dbUrl}"\n${content}`;
  }
  fs.writeFileSync(envPath, content, "utf8");
}

function main() {
  const urlArg = process.argv.find((a) => a.startsWith("--url="));
  let dbUrl = urlArg ? urlArg.slice(6).trim().replace(/^"|"$/g, "") : process.env.DATABASE_URL || readEnvUrl();

  if (!dbUrl || !/^postgres(ql)?:\/\//i.test(dbUrl)) {
    console.error(
      [
        "Missing or non-PostgreSQL DATABASE_URL for Neon.",
        "Provide your Neon connection string using either:",
        '  npm run db:neon -- --url="postgresql://neondb_owner:PASSWORD@ep-xxxx.aws.neon.tech/neondb?sslmode=require"',
        "or set DATABASE_URL in .env first, then run: npm run db:neon",
      ].join("\n")
    );
    process.exit(1);
  }

  if (urlArg) {
    writeEnvUrl(dbUrl);
    console.log("Updated .env with Neon DATABASE_URL.");
  }

  console.log("1/4 Switching Prisma schema provider to postgresql...");
  execSync("node scripts/switch-db.js neon", { stdio: "inherit" });

  console.log("2/4 Generating Prisma Client for PostgreSQL...");
  execSync("npx prisma generate", { stdio: "inherit" });

  console.log("3/4 Pushing schema tables to Neon PostgreSQL...");
  execSync("npx prisma db push", { stdio: "inherit" });

  console.log("4/4 Seeding CuratedByPoosha catalog, categories & settings into Neon...");
  execSync("npm run db:seed", { stdio: "inherit" });

  console.log("Neon PostgreSQL setup & seed completed cleanly!");
}

main();
