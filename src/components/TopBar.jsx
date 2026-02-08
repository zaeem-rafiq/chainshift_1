import { COLORS, PHASE_COLORS, PHASE_LABELS } from "../styles/colors";

export default function TopBar({ phase }) {
  const color = PHASE_COLORS[phase];
  const isActive = phase !== "idle";

  return (
    <div
      className="flex items-center justify-between shrink-0 px-5 py-3"
      style={{
        borderBottom: `1px solid ${COLORS.panelBorder}`,
        background: "linear-gradient(180deg, rgba(17,24,39,0.8) 0%, transparent 100%)",
      }}
    >
      <div className="flex items-center gap-3">
        <div
          className="text-xl font-bold tracking-tight"
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        >
          <span
            style={{
              color: COLORS.cyan,
              textShadow: "0 0 20px rgba(6,182,212,0.3)",
            }}
          >
            Chain
          </span>
          <span style={{ color: COLORS.text }}>Shift</span>
        </div>
        <div
          className="text-[10px] px-2.5 py-0.5 rounded"
          style={{
            color: COLORS.textDim,
            border: `1px solid ${COLORS.panelBorder}`,
            background: "rgba(255,255,255,0.02)",
            letterSpacing: "0.05em",
          }}
        >
          AI SUPPLY CHAIN COPILOT
        </div>
      </div>

      <div className="flex items-center gap-5">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div
              className="w-2 h-2 rounded-full"
              style={{
                background: color,
                boxShadow: `0 0 8px ${color}`,
              }}
            />
            {isActive && (
              <div
                className="absolute inset-0 w-2 h-2 rounded-full animate-status-pulse"
                style={{ background: color }}
              />
            )}
          </div>
          <span
            className="text-[11px] font-semibold tracking-wide"
            style={{ color }}
          >
            {PHASE_LABELS[phase]}
          </span>
        </div>
        <div
          className="text-[9px] px-2 py-0.5 rounded"
          style={{
            color: COLORS.textDim,
            border: `1px solid ${COLORS.panelBorder}`,
            letterSpacing: "0.08em",
          }}
        >
          NANDA v0.1
        </div>
      </div>
    </div>
  );
}
