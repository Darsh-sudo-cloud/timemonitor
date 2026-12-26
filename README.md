<h1 align="center">Uptime Monitor</h1>

<p align="center">
  <strong>A command-line tool that checks websites, records response times, and reports uptime.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-3178C6.svg?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Node.js-339933.svg?logo=nodedotjs&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/SQLite-003B57.svg?logo=sqlite&logoColor=white" alt="SQLite">
</p>

---

## Description

Uptime Monitor is a small command-line tool that checks a list of websites, records each result in a SQLite database, and shows a report of uptime and average response time. You add sites with one command, check them once or on a timer, and see the history at any time.

## Features

- **Add sites:** Save any URL to the monitor.
- **Check once or continuously:** Run a single check, or watch and check every minute.
- **Uptime report:** See the number of checks, uptime percentage, and average response time per site.
- **Timeouts:** Slow sites are cut off after 5 seconds, so one site can't stall the others.
- **Local storage:** Results are kept in `monitor.db`, on your machine only.

## Getting started

### Requirements

- [Node.js](https://nodejs.org) 18 or newer
- [Git](https://git-scm.com)

### Run it locally

```bash
# 1. Clone the repository
git clone https://github.com/Darsh-sudo-cloud/uptime-monitor.git
cd uptime-monitor

# 2. Install dependencies
npm install

# 3. Add a site and run a check
npm run monitor -- add https://github.com
npm run monitor -- check
```

## Commands

| Command | What it does |
| --- | --- |
| `npm run monitor -- add <url>` | Adds a site to monitor |
| `npm run monitor -- check` | Checks every site once |
| `npm run monitor -- report` | Shows uptime and average response time |
| `npm run monitor -- watch` | Checks every site every 60 seconds |

## Example report

```
Site                                        Checks   Uptime   Avg ms
--------------------------------------------------------------------
https://example.com                              4     100%      245
https://github.com                               4     100%      136
https://this-site-does-not-exist-123.com         4       0%       29
```

## Project structure

```
uptime-monitor/
├── src/
│   ├── index.ts      Command handling and reports
│   ├── check.ts      Site checks with timeouts
│   └── db.ts         Database setup and tables
├── package.json
├── tsconfig.json
└── README.md
```

## How it works

1. `add` inserts a URL into the `sites` table.
2. `check` sends a request to each site with `fetch` and an `AbortController` timeout, then saves the status code, response time, and result in the `checks` table.
3. `report` runs a SQL query with `LEFT JOIN`, `COUNT`, `SUM`, and `AVG` to summarise each site's history.

## What I learned

- **Prepared statements:** Values are passed with `?` placeholders, which protects queries from SQL injection.
- **Aggregates with joins:** A `LEFT JOIN` keeps sites with no checks, and `GROUP BY` gives one row per site.
- **Timeouts:** `AbortController` cancels slow requests so one site can't block the rest.
- **Typed database rows:** Interfaces describe each query result, so the report code knows the shape of its data.

## Author

Made by **Darsh Vora**.
