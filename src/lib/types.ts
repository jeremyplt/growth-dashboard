export type MetricSource = "youtube" | "app_store" | "google_play" | "skool" | "shopify" | "twitter";

export interface MetricEntry {
  id: string;
  date: string; // YYYY-MM-DD
  source: MetricSource;
  metric: string; // e.g. "subscribers", "downloads", "members", "followers"
  value: number;
}

export interface Milestone {
  id: string;
  source: MetricSource;
  metric: string;
  target: number;
  reached: boolean;
  reachedDate?: string;
  label: string; // e.g. "10K YouTube Subscribers"
}

export const SOURCE_LABELS: Record<MetricSource, string> = {
  youtube: "YouTube",
  app_store: "App Store",
  google_play: "Google Play",
  skool: "Skool",
  shopify: "Shopify",
  twitter: "Twitter/X",
};

export const SOURCE_ICONS: Record<MetricSource, string> = {
  youtube: "🎬",
  app_store: "🍎",
  google_play: "🤖",
  skool: "🎓",
  shopify: "🛍️",
  twitter: "𝕏",
};
