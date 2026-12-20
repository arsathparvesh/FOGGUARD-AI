// Create (or promote) an Admin account.
// Usage:  node scripts/createAdmin.js "Full Name" admin@example.com "StrongPassword"
// or:     npm run create-admin -- "Full Name" admin@example.com "StrongPassword"

const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const { randomUUID } = require("crypto");

const usersFile = path.join(__dirname, "../data/users.json");

async function main() {
  const [name, emailArg, password] = process.argv.slice(2);

  if (!name || !emailArg || !password) {
    console.error(
      'Usage: node scripts/createAdmin.js "Full Name" email@example.com "Password"'
    );
    process.exit(1);
  }

  const email = emailArg.trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error("Please enter a valid email address.");
    process.exit(1);
  }

  if (password.length < 8 || password.length > 72) {
    console.error("Password must contain 8 to 72 characters.");
    process.exit(1);
  }

  fs.mkdirSync(path.dirname(usersFile), { recursive: true });

  const users = fs.existsSync(usersFile)
    ? JSON.parse(fs.readFileSync(usersFile, "utf8") || "[]")
    : [];

  const hashedPassword = await bcrypt.hash(password, 12);
  const existing = users.find((user) => user.email === email);

  if (existing) {
    existing.role = "Admin";
    existing.password = hashedPassword;
    console.log(`Existing user promoted to Admin: ${email}`);
  } else {
    users.push({
      id: randomUUID(),
      name: name.trim(),
      email,
      password: hashedPassword,
      role: "Admin",
      createdAt: new Date().toISOString()
    });
    console.log(`Admin account created: ${email}`);
  }

  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2), "utf8");
}

main().catch((error) => {
  console.error("Failed to create admin:", error.message);
  process.exit(1);
});
