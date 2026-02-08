import { useEffect, useRef } from "react";
import { COLORS } from "../styles/colors";
import AgentInspector from "./AgentInspector";
import NetworkReport from "./NetworkReport";

function TypingIndicator() {
  return (
    <div
      className="flex items-center gap-2 p-2.5 px-3 mb-1.5 rounded-md animate-fade-in"
      style={{
        background: "rgba(6,182,212,0.04)",
        border: `1px solid rgba(6,182,212,0.1)`,
      }}
    >
      <span className="text-xs">{"\ud83e\udd16"}</span>
      <span className="text-[10px]" style={{ color: COLORS.cyan }}>
        Agent reasoning
      </span>
      <div className="flex gap-1 ml-1">
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
      </div>
    </div>
  );
}

function StepBadge({ step, total }) {
  return (
    <span
      className="text-[8px] font-bold px-1.5 py-0.5 rounded-sm shrink-0"
      style={{
        color: COLORS.cyan,
        background: "rgba(6,182,212,0.1)",
        border: "1px solid rgba(6,182,212,0.2)",
      }}
    >
      {step}/{total}
    </span>
  );
}

function LogEntry({ log, stepInfo }) {
  const bgMap = {
    alert: "rgba(239,68,68,0.08)",
    analysis: "rgba(239,68,68,0.05)",
    recovery: "rgba(6,182,212,0.06)",
    success: "rgba(34,197,94,0.08)",
    system: "rgba(34,197,94,0.04)",
    info: "rgba(255,255,255,0.02)",
  };
  const borderMap = {
    alert: "rgba(239,68,68,0.2)",
    analysis: "rgba(239,68,68,0.12)",
    recovery: "rgba(6,182,212,0.15)",
    success: "rgba(34,197,94,0.2)",
    system: "rgba(34,197,94,0.12)",
    info: COLORS.panelBorder,
  };
  const colorMap = {
    alert: COLORS.red,
    analysis: COLORS.red,
    recovery: COLORS.cyan,
    success: COLORS.green,
    system: COLORS.green,
    info: COLORS.text,
  };

  return (
    <div
      className="p-2.5 px-3 mb-1.5 rounded-md animate-fade-in-scale"
      style={{
        background: bgMap[log.type] || bgMap.info,
        border: `1px solid ${borderMap[log.type] || borderMap.info}`,
      }}
    >
      <div className="flex items-center gap-1.5 mb-1">
        <span className="text-xs">{log.icon}</span>
        <span
          className="text-[10px] font-semibold"
          style={{ color: colorMap[log.type] || COLORS.text }}
        >
          {log.agent}
        </span>
        {stepInfo && <StepBadge step={stepInfo.step} total={stepInfo.total} />}
        <span className="text-[8px] ml-auto" style={{ color: COLORS.textDim }}>
          {new Date(log.ts).toLocaleTimeString()}
        </span>
      </div>
      <div
        className="text-[11px] leading-relaxed opacity-90"
        style={{ color: COLORS.text }}
      >
        {log.text}
      </div>
    </div>
  );
}

function ApiLogEntry({ log }) {
  return (
    <div
      className="p-2.5 px-3 mb-1.5 rounded-md animate-fade-in-scale"
      style={{
        background:
          "linear-gradient(135deg, rgba(168,85,247,0.06) 0%, rgba(168,85,247,0.02) 100%)",
        border: "1px solid rgba(168,85,247,0.15)",
      }}
    >
      <div className="flex items-center gap-1.5 mb-1">
        <span
          className="text-[9px] font-bold tracking-wide"
          style={{ color: COLORS.purple }}
        >
          {"\u26a1"} CLAUDE API
        </span>
        <span className="text-[9px] font-semibold" style={{ color: COLORS.text }}>
          {log.agent}
        </span>
      </div>
      <div
        className="text-[10px] leading-relaxed"
        style={{ color: COLORS.textDim }}
      >
        {log.text}
      </div>
    </div>
  );
}

export default function CopilotPanel({
  logs,
  apiLogs,
  recoveryReport,
  selectedAgent,
  onCloseAgent,
  isRecovering,
}) {
  const logEndRef = useRef(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs, apiLogs]);

  // Count recovery steps for badges
  const recoveryAgents = ["Discovery Agent", "Negotiation Agent", "Logistics Agent", "ShieldCompliance"];
  let recoveryStep = 0;

  return (
    <div
      className="flex flex-col min-w-[320px] max-w-[480px]"
      style={{ flex: "1 1 40%" }}
    >
      {/* Header */}
      <div
        className="flex items-center gap-2 shrink-0 px-4 py-2.5"
        style={{
          borderBottom: `1px solid ${COLORS.panelBorder}`,
          background: "rgba(255,255,255,0.01)",
        }}
      >
        <span className="text-sm">{"\ud83e\udd16"}</span>
        <span className="text-xs font-semibold" style={{ color: COLORS.text }}>
          Copilot Activity
        </span>
        <div className="flex-1" />
        {(logs.length > 0 || apiLogs.length > 0) && (
          <span
            className="text-[9px] px-1.5 py-0.5 rounded"
            style={{
              color: COLORS.textDim,
              background: "rgba(255,255,255,0.03)",
              border: `1px solid ${COLORS.panelBorder}`,
            }}
          >
            {logs.length + apiLogs.length} events
          </span>
        )}
      </div>

      {/* Log list */}
      <div className="flex-1 overflow-auto p-2">
        {logs.length === 0 && apiLogs.length === 0 && (
          <div className="py-16 px-6 text-center">
            <div className="text-2xl mb-3 opacity-30">{"\ud83e\udd16"}</div>
            <div className="text-xs mb-1" style={{ color: COLORS.textDim }}>
              Agent activity will appear here
            </div>
            <div className="text-[10px]" style={{ color: COLORS.textDim, opacity: 0.5 }}>
              Initialize the network to begin
            </div>
          </div>
        )}

        {logs.map((log, i) => {
          let stepInfo = null;
          if (recoveryAgents.includes(log.agent) && log.type === "recovery") {
            recoveryStep++;
            stepInfo = { step: recoveryStep, total: 4 };
          }
          return <LogEntry key={i} log={log} stepInfo={stepInfo} />;
        })}

        {apiLogs
          .filter((l) => l.role === "assistant")
          .map((log, i) => (
            <ApiLogEntry key={`api-${i}`} log={log} />
          ))}

        {isRecovering && <TypingIndicator />}
        {recoveryReport && <NetworkReport report={recoveryReport} />}
        <div ref={logEndRef} />
      </div>

      {/* Agent inspector */}
      <AgentInspector agent={selectedAgent} onClose={onCloseAgent} />
    </div>
  );
}
