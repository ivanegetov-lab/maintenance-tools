"use client";

import { useState, useCallback } from "react";
import {
  type AssetInput,
  type ScoredAsset,
  type CriticalityLevel,
  scoreAsset,
  parsePasteData,
} from "@/lib/scoring";

const EMPTY_ASSET: Omit<AssetInput, "id"> = {
  name: "",
  criticality: "medium",
  ageYears: 5,
  failuresLast12Months: 0,
  daysSinceLastMaintenance: 30,
  hasSafetyRequirement: false,
  hasOpenWorkOrder: false,
  estimatedHourlyDowntimeCost: 0,
};

const SAMPLE_ASSETS: AssetInput[] = [
  {
    id: "s1",
    name: "Boiler Feed Pump #2",
    criticality: "critical",
    ageYears: 14,
    failuresLast12Months: 4,
    daysSinceLastMaintenance: 67,
    hasSafetyRequirement: true,
    hasOpenWorkOrder: false,
    estimatedHourlyDowntimeCost: 2500,
  },
  {
    id: "s2",
    name: "Conveyor Belt A-Line",
    criticality: "high",
    ageYears: 8,
    failuresLast12Months: 2,
    daysSinceLastMaintenance: 21,
    hasSafetyRequirement: false,
    hasOpenWorkOrder: true,
    estimatedHourlyDowntimeCost: 800,
  },
  {
    id: "s3",
    name: "HVAC Unit — Building 3",
    criticality: "medium",
    ageYears: 3,
    failuresLast12Months: 0,
    daysSinceLastMaintenance: 45,
    hasSafetyRequirement: false,
    hasOpenWorkOrder: false,
    estimatedHourlyDowntimeCost: 150,
  },
  {
    id: "s4",
    name: "CNC Mill #7",
    criticality: "high",
    ageYears: 11,
    failuresLast12Months: 3,
    daysSinceLastMaintenance: 90,
    hasSafetyRequirement: false,
    hasOpenWorkOrder: false,
    estimatedHourlyDowntimeCost: 1200,
  },
  {
    id: "s5",
    name: "Emergency Generator",
    criticality: "critical",
    ageYears: 6,
    failuresLast12Months: 1,
    daysSinceLastMaintenance: 120,
    hasSafetyRequirement: true,
    hasOpenWorkOrder: false,
    estimatedHourlyDowntimeCost: 5000,
  },
];

const RISK_COLORS = {
  critical: { bg: "bg-critical-bg", text: "text-critical", border: "border-critical/20", bar: "bg-critical" },
  high: { bg: "bg-high-bg", text: "text-high", border: "border-high/20", bar: "bg-high" },
  medium: { bg: "bg-medium-bg", text: "text-medium", border: "border-medium/20", bar: "bg-medium" },
  low: { bg: "bg-low-bg", text: "text-low", border: "border-low/20", bar: "bg-low" },
};

const RISK_LABELS = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
};

