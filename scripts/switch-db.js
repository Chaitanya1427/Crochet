const fs = require("fs");
const path = require("path");

const target = (process.argv[2] || "").toLowerCase();
if (!["postgres", "postgresql", "neon", "sqlite"].includes(target)) {
  console.error("Usage: node scripts/switch-db.js <neon|postgres|sqlite>");
  process.exit(1);
}

const provider = target === "sqlite" ? "sqlite" : "postgresql";
const schemaPath = path.join(__dirname, "..", "prisma", "schema.prisma");
let content = fs.readFileSync(schemaPath, "utf8");
content = content.replace(/provider\s*=\s*"(sqlite|postgresql)"/, `provider = "${provider}"`);
fs.writeFileSync(schemaPath, content, "utf8");

console.log(
  `Switched prisma/schema.prisma datasource provider to "${provider}".`
);
if (provider === "postgresql") {
  console.log(
    'Next steps for Neon:\n  1. Set DATABASE_URL="postgresql://USER:PASSWORD@HOST/neondb?sslmode=require" in .env\n  2. Run: npx prisma generate && npx prisma db push && npm run db:seed'
  );
}
