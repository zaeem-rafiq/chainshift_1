import { useState, useCallback } from "react";
import { COLORS } from "../styles/colors";
import {
  AGENT_REGISTRY,
  EDGES_INITIAL,
  DISRUPTIONS,
} from "../agents/registry";
import {
  RECOVERY_SUPPLIER,
  RECOVERY_LOGISTICS,
  RECOVERY_COMPLIANCE,
} from "../agents/recovery";
import TopBar from "./TopBar";
import SupplyGraph from "./SupplyGraph";
import CopilotPanel from "./CopilotPanel";

const LEGEND = [
  ["\ud83c\udfed", "OEM"],
  ["\ud83d\udce6", "Supplier"],
  ["\ud83d\udea2", "Logistics"],
  ["\ud83d\udee1\ufe0f", "Compliance"],
  ["\ud83d\udd04", "Backup"],
];

const RECOVERY_MAP = {
  supplier: RECOVERY_SUPPLIER,
  logistics: RECOVERY_LOGISTICS,
  compliance: RECOVERY_COMPLIANCE,
};

export default function App() {
  const [phase, setPhase] = useState("idle");
  const [logs, setLogs] = useState([]);
  const [apiLogs, setApiLogs] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [recoveryReport, setRecoveryReport] = useState(null);
  const [graphData, setGraphData] = useState({ nodes: [], edges: [] });
  const [activeDisruption, setActiveDisruption] = useState(null);
  const [showDisruptionMenu, setShowDisruptionMenu] = useState(false);

  const addLog = useCallback((log) => {
    setLogs((prev) => [...prev, { ...log, ts: Date.now() }]);
  }, []);

  const addApiLog = useCallback((log) => {
    setApiLogs((prev) => [...prev, { ...log, ts: Date.now() }]);
  }, []);

  // ── Phase: Steady State ──
  const startSteadyState = useCallback(() => {
    setPhase("steady");
    setLogs([]);
    setApiLogs([]);
    setSelectedAgent(null);
    setRecoveryReport(null);
    setActiveDisruption(null);
    setShowDisruptionMenu(false);

    const nodes = AGENT_REGISTRY.filter((a) => !a.hidden).map((a) => ({ ...a }));
    const edges = EDGES_INITIAL.map((e) => ({ ...e }));
    setGraphData({ nodes, edges });

    addLog({
      agent: "ChainShift",
      icon: "\u2705",
      type: "system",
      text: "Supply network initialized. All 6 agents online and reporting nominal status.",
    });
    setTimeout(() => {
      addLog({
        agent: "PrimeFreight",
        icon: "\ud83d\udea2",
        type: "info",
        text: "3 active shipments in transit. All routes within expected ETA windows.",
      });
    }, 800);
    setTimeout(() => {
      addLog({
        agent: "ShieldCompliance",
        icon: "\ud83d\udee1\ufe0f",
        type: "info",
        text: "All suppliers passed latest sanctions screening. Next audit cycle: 48hrs.",
      });
    }, 1500);
  }, [addLog]);

  // ── Phase: Disruption (generic) ──
  const triggerDisruption = useCallback(
    (scenarioId) => {
      const scenario = DISRUPTIONS[scenarioId];
      setPhase("disrupted");
      setActiveDisruption(scenarioId);
      setShowDisruptionMenu(false);

      const nodes = AGENT_REGISTRY.filter((a) => !a.hidden).map((a) => ({
        ...a,
        offline: a.id === scenario.offlineId,
      }));
      const edges = EDGES_INITIAL.map((e) => ({
        ...e,
        severed:
          e.source === scenario.offlineId ||
          e.target === scenario.offlineId,
      }));
      setGraphData({ nodes, edges });

      scenario.disruptionLogs.forEach((log, i) => {
        setTimeout(() => addLog(log), i * 600);
      });
    },
    [addLog]
  );

  // ── Phase: Recovery (generic) ──
  const startRecovery = useCallback(async () => {
    if (!activeDisruption) return;
    setPhase("recovering");
    const recoveryStart = Date.now();
    const scenario = DISRUPTIONS[activeDisruption];
    const recovery = RECOVERY_MAP[activeDisruption];

    const backupAgent = AGENT_REGISTRY.find((a) => a.id === scenario.backupId);
    const backupName = backupAgent?.name || "backup agent";

    addLog({
      agent: "ChainShift Copilot",
      icon: "\ud83e\udd16",
      type: "recovery",
      text: "Initiating autonomous recovery protocol. Querying agent registry for alternatives...",
    });

    // 1) Discovery Agent
    addApiLog({ role: "system", text: "Calling Discovery Agent..." });
    const discovery = await recovery.discovery();
    addApiLog({ role: "assistant", agent: "Discovery Agent", text: discovery.text });
    addLog({ agent: "Discovery Agent", icon: "\ud83d\udd0d", type: "recovery", text: discovery.text });

    await sleep(1500);

    // 2) Negotiation Agent
    addLog({
      agent: "ChainShift Copilot",
      icon: "\ud83e\udd16",
      type: "recovery",
      text: `Initiating negotiation protocol with ${backupName}...`,
    });
    addApiLog({ role: "system", text: "Calling Negotiation Agent..." });
    const negotiation = await recovery.negotiation();
    addApiLog({ role: "assistant", agent: "Negotiation Agent", text: negotiation.text });
    addLog({ agent: "Negotiation Agent", icon: "\ud83d\udcb0", type: "recovery", text: negotiation.text });

    await sleep(1500);

    // 3) Logistics Agent
    addApiLog({ role: "system", text: "Calling Logistics Agent..." });
    const logistics = await recovery.logistics();
    addApiLog({ role: "assistant", agent: "Logistics Agent", text: logistics.text });
    addLog({ agent: "Logistics Agent", icon: "\ud83d\udea2", type: "recovery", text: logistics.text });

    await sleep(1500);

    // 4) Compliance
    addLog(recovery.compliance);

    await sleep(1000);

    // 5) Update graph with recovery edges + backup agent
    const nodes = AGENT_REGISTRY.map((a) => ({
      ...a,
      hidden: a.hidden && a.id !== scenario.backupId,
      offline: a.id === scenario.offlineId,
      recovering: a.id === scenario.backupId,
    }));
    const edges = [
      ...EDGES_INITIAL.map((e) => ({
        ...e,
        severed:
          e.source === scenario.offlineId ||
          e.target === scenario.offlineId,
      })),
      ...scenario.recoveryEdges,
    ];
    setGraphData({ nodes, edges });

    addLog({
      agent: "ChainShift Copilot",
      icon: "\u2705",
      type: "success",
      text: `RECOVERY COMPLETE. ${backupName} onboarded. Supply chain continuity preserved. Full coordination report ready.`,
    });

    const elapsed = ((Date.now() - recoveryStart) / 1000).toFixed(0);
    setRecoveryReport({
      ...recovery.report,
      time_to_recover: `${elapsed}s autonomous`,
    });

    setPhase("recovered");
  }, [activeDisruption, addLog, addApiLog]);

  // ── Toolbar buttons ──
  const renderButtons = () => {
    if (phase === "idle") {
      return (
        <ActionBtn
          label={"\u25b6 Initialize Network"}
          color={COLORS.green}
          onClick={startSteadyState}
        />
      );
    }

    if (phase === "steady") {
      return (
        <div className="relative">
          <ActionBtn
            label={"\u26a1 Trigger Disruption"}
            color={COLORS.red}
            onClick={() => setShowDisruptionMenu((v) => !v)}
            chevron
          />
          {showDisruptionMenu && (
            <div
              className="absolute top-full left-0 mt-1.5 z-50 rounded-lg overflow-hidden min-w-[260px] animate-slide-down"
              style={{
                background: COLORS.panel,
                border: `1px solid ${COLORS.panelBorder}`,
                boxShadow: "0 12px 40px rgba(0,0,0,0.6), 0 0 1px rgba(255,255,255,0.05)",
              }}
            >
              <div
                className="text-[9px] font-bold tracking-widest px-3 py-1.5"
                style={{
                  color: COLORS.textDim,
                  borderBottom: `1px solid ${COLORS.panelBorder}`,
                  background: "rgba(255,255,255,0.02)",
                }}
              >
                SELECT SCENARIO
              </div>
              {Object.values(DISRUPTIONS).map((d, i) => (
                <button
                  key={d.id}
                  onClick={() => triggerDisruption(d.id)}
                  className="w-full text-left px-3 py-2.5 cursor-pointer transition-all duration-150 flex items-center justify-between border-none"
                  style={{
                    color: COLORS.text,
                    background: "transparent",
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: "11px",
                    borderBottom:
                      i < Object.values(DISRUPTIONS).length - 1
                        ? `1px solid ${COLORS.panelBorder}`
                        : "none",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(239,68,68,0.08)";
                    e.currentTarget.style.paddingLeft = "14px";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.paddingLeft = "12px";
                  }}
                >
                  <span className="font-semibold">{d.label}</span>
                  <span className="text-[9px] opacity-60" style={{ color: COLORS.textDim }}>
                    {d.description}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (phase === "disrupted") {
      return (
        <ActionBtn
          label={"\ud83e\udd16 Activate AI Recovery"}
          color={COLORS.cyan}
          onClick={startRecovery}
          glow
        />
      );
    }

    if (phase === "recovering") {
      return (
        <ActionBtn label="Recovery in progress..." color={COLORS.amber} disabled pulse />
      );
    }

    if (phase === "recovered") {
      return (
        <ActionBtn
          label={"\u21bb Reset Demo"}
          color={COLORS.textDim}
          onClick={startSteadyState}
        />
      );
    }

    return null;
  };

  return (
    <div
      className="flex flex-col h-screen"
      style={{
        background: COLORS.bg,
        color: COLORS.text,
        fontFamily: "'JetBrains Mono', 'SF Mono', 'Fira Code', monospace",
      }}
    >
      <TopBar phase={phase} />

      <div className="flex flex-1 overflow-hidden max-md:flex-col">
        {/* Left: Graph */}
        <div
          className="flex flex-col max-md:h-[50vh]"
          style={{
            flex: "1 1 60%",
            borderRight: `1px solid ${COLORS.panelBorder}`,
          }}
        >
          {/* Toolbar */}
          <div
            className="flex items-center gap-2 shrink-0 px-4 py-2.5 max-md:flex-wrap relative z-50"
            style={{ borderBottom: `1px solid ${COLORS.panelBorder}`, overflow: "visible" }}
          >
            {renderButtons()}
            <div className="flex-1" />
            <div className="flex gap-3 items-center text-[9px]" style={{ color: COLORS.textDim }}>
              {LEGEND.map(([icon, label]) => (
                <span key={label} className="flex items-center gap-1">
                  {icon} {label}
                </span>
              ))}
            </div>
          </div>

          <SupplyGraph
            nodes={graphData.nodes}
            edges={graphData.edges}
            phase={phase}
            onSelectAgent={setSelectedAgent}
          />
        </div>

        {/* Right: Copilot */}
        <CopilotPanel
          logs={logs}
          apiLogs={apiLogs}
          recoveryReport={recoveryReport}
          selectedAgent={selectedAgent}
          onCloseAgent={() => setSelectedAgent(null)}
          isRecovering={phase === "recovering"}
        />
      </div>
    </div>
  );
}

function ActionBtn({ label, color, onClick, disabled, glow, pulse, chevron }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`rounded-md px-3.5 py-1.5 text-[11px] font-semibold cursor-pointer transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed ${pulse ? "animate-pulse-glow" : ""}`}
      style={{
        background: `${color}18`,
        color: color,
        border: `1px solid ${color}40`,
        fontFamily: "'JetBrains Mono', monospace",
        boxShadow: glow ? `0 0 20px ${color}25, 0 0 4px ${color}15` : "none",
      }}
    >
      {label}
      {chevron && <span className="ml-1.5 text-[9px] opacity-60">{"\u25bc"}</span>}
    </button>
  );
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