export default function HomePage() {
  const [assets, setAssets] = useState<AssetInput[]>([]);
  const [results, setResults] = useState<ScoredAsset[] | null>(null);
  const [inputMode, setInputMode] = useState<"manual" | "paste">("manual");
  const [pasteText, setPasteText] = useState("");
  const [editingAsset, setEditingAsset] = useState<Omit<AssetInput, "id">>(EMPTY_ASSET);
  const [showHowItWorks, setShowHowItWorks] = useState(false);

  const addAsset = useCallback(() => {
    if (!editingAsset.name.trim()) return;
    setAssets((prev) => [...prev, { ...editingAsset, id: `a-${Date.now()}` }]);
    setEditingAsset(EMPTY_ASSET);
  }, [editingAsset]);

  const removeAsset = useCallback((id: string) => {
    setAssets((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const handlePaste = useCallback(() => {
    const parsed = parsePasteData(pasteText);
    if (parsed.length > 0) {
      setAssets((prev) => [...prev, ...parsed]);
      setPasteText("");
      setInputMode("manual");
    }
  }, [pasteText]);

  const loadSample = useCallback(() => {
    setAssets(SAMPLE_ASSETS);
  }, []);

  const calculate = useCallback(() => {
    const scored = assets.map(scoreAsset);
    scored.sort((a, b) => b.score - a.score);
    setResults(scored);
    setTimeout(() => {
      document.getElementById("results")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  }, [assets]);

  const reset = useCallback(() => {
    setAssets([]);
    setResults(null);
    setPasteText("");
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-surface">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <span className="font-semibold text-lg tracking-tight">Maintenance Priority Score</span>
          </div>
          <button
            onClick={() => setShowHowItWorks(!showHowItWorks)}
            className="text-sm text-text-muted hover:text-primary transition-colors"
          >
            How it works
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-surface border-b border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="max-w-2xl animate-fade-in">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
              Stop guessing what to fix first.
            </h1>
            <p className="mt-4 text-lg text-text-secondary leading-relaxed">
              Input your assets. Get a ranked priority list based on the same risk scoring
              methodology used by world-class maintenance organizations.
              Free, instant, no signup required.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() =>
                  document.getElementById("input-section")?.scrollIntoView({ behavior: "smooth" })
                }
                className="px-5 py-2.5 bg-primary text-white font-medium rounded-lg hover:opacity-90 transition-opacity"
              >
                Start scoring
              </button>
              <button
                onClick={loadSample}
                className="px-5 py-2.5 bg-surface-alt text-text-secondary font-medium rounded-lg border border-border hover:border-primary/30 transition-colors"
              >
                Try with sample data
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* How it works (collapsible) */}
      {showHowItWorks && (
        <section className="bg-surface-alt border-b border-border animate-fade-in">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
            <h2 className="text-xl font-semibold mb-6">How the scoring works</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  title: "Consequence",
                  range: "0–25",
                  desc: "Impact of failure: asset criticality, hourly downtime cost, safety requirements.",
                },
                {
                  title: "Likelihood",
                  range: "0–25",
                  desc: "Probability of failure: historical failure rate and age-based degradation curve.",
                },
                {
                  title: "Detection Gap",
                  range: "0–25",
                  desc: "How visible is the risk? Based on maintenance recency and whether work is already planned.",
                },
                {
                  title: "Operational Load",
                  range: "0–25",
                  desc: "Current burden: recent failures, maintenance backlog, and open work orders.",
                },
              ].map((f) => (
                <div key={f.title} className="bg-surface rounded-lg border border-border p-4">
                  <div className="flex items-baseline justify-between mb-2">
                    <h3 className="font-semibold text-sm">{f.title}</h3>
                    <span className="text-xs font-mono text-text-muted">{f.range}</span>
                  </div>
                  <p className="text-sm text-text-secondary leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm text-text-muted">
              Combined score (0–100) determines risk band: Critical (75+), High (50–74), Medium (25–49), Low (0–24).
              Methodology aligned with FMEA and ISO 55001 asset management principles.
            </p>
          </div>
        </section>
      )}

      {/* Input Section */}
      <section id="input-section" className="flex-1 bg-background">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
          {/* Input mode tabs */}
          <div className="flex items-center gap-6 mb-6">
            <h2 className="text-xl font-semibold">Your assets</h2>
            <div className="flex bg-surface-alt rounded-lg border border-border p-0.5">
              <button
                onClick={() => setInputMode("manual")}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                  inputMode === "manual"
                    ? "bg-surface text-foreground shadow-sm"
                    : "text-text-muted hover:text-text-secondary"
                }`}
              >
                Manual entry
              </button>
              <button
                onClick={() => setInputMode("paste")}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                  inputMode === "paste"
                    ? "bg-surface text-foreground shadow-sm"
                    : "text-text-muted hover:text-text-secondary"
                }`}
              >
                Paste from spreadsheet
              </button>
            </div>
          </div>

          {inputMode === "paste" ? (
            <div className="animate-fade-in">
              <div className="bg-surface rounded-lg border border-border p-5">
                <p className="text-sm text-text-secondary mb-3">
                  Paste tab-separated or comma-separated data. Expected columns:
                </p>
                <div className="bg-surface-alt rounded-md border border-border-light px-3 py-2 mb-4 font-mono text-xs text-text-muted overflow-x-auto">
                  Name, Criticality, Age (yrs), Failures (12mo), Days Since Maint., Safety (y/n), Open WO (y/n), Hourly Cost ($)
                </div>
                <textarea
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder={`Boiler Feed Pump #2\tcritical\t14\t4\t67\ty\tn\t2500\nConveyor Belt A-Line\thigh\t8\t2\t21\tn\ty\t800`}
                  rows={6}
                  className="w-full bg-surface-alt border border-border rounded-lg px-4 py-3 text-sm font-mono placeholder:text-text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 resize-y"
                />
                <div className="mt-3 flex gap-3">
                  <button
                    onClick={handlePaste}
                    disabled={!pasteText.trim()}
                    className="px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:opacity-90 transition-opacity disabled:opacity-40"
                  >
                    Import assets
                  </button>
                  <button
                    onClick={() => setInputMode("manual")}
                    className="px-4 py-2 text-sm text-text-muted hover:text-text-secondary transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="animate-fade-in">
              {/* Manual entry form */}
              <div className="bg-surface rounded-lg border border-border p-5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-text-muted mb-1.5">
                      Asset name
                    </label>
                    <input
                      type="text"
                      value={editingAsset.name}
                      onChange={(e) => setEditingAsset({ ...editingAsset, name: e.target.value })}
                      onKeyDown={(e) => e.key === "Enter" && addAsset()}
                      placeholder="e.g., Boiler Feed Pump #2"
                      className="w-full bg-surface-alt border border-border rounded-lg px-3 py-2 text-sm placeholder:text-text-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-text-muted mb-1.5">
                      Criticality
                    </label>
                    <select
                      value={editingAsset.criticality}
                      onChange={(e) =>
                        setEditingAsset({
                          ...editingAsset,
                          criticality: e.target.value as CriticalityLevel,
                        })
                      }
                      className="w-full bg-surface-alt border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50"
                    >
                      <option value="critical">Critical</option>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-text-muted mb-1.5">
                      Age (years)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={editingAsset.ageYears}
                      onChange={(e) =>
                        setEditingAsset({ ...editingAsset, ageYears: parseFloat(e.target.value) || 0 })
                      }
                      className="w-full bg-surface-alt border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-text-muted mb-1.5">
                      Failures (last 12 mo.)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editingAsset.failuresLast12Months}
                      onChange={(e) =>
                        setEditingAsset({
                          ...editingAsset,
                          failuresLast12Months: parseInt(e.target.value) || 0,
                        })
                      }
                      className="w-full bg-surface-alt border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-text-muted mb-1.5">
                      Days since last maint.
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editingAsset.daysSinceLastMaintenance}
                      onChange={(e) =>
                        setEditingAsset({
                          ...editingAsset,
                          daysSinceLastMaintenance: parseInt(e.target.value) || 0,
                        })
                      }
                      className="w-full bg-surface-alt border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-text-muted mb-1.5">
                      Hourly downtime cost ($)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editingAsset.estimatedHourlyDowntimeCost}
                      onChange={(e) =>
                        setEditingAsset({
                          ...editingAsset,
                          estimatedHourlyDowntimeCost: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="w-full bg-surface-alt border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50"
                    />
                  </div>
                  <div className="flex items-end gap-6">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingAsset.hasSafetyRequirement}
                        onChange={(e) =>
                          setEditingAsset({ ...editingAsset, hasSafetyRequirement: e.target.checked })
                        }
                        className="w-4 h-4 rounded border-border text-primary focus:ring-primary/20 accent-primary"
                      />
                      <span className="text-xs text-text-secondary">Safety critical</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingAsset.hasOpenWorkOrder}
                        onChange={(e) =>
                          setEditingAsset({ ...editingAsset, hasOpenWorkOrder: e.target.checked })
                        }
                        className="w-4 h-4 rounded border-border text-primary focus:ring-primary/20 accent-primary"
                      />
                      <span className="text-xs text-text-secondary">Has open WO</span>
                    </label>
                  </div>
                </div>
                <div className="mt-4 flex gap-3">
                  <button
                    onClick={addAsset}
                    disabled={!editingAsset.name.trim()}
                    className="px-4 py-2 bg-primary text-white text-sm font-medium rounded-lg hover:opacity-90 transition-opacity disabled:opacity-40"
                  >
                    Add asset
                  </button>
                  {assets.length === 0 && (
                    <button
                      onClick={loadSample}
                      className="px-4 py-2 text-sm text-text-muted hover:text-primary transition-colors"
                    >
                      or load sample data
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Asset list */}
          {assets.length > 0 && (
            <div className="mt-6 animate-fade-in">
              <div className="bg-surface rounded-lg border border-border overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-surface-alt border-b border-border text-left">
                        <th className="px-4 py-2.5 font-medium text-text-muted text-xs uppercase tracking-wider">
                          Asset
                        </th>
                        <th className="px-4 py-2.5 font-medium text-text-muted text-xs uppercase tracking-wider">
                          Criticality
                        </th>
                        <th className="px-4 py-2.5 font-medium text-text-muted text-xs uppercase tracking-wider">
                          Age
                        </th>
                        <th className="px-4 py-2.5 font-medium text-text-muted text-xs uppercase tracking-wider">
                          Failures
                        </th>
                        <th className="px-4 py-2.5 font-medium text-text-muted text-xs uppercase tracking-wider">
                          Last Maint.
                        </th>
                        <th className="px-4 py-2.5 font-medium text-text-muted text-xs uppercase tracking-wider">
                          Cost/hr
                        </th>
                        <th className="px-4 py-2.5 font-medium text-text-muted text-xs uppercase tracking-wider w-10"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {assets.map((asset) => (
                        <tr
                          key={asset.id}
                          className="border-b border-border-light last:border-b-0 hover:bg-surface-alt/50 transition-colors"
                        >
                          <td className="px-4 py-2.5 font-medium">
                            {asset.name}
                            <span className="ml-2 inline-flex gap-1">
                              {asset.hasSafetyRequirement && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-critical-bg text-critical font-medium">
                                  Safety
                                </span>
                              )}
                              {asset.hasOpenWorkOrder && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-medium-bg text-medium font-medium">
                                  WO Open
                                </span>
                              )}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 capitalize">{asset.criticality}</td>
                          <td className="px-4 py-2.5 font-mono text-text-secondary">
                            {asset.ageYears}y
                          </td>
                          <td className="px-4 py-2.5 font-mono text-text-secondary">
                            {asset.failuresLast12Months}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-text-secondary">
                            {asset.daysSinceLastMaintenance}d ago
                          </td>
                          <td className="px-4 py-2.5 font-mono text-text-secondary">
                            ${asset.estimatedHourlyDowntimeCost.toLocaleString()}
                          </td>
                          <td className="px-4 py-2.5">
                            <button
                              onClick={() => removeAsset(asset.id)}
                              className="text-text-muted hover:text-critical transition-colors"
                              aria-label="Remove"
                            >
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M18 6L6 18M6 6l12 12" />
                              </svg>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="mt-4 flex gap-3">
                <button
                  onClick={calculate}
                  className="px-6 py-2.5 bg-primary text-white font-semibold rounded-lg hover:opacity-90 transition-opacity shadow-sm"
                >
                  Calculate priority scores
                </button>
                <button
                  onClick={reset}
                  className="px-4 py-2.5 text-sm text-text-muted hover:text-text-secondary transition-colors"
                >
                  Clear all
                </button>
              </div>
            </div>
          )}

          {/* Results */}
          {results && (
            <div id="results" className="mt-10 animate-fade-in">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">Priority ranking</h2>
                <div className="flex gap-3 text-xs text-text-muted">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-critical" /> Critical
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-high" /> High
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-medium" /> Medium
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-low" /> Low
                  </span>
                </div>
              </div>

              {/* Summary cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                {(["critical", "high", "medium", "low"] as const).map((band) => {
                  const count = results.filter((r) => r.riskBand === band).length;
                  const colors = RISK_COLORS[band];
                  return (
                    <div
                      key={band}
                      className={`${colors.bg} border ${colors.border} rounded-lg p-3`}
                    >
                      <div className={`text-2xl font-bold font-mono ${colors.text}`}>{count}</div>
                      <div className="text-xs text-text-muted mt-0.5 capitalize">{band} risk</div>
                    </div>
                  );
                })}
              </div>

              {/* Ranked list */}
              <div className="space-y-3">
                {results.map((asset, idx) => {
                  const colors = RISK_COLORS[asset.riskBand];
                  return (
                    <div
                      key={asset.id}
                      className="animate-fade-in-delay bg-surface rounded-lg border border-border overflow-hidden hover:shadow-md transition-shadow"
                      style={{ animationDelay: `${idx * 0.05}s` }}
                    >
                      <div className="flex items-stretch">
                        {/* Rank + score */}
                        <div
                          className={`w-20 sm:w-24 flex-shrink-0 flex flex-col items-center justify-center py-4 ${colors.bg} border-r ${colors.border}`}
                        >
                          <span className="text-xs text-text-muted">#{idx + 1}</span>
                          <span className={`text-2xl font-bold font-mono ${colors.text}`}>
                            {asset.score}
                          </span>
                          <span
                            className={`text-[10px] font-semibold uppercase tracking-wider ${colors.text}`}
                          >
                            {RISK_LABELS[asset.riskBand]}
                          </span>
                        </div>

                        {/* Details */}
                        <div className="flex-1 p-4 min-w-0">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="font-semibold">{asset.name}</h3>
                              <p className="text-sm text-text-secondary mt-1">
                                {asset.recommendation}
                              </p>
                            </div>
                            <span
                              className={`text-[10px] font-medium px-2 py-1 rounded-full ${colors.bg} ${colors.text} whitespace-nowrap`}
                            >
                              {asset.dominantFactor}
                            </span>
                          </div>

                          {/* Factor bars */}
                          <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2">
                            {[
                              { label: "Consequence", value: asset.factors.consequence, max: 25 },
                              { label: "Likelihood", value: asset.factors.likelihood, max: 25 },
                              { label: "Detection", value: asset.factors.detectability, max: 25 },
                              { label: "Operational", value: asset.factors.operational, max: 25 },
                            ].map((f) => (
                              <div key={f.label}>
                                <div className="flex items-baseline justify-between mb-1">
                                  <span className="text-[10px] text-text-muted">{f.label}</span>
                                  <span className="text-[10px] font-mono text-text-secondary">
                                    {f.value}/{f.max}
                                  </span>
                                </div>
                                <div className="h-1.5 bg-surface-alt rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full animate-grow ${colors.bar}`}
                                    style={{ width: `${(f.value / f.max) * 100}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* CTA */}
              <div className="mt-10 bg-primary-bg border border-primary/10 rounded-xl p-6 sm:p-8 text-center">
                <h3 className="text-lg font-semibold">Want this automated daily?</h3>
                <p className="mt-2 text-sm text-text-secondary max-w-lg mx-auto">
                  This tool runs on a simplified version of the risk engine built into the EdgePredict
                  Platform. The full system connects to your live asset data, automates scoring in
                  real-time, and triggers escalation workflows automatically.
                </p>
                <a
                  href="https://edgepredict.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-block px-6 py-2.5 bg-primary text-white font-medium rounded-lg hover:opacity-90 transition-opacity"
                >
                  Learn more about EdgePredict
                </a>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-surface">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-text-muted">
            Built with{" "}
            <a
              href="https://edgepredict.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:text-primary-light transition-colors font-medium"
            >
              EdgePredict Platform
            </a>
          </p>
          <p className="text-xs text-text-muted">
            Free tool for maintenance professionals. No data is stored or transmitted.
          </p>
        </div>
      </footer>
    </div>
  );
}
