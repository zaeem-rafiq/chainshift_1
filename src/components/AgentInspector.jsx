import { COLORS, NODE_ICONS } from "../styles/colors";

export default function AgentInspector({ agent, onClose }) {
  if (!agent) return null;

  const statusColor = agent.offline
    ? COLORS.red
    : agent.recovering
      ? COLORS.cyan
      : COLORS.green;
  const statusLabel = agent.offline
    ? "OFFLINE"
    : agent.recovering
      ? "RECOVERING"
      : "ONLINE";

  const rows = [
    { label: "ID", value: agent.id, color: COLORS.cyan },
    { label: "Role", value: agent.role },
    { label: "Jurisdiction", value: agent.jurisdiction },
    { label: "Endpoint", value: agent.endpoint, color: COLORS.green, small: true },
    { label: "Capabilities", value: agent.capabilities?.join(", ") },
  ];

  return (
    <div
      className="shrink-0 px-4 py-3 animate-fade-in-scale"
      style={{
        borderTop: `1px solid ${COLORS.panelBorder}`,
        background: "rgba(255,255,255,0.02)",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <span className="text-sm">{NODE_ICONS[agent.type] || "\u2699\ufe0f"}</span>
          <span className="text-[12px] font-bold" style={{ color: COLORS.text }}>
            {agent.name}
          </span>
          <span
            className="text-[8px] font-bold px-1.5 py-0.5 rounded-sm tracking-wider"
            style={{
              color: statusColor,
              background: `${statusColor}15`,
              border: `1px solid ${statusColor}30`,
            }}
          >
            {statusLabel}
          </span>
        </div>
        <button
          onClick={onClose}
          className="text-xs cursor-pointer bg-transparent border-none px-1.5 py-0.5 rounded transition-colors duration-150"
          style={{ color: COLORS.textDim }}
          onMouseEnter={(e) => (e.currentTarget.style.color = COLORS.text)}
          onMouseLeave={(e) => (e.currentTarget.style.color = COLORS.textDim)}
        >
          x
        </button>
      </div>

      {/* AgentFacts */}
      <div className="text-[10px] leading-7">
        {rows.map(({ label, value, color, small }) => (
          <div key={label} className="flex">
            <span className="min-w-[85px] shrink-0" style={{ color: COLORS.textDim }}>
              {label}
            </span>
            <span
              className="truncate"
              style={{
                color: color || COLORS.text,
                fontSize: small ? "9px" : undefined,
              }}
            >
              {value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
