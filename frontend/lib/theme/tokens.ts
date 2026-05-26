export const colors = {
  background: "#0b0e13",
  panel: "#11161d",
  panelHover: "#161c25",
  border: "#1f2630",
  borderHover: "#2a3441",

  textPrimary: "#e6e9ef",
  textSecondary: "#a1a8b3",
  textMuted: "#7a8390",

  accent: "#22d3ee",
  accentHover: "#06b6d4",

  gain: "#22c55e",
  gainMuted: "#16a34a",
  loss: "#ef4444",
  lossMuted: "#dc2626",

  chartGrid: "#1f2630",
  chartCrosshair: "#3b4654",
} as const;

export const chartColors = {
  strategy: colors.accent,
  benchmark: colors.textMuted,
  candleUp: colors.gain,
  candleDown: colors.loss,
  volume: "#3b4654",
  drawdown: colors.loss,
};
