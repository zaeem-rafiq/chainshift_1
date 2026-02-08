import { COLORS } from "../styles/colors";

export default function NetworkReport({ report }) {
  if (!report) return null;

  return (
    <div
      className="p-3.5 mt-3 rounded-lg animate-fade-in-scale animate-border-glow"
      style={{
        background:
          "linear-gradient(135deg, rgba(6,182,212,0.06) 0%, rgba(6,182,212,0.02) 100%)",
        border: "1px solid rgba(6,182,212,0.2)",
      }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-3 pb-2" style={{ borderBottom: "1px solid rgba(6,182,212,0.1)" }}>
        <span className="text-sm">{"\ud83d\udccb"}</span>
        <span
          className="text-[11px] font-bold tracking-wide"
          style={{ color: COLORS.cyan }}
        >
          NETWORK COORDINATION REPORT
        </span>
      </div>

      {/* Rows */}
      <div className="space-y-1.5">
        {Object.entries(report).map(([key, val]) => {
          const isRecoveryTime = key === "time_to_recover";
          return (
            <div key={key} className="flex text-[10px] gap-2">
              <span
                className="uppercase min-w-[110px] shrink-0"
                style={{ color: COLORS.textDim }}
              >
                {key.replace(/_/g, " ")}
              </span>
              <span
                className={isRecoveryTime ? "font-bold" : ""}
                style={{
                  color: isRecoveryTime ? COLORS.cyan : COLORS.text,
                }}
              >
                {val}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
