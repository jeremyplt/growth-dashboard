import { MetricEntry, Milestone } from "./types";

const METRICS_KEY = "growth_metrics";
const MILESTONES_KEY = "growth_milestones";

export function getMetrics(): MetricEntry[] {
  if (typeof window === "undefined") return [];
  return JSON.parse(localStorage.getItem(METRICS_KEY) || "[]");
}

export function saveMetrics(entries: MetricEntry[]) {
  localStorage.setItem(METRICS_KEY, JSON.stringify(entries));
}

export function addMetric(entry: Omit<MetricEntry, "id">): MetricEntry {
  const entries = getMetrics();
  const newEntry = { ...entry, id: crypto.randomUUID() };
  entries.push(newEntry);
  saveMetrics(entries);
  checkMilestones(entry.source, entry.metric, entry.value);
  return newEntry;
}

export function deleteMetric(id: string) {
  saveMetrics(getMetrics().filter((e) => e.id !== id));
}

export function getMilestones(): Milestone[] {
  if (typeof window === "undefined") return [];
  return JSON.parse(localStorage.getItem(MILESTONES_KEY) || "[]");
}

export function saveMilestones(milestones: Milestone[]) {
  localStorage.setItem(MILESTONES_KEY, JSON.stringify(milestones));
}

export function addMilestone(ms: Omit<Milestone, "id">): Milestone {
  const milestones = getMilestones();
  const newMs = { ...ms, id: crypto.randomUUID() };
  milestones.push(newMs);
  saveMilestones(milestones);
  return newMs;
}

function checkMilestones(source: string, metric: string, value: number) {
  const milestones = getMilestones();
  let changed = false;
  for (const ms of milestones) {
    if (ms.source === source && ms.metric === metric && !ms.reached && value >= ms.target) {
      ms.reached = true;
      ms.reachedDate = new Date().toISOString().slice(0, 10);
      changed = true;
    }
  }
  if (changed) saveMilestones(milestones);
}

export function getLatestBySource(): Record<string, { value: number; date: string; metric: string }> {
  const metrics = getMetrics();
  const latest: Record<string, { value: number; date: string; metric: string }> = {};
  for (const m of metrics.sort((a, b) => a.date.localeCompare(b.date))) {
    latest[`${m.source}_${m.metric}`] = { value: m.value, date: m.date, metric: m.metric };
  }
  return latest;
}
