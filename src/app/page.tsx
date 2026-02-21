"use client";

import { useState, useEffect, useCallback } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import { MetricEntry, MetricSource, Milestone, SOURCE_LABELS, SOURCE_ICONS } from "@/lib/types";
import { getMetrics, addMetric, deleteMetric, getMilestones, addMilestone, getLatestBySource } from "@/lib/storage";

const COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#a855f7", "#ef4444", "#06b6d4"];

export default function Home() {
  const [metrics, setMetrics] = useState<MetricEntry[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [showAddMetric, setShowAddMetric] = useState(false);
  const [showAddMilestone, setShowAddMilestone] = useState(false);

  // Form state
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [source, setSource] = useState<MetricSource>("youtube");
  const [metric, setMetric] = useState("subscribers");
  const [value, setValue] = useState("");

  // Milestone form
  const [msSource, setMsSource] = useState<MetricSource>("youtube");
  const [msMetric, setMsMetric] = useState("subscribers");
  const [msTarget, setMsTarget] = useState("");
  const [msLabel, setMsLabel] = useState("");

  const refresh = useCallback(() => {
    setMetrics(getMetrics());
    setMilestones(getMilestones());
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const handleAddMetric = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value) return;
    addMetric({ date, source, metric, value: parseFloat(value) });
    setValue("");
    setShowAddMetric(false);
    refresh();
  };

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msTarget || !msLabel) return;
    addMilestone({ source: msSource, metric: msMetric, target: parseFloat(msTarget), reached: false, label: msLabel });
    setMsTarget(""); setMsLabel("");
    setShowAddMilestone(false);
    refresh();
  };

  // Build chart data
  const chartData = (() => {
    const byDate = new Map<string, Record<string, number>>();
    for (const m of metrics) {
      const key = `${m.source}_${m.metric}`;
      if (!byDate.has(m.date)) byDate.set(m.date, {});
      byDate.get(m.date)![key] = m.value;
    }
    return Array.from(byDate.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, values]) => ({ date, ...values }));
  })();

  const seriesKeys = [...new Set(metrics.map((m) => `${m.source}_${m.metric}`))];
  const latest = getLatestBySource();

  return (
    <main className="min-h-screen p-6 md:p-10">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Growth Dashboard</h1>
            <p className="text-gray-500">Track metrics across all platforms</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowAddMilestone(true)}
              className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
              + Milestone
            </button>
            <button onClick={() => setShowAddMetric(true)}
              className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              + Add Data
            </button>
          </div>
        </div>

        {/* Latest metrics cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(latest).map(([key, data]) => {
            const [src] = key.split("_");
            return (
              <div key={key} className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
                <p className="text-sm text-gray-500">
                  {SOURCE_ICONS[src as MetricSource]} {SOURCE_LABELS[src as MetricSource]} - {data.metric}
                </p>
                <p className="text-2xl font-bold">{data.value.toLocaleString()}</p>
                <p className="text-xs text-gray-400">{data.date}</p>
              </div>
            );
          })}
        </div>

        {/* Milestones */}
        {milestones.length > 0 && (
          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-800">
            <h2 className="text-lg font-semibold mb-3">Milestones</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {milestones.map((ms) => (
                <div key={ms.id} className={`p-3 rounded-lg border ${ms.reached ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800" : "bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700"}`}>
                  <p className="font-medium text-sm">{ms.reached ? "🎉" : "🎯"} {ms.label}</p>
                  <p className="text-xs text-gray-500">
                    Target: {ms.target.toLocaleString()}
                    {ms.reachedDate && ` - Reached ${ms.reachedDate}`}
                  </p>
                  <div className="mt-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${ms.reached ? "bg-green-500" : "bg-blue-500"}`}
                      style={{ width: `${Math.min(100, ((latest[`${ms.source}_${ms.metric}`]?.value || 0) / ms.target) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Chart */}
        {chartData.length > 0 && (
          <div className="bg-white dark:bg-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-800">
            <h2 className="text-lg font-semibold mb-4">Growth Over Time</h2>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                {seriesKeys.map((key, i) => (
                  <Line key={key} type="monotone" dataKey={key} stroke={COLORS[i % COLORS.length]} strokeWidth={2} dot={{ r: 3 }} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Recent entries */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
          <div className="p-4 border-b border-gray-200 dark:border-gray-800">
            <h2 className="text-lg font-semibold">Recent Entries</h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-left">Source</th>
                <th className="px-4 py-3 text-left">Metric</th>
                <th className="px-4 py-3 text-right">Value</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {[...metrics].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 20).map((m) => (
                <tr key={m.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="px-4 py-2">{m.date}</td>
                  <td className="px-4 py-2">{SOURCE_ICONS[m.source]} {SOURCE_LABELS[m.source]}</td>
                  <td className="px-4 py-2">{m.metric}</td>
                  <td className="px-4 py-2 text-right font-mono">{m.value.toLocaleString()}</td>
                  <td className="px-4 py-2 text-right">
                    <button onClick={() => { deleteMetric(m.id); refresh(); }} className="text-red-500 text-xs">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add Metric Modal */}
        {showAddMetric && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowAddMetric(false)}>
            <form onSubmit={handleAddMetric} onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-md shadow-xl space-y-4">
              <h2 className="text-xl font-bold">Add Metric</h2>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 dark:bg-gray-800" />
              <select value={source} onChange={(e) => setSource(e.target.value as MetricSource)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 dark:bg-gray-800">
                {Object.entries(SOURCE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <input type="text" value={metric} onChange={(e) => setMetric(e.target.value)} placeholder="Metric name (subscribers, downloads...)"
                className="w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 dark:bg-gray-800" />
              <input type="number" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Value"
                className="w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 dark:bg-gray-800" />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddMetric(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg">Add</button>
              </div>
            </form>
          </div>
        )}

        {/* Add Milestone Modal */}
        {showAddMilestone && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowAddMilestone(false)}>
            <form onSubmit={handleAddMilestone} onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-md shadow-xl space-y-4">
              <h2 className="text-xl font-bold">Add Milestone</h2>
              <input type="text" value={msLabel} onChange={(e) => setMsLabel(e.target.value)} placeholder="Label (e.g. 10K YouTube Subs)"
                className="w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 dark:bg-gray-800" />
              <select value={msSource} onChange={(e) => setMsSource(e.target.value as MetricSource)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 dark:bg-gray-800">
                {Object.entries(SOURCE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <input type="text" value={msMetric} onChange={(e) => setMsMetric(e.target.value)} placeholder="Metric (subscribers, downloads...)"
                className="w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 dark:bg-gray-800" />
              <input type="number" value={msTarget} onChange={(e) => setMsTarget(e.target.value)} placeholder="Target value"
                className="w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 dark:bg-gray-800" />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddMilestone(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg">Add</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}
