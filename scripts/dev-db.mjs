import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync } from "node:fs";
import path from "node:path";
import EmbeddedPostgres from "embedded-postgres";

const root = process.cwd();
const localDir = path.join(root, ".local-postgres");
const dataDir = path.join(localDir, "data");
const secretsPath = path.join(localDir, "connection.json");
const envPath = path.join(root, ".env");
const backupPath = path.join(localDir, "original.env");
const setupMarker = path.join(localDir, "configured");
const port = 55432;
const database = "tebi_development";

mkdirSync(localDir, { recursive: true });
if (!existsSync(secretsPath)) {
  if (existsSync(dataDir)) throw new Error("Database data exists but its connection settings are missing. Refusing to overwrite it.");
  writeFileSync(secretsPath, JSON.stringify({ user: "tebi_dev", password: randomBytes(24).toString("hex") }), { mode: 0o600, flag: "wx" });
}
const { user, password } = JSON.parse(readFileSync(secretsPath, "utf8"));
const pg = new EmbeddedPostgres({
  databaseDir: dataDir,
  user,
  password,
  port,
  authMethod: "scram-sha-256",
  persistent: true,
  postgresFlags: ["-c", "listen_addresses=127.0.0.1"],
  onLog: () => {},
});

if (!existsSync(path.join(dataDir, "PG_VERSION"))) {
  if (existsSync(dataDir)) throw new Error("The database directory is incomplete. Inspect .local-postgres/data before retrying.");
  console.log("Initializing local PostgreSQL...");
  await pg.initialise();
}
await pg.start();

try {
  const client = pg.getPgClient();
  await client.connect();
  const result = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [database]);
  if (!result.rowCount) await client.query(`CREATE DATABASE "${database}"`);
  await client.end();

  if (!existsSync(setupMarker)) {
    if (existsSync(envPath) && !existsSync(backupPath)) copyFileSync(envPath, backupPath);
    let env = existsSync(envPath) ? readFileSync(envPath, "utf8") : "";
    const url = `postgresql://${user}:${encodeURIComponent(password)}@127.0.0.1:${port}/${database}?schema=public`;
    for (const key of ["DATABASE_URL", "DIRECT_URL"]) {
      const entry = `${key}="${url}"`;
      const pattern = new RegExp(`^\\s*${key}=.*$`, "m");
      env = pattern.test(env) ? env.replace(pattern, entry) : `${env.replace(/\s*$/, "")}\n${entry}\n`;
    }
    writeFileSync(envPath, env, { mode: 0o600 });
    writeFileSync(setupMarker, "Local database configured.\n");
  }
  console.log(`Local PostgreSQL is ready on 127.0.0.1:${port}. Keep this process running while developing.`);
} catch (error) {
  await pg.stop();
  throw error;
}
