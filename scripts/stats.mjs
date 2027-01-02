#!/usr/bin/env node
// Prints cookieless page-view and daily-completion counts from Cloud Run logs.
import { execFileSync } from "node:child_process";

let project = process.env.GCP_PROJECT || "";
if (!project) {
  try {
    project = execFileSync("gcloud", ["config", "get-value", "project"], { encoding: "utf8" }).trim();
  } catch {
    project = "";
  }
}
if (!project || project === "(unset)") {
  console.error("Set GCP_PROJECT=<your-gcp-project-id> or configure a default gcloud project.");
  process.exit(1);
}
const limit = process.env.LIMIT || "1000";

const raw = execFileSync(
  "gcloud",
  [
    "logging",
    "read",
    'jsonPayload.metric="dakkle_event"',
    `--project=${project}`,
    `--billing-project=${project}`,
    `--limit=${limit}`,
    "--format=json",
    "--quiet",
  ],
  { encoding: "utf8" }
);

const entries = JSON.parse(raw || "[]");
let dailyViews = 0;
let rosterViews = 0;
let completions = 0;
let scoreSum = 0;
let scoredCount = 0;

for (const entry of entries) {
  const p = entry?.jsonPayload;
  if (!p) continue;
  if (p.event === "page_view") {
    if (p.view === "roster") rosterViews++;
    else dailyViews++;
  } else if (p.event === "daily_complete") {
    completions++;
    if (Number.isInteger(p.score) && p.score >= 0 && p.score <= 5) {
      scoreSum += p.score;
      scoredCount++;
    }
  }
}

console.log(`Dakkle cookieless log stats (last ${entries.length} events, project=${project}):`);
console.log(`  Page views (daily):  ${dailyViews}`);
console.log(`  Page views (roster): ${rosterViews}`);
console.log(`  Daily completions:   ${completions}`);
if (scoredCount > 0) {
  console.log(`  Avg daily score:     ${(scoreSum / scoredCount).toFixed(2)} / 5`);
}
