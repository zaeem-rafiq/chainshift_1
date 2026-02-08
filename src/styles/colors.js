export const COLORS = {
  bg: "#0a0e17",
  panel: "#111827",
  panelBorder: "#1e293b",
  text: "#e2e8f0",
  textDim: "#64748b",
  green: "#22c55e",
  greenGlow: "rgba(34,197,94,0.3)",
  red: "#ef4444",
  redGlow: "rgba(239,68,68,0.3)",
  cyan: "#06b6d4",
  cyanGlow: "rgba(6,182,212,0.25)",
  amber: "#f59e0b",
  purple: "#a855f7",
  nodeColors: {
    manufacturer: "#3b82f6",
    supplier: "#22c55e",
    logistics: "#f59e0b",
    compliance: "#a855f7",
    backup: "#06b6d4",
  },
};

export const PHASE_COLORS = {
  idle: COLORS.textDim,
  steady: COLORS.green,
  disrupted: COLORS.red,
  recovering: COLORS.amber,
  recovered: COLORS.cyan,
};

export const PHASE_LABELS = {
  idle: "STANDBY",
  steady: "ALL SYSTEMS NOMINAL",
  disrupted: "\u26a0 DISRUPTION DETECTED",
  recovering: "RECOVERY IN PROGRESS",
  recovered: "\u2713 NETWORK RECOVERED",
};

export const NODE_ICONS = {
  manufacturer: "\ud83c\udfed",
  supplier: "\ud83d\udce6",
  logistics: "\ud83d\udea2",
  compliance: "\ud83d\udee1\ufe0f",
  backup: "\ud83d\udd04",
};
