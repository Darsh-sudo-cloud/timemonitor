import db from "./db.js";
import { checkSite } from "./check.js";

interface Site {
  id: number;
  url: string;
}

interface ReportRow {
  url: string;
  total: number;
  up: number | null;
  uptime: number | null;
  avg_ms: number | null;
}

function addSite(url: string): void {
  try {
    db.prepare("INSERT INTO sites (url) VALUES (?)").run(url);
    console.log(`Added ${url}`);
  } catch {
    console.log(`${url} is already being monitored.`);
  }
}

async function runChecks(): Promise<void> {
  const sites = db.prepare("SELECT id, url FROM sites").all() as Site[];

  if (sites.length === 0) {
    console.log("No sites yet. Add one with: npm run monitor -- add <url>");
    return;
  }

  const insert = db.prepare(
    "INSERT INTO checks (site_id, status_code, response_ms, ok) VALUES (?, ?, ?, ?)"
  );

  for (const site of sites) {
    const result = await checkSite(site.url);
    insert.run(site.id, result.statusCode, result.responseMs, result.ok ? 1 : 0);

    const status = result.ok ? "UP  " : "DOWN";
    console.log(`${status} ${site.url} (${result.responseMs} ms)`);
  }
}

function showReport(): void {
  const rows = db
    .prepare(`
      SELECT
        s.url AS url,
        COUNT(c.id) AS total,
        SUM(c.ok) AS up,
        ROUND(100.0 * SUM(c.ok) / COUNT(c.id), 1) AS uptime,
        ROUND(AVG(c.response_ms)) AS avg_ms
      FROM sites s
      LEFT JOIN checks c ON c.site_id = s.id
      GROUP BY s.id
      ORDER BY s.url
    `)
    .all() as ReportRow[];

  if (rows.length === 0) {
    console.log("No sites yet.");
    return;
  }

  console.log("\nSite                              Checks   Uptime   Avg ms");
  console.log("-".repeat(64));
  for (const row of rows) {
    const uptime = row.uptime === null ? "  n/a" : `${row.uptime}%`;
    const avg = row.avg_ms === null ? "n/a" : String(row.avg_ms);
    console.log(
      `${row.url.padEnd(34)}${String(row.total).padStart(6)}   ${uptime.padStart(6)}   ${avg.padStart(6)}`
    );
  }
  console.log();
}

// Runs a check now, then again every minute
async function watch(intervalMs = 60_000): Promise<void> {
  console.log(`Watching every ${intervalMs / 1000} seconds. Press Ctrl+C to stop.`);
  await runChecks();
  setInterval(() => {
    runChecks().catch((err) => console.error("Check failed:", err));
  }, intervalMs);
}

// Command router: reads the first word after the script name
const [command, ...args] = process.argv.slice(2);

switch (command) {
  case "add":
    if (!args[0]) {
      console.log("Usage: npm run monitor -- add <url>");
      break;
    }
    addSite(args[0]);
    break;
  case "check":
    await runChecks();
    break;
  case "report":
    showReport();
    break;
  case "watch":
    await watch();
    break;
  default:
    console.log("Commands: add <url> | check | report | watch");
}