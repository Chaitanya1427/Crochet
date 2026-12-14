const fs = require("fs");
const path = require("path");

const target = process.argv[2];
if (!["postgres", "sqlite"].includes(target)) {
  console.error("Usage: node scripts/switch-db.js <postgres|sqlite>");
  process.exit(1);
}

const schemaPath = path.join(__dirname, "..", "prisma", "schema.prisma");
let content = fs.readFileSync(schemaPath, "utf8");
if (target === "postgres") {
  content = content.replace(/provider\s*=\s*"sqlite"/, 'provider = "postgresql"');
} else {
  content = content.replace(/provider\s*=\s*"postgresql"/, 'provider = "sqlite"');
}
fs.writeFileSync(schemaPath, content, "utf8");
console.log(`Switched prisma/schema.prisma datasource provider to "${target}". Run "npx prisma generate" and "npx prisma db push".`);
