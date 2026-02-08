import { useEffect, useRef, useCallback } from "react";
import * as d3 from "d3";
import { COLORS, NODE_ICONS } from "../styles/colors";

export default function SupplyGraph({
  nodes,
  edges,
  phase,
  onSelectAgent,
}) {
  const svgRef = useRef(null);
  const containerRef = useRef(null);
  const simulationRef = useRef(null);
  const dimensionsRef = useRef({ width: 800, height: 600 });

  const render = useCallback(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const container = containerRef.current;
    if (!container) return;

    const { width, height } = container.getBoundingClientRect();
    dimensionsRef.current = { width, height };
    svg.attr("width", width).attr("height", height);

    // Node sizing
    const MFG_R = 32;
    const NODE_R = 26;

    // ── Defs: glows, arrows ──
    const defs = svg.append("defs");

    // Glow filters with varying intensity
    const glowConfig = {
      green: { std: 5, color: COLORS.green },
      red: { std: 6, color: COLORS.red },
      cyan: { std: 5, color: COLORS.cyan },
      blue: { std: 4, color: COLORS.nodeColors.manufacturer },
      amber: { std: 4, color: COLORS.amber },
      purple: { std: 4, color: COLORS.purple },
    };
    Object.entries(glowConfig).forEach(([name, { std }]) => {
      const filter = defs
        .append("filter")
        .attr("id", `glow-${name}`)
        .attr("x", "-50%")
        .attr("y", "-50%")
        .attr("width", "200%")
        .attr("height", "200%");
      filter.append("feGaussianBlur").attr("stdDeviation", std).attr("result", "blur");
      filter
        .append("feMerge")
        .selectAll("feMergeNode")
        .data(["blur", "SourceGraphic"])
        .enter()
        .append("feMergeNode")
        .attr("in", (d) => d);
    });

    // Soft ambient glow for all nodes
    const ambientGlow = defs
      .append("filter")
      .attr("id", "glow-ambient")
      .attr("x", "-100%")
      .attr("y", "-100%")
      .attr("width", "300%")
      .attr("height", "300%");
    ambientGlow.append("feGaussianBlur").attr("stdDeviation", "12").attr("result", "blur");
    ambientGlow
      .append("feMerge")
      .selectAll("feMergeNode")
      .data(["blur"])
      .enter()
      .append("feMergeNode")
      .attr("in", (d) => d);

    const edgeColors = {
      material: COLORS.green,
      logistics: COLORS.amber,
      compliance: COLORS.purple,
      recovery: COLORS.cyan,
      severed: COLORS.red,
    };

    ["material", "logistics", "compliance", "recovery", "severed"].forEach((type) => {
      defs
        .append("marker")
        .attr("id", `arrow-${type}`)
        .attr("viewBox", "0 -5 10 10")
        .attr("refX", 32)
        .attr("refY", 0)
        .attr("markerWidth", 6)
        .attr("markerHeight", 6)
        .attr("orient", "auto")
        .append("path")
        .attr("d", "M0,-5L10,0L0,5")
        .attr("fill", edgeColors[type])
        .attr("opacity", 0.7);
    });

    // ── Grid background ──
    const gridGroup = svg.append("g").attr("class", "grid");
    for (let x = 0; x < width; x += 40) {
      gridGroup
        .append("line")
        .attr("x1", x).attr("y1", 0).attr("x2", x).attr("y2", height)
        .attr("stroke", "#1e293b").attr("stroke-width", 0.5).attr("opacity", 0.2);
    }
    for (let y = 0; y < height; y += 40) {
      gridGroup
        .append("line")
        .attr("x1", 0).attr("y1", y).attr("x2", width).attr("y2", y)
        .attr("stroke", "#1e293b").attr("stroke-width", 0.5).attr("opacity", 0.2);
    }

    // Radial gradient for center-of-graph glow
    const radGrad = defs
      .append("radialGradient")
      .attr("id", "center-glow")
      .attr("cx", "50%")
      .attr("cy", "50%")
      .attr("r", "50%");
    radGrad.append("stop").attr("offset", "0%").attr("stop-color", COLORS.cyan).attr("stop-opacity", 0.03);
    radGrad.append("stop").attr("offset", "100%").attr("stop-color", COLORS.cyan).attr("stop-opacity", 0);
    svg.append("rect").attr("width", width).attr("height", height).attr("fill", "url(#center-glow)");

    // ── Animated particles ──
    const particleGroup = svg.append("g").attr("class", "particles").attr("opacity", 0.12);
    for (let i = 0; i < 25; i++) {
      const cx = Math.random() * width;
      const cy = Math.random() * height;
      const particle = particleGroup
        .append("circle")
        .attr("cx", cx)
        .attr("cy", cy)
        .attr("r", Math.random() * 1.5 + 0.5)
        .attr("fill", COLORS.cyan);
      animateParticle(particle, width, height);
    }

    // ── Init node positions ──
    const nodesCopy = nodes.map((n) => ({
      ...n,
      x: n.x ?? n.x_init * width,
      y: n.y ?? n.y_init * height,
    }));
    const edgesCopy = edges.map((e) => ({ ...e }));

    // ── Force simulation ──
    const simulation = d3
      .forceSimulation(nodesCopy)
      .force(
        "link",
        d3.forceLink(edgesCopy).id((d) => d.id).distance(140).strength(0.3)
      )
      .force("charge", d3.forceManyBody().strength(-350))
      .force("center", d3.forceCenter(width / 2, height / 2).strength(0.05))
      .force("collision", d3.forceCollide(60))
      .force("x", d3.forceX(width / 2).strength(0.02))
      .force("y", d3.forceY(height / 2).strength(0.02))
      .alphaDecay(0.02);

    simulationRef.current = simulation;

    // ── Edges ──
    const edgeGroup = svg.append("g").attr("class", "edges");
    const link = edgeGroup
      .selectAll("line")
      .data(edgesCopy)
      .enter()
      .append("line")
      .attr("stroke", (d) => edgeColors[d.severed ? "severed" : d.type] || COLORS.textDim)
      .attr("stroke-width", (d) => (d.type === "recovery" ? 2.5 : d.severed ? 1.5 : 1.8))
      .attr("stroke-dasharray", (d) =>
        d.severed ? "6,4" : d.type === "recovery" ? "8,4" : "none"
      )
      .attr("opacity", (d) => {
        if (d.severed) return 0.35;
        if (d.type === "recovery") return 0;
        return 0.5;
      })
      .attr("marker-end", (d) => `url(#arrow-${d.severed ? "severed" : d.type})`);

    // Animate recovery edges fading in
    link
      .filter((d) => d.type === "recovery")
      .transition()
      .duration(1200)
      .delay((_, i) => i * 400)
      .attr("opacity", 0.85);

    // ── Edge labels ──
    const edgeLabelGroup = svg.append("g").attr("class", "edge-labels");
    const edgeLabels = edgeLabelGroup
      .selectAll("text")
      .data(edgesCopy.filter((e) => !e.severed))
      .enter()
      .append("text")
      .text((d) => d.label)
      .attr("font-size", "9px")
      .attr("fill", COLORS.textDim)
      .attr("text-anchor", "middle")
      .attr("opacity", 0.5)
      .style("font-family", "'JetBrains Mono', monospace");

    // ── Flow dots on active edges ──
    const flowGroup = svg.append("g").attr("class", "flow-dots");
    edgesCopy
      .filter((d) => !d.severed)
      .forEach((edge) => {
        const color = edgeColors[edge.type] || COLORS.textDim;
        const glowName = edge.type === "material" ? "green" : edge.type === "logistics" ? "amber" : edge.type === "recovery" ? "cyan" : "purple";
        for (let i = 0; i < 2; i++) {
          const dot = flowGroup
            .append("circle")
            .attr("r", 3)
            .attr("fill", color)
            .attr("opacity", 0.8)
            .attr("filter", `url(#glow-${glowName})`);

          animateFlowDot(dot, edge, i * 2000);
        }
      });

    // ── Disruption shockwave (on any offline node) ──
    if (phase === "disrupted") {
      const offlineNode = nodesCopy.find((n) => n.offline);
      if (offlineNode) {
        const shockGroup = svg.append("g").attr("class", "shockwave");
        for (let i = 0; i < 3; i++) {
          shockGroup
            .append("circle")
            .attr("cx", offlineNode.x)
            .attr("cy", offlineNode.y)
            .attr("r", 30)
            .attr("fill", "none")
            .attr("stroke", COLORS.red)
            .attr("stroke-width", 2.5)
            .attr("opacity", 0.9)
            .transition()
            .delay(i * 300)
            .duration(1500)
            .attr("r", 220)
            .attr("opacity", 0)
            .attr("stroke-width", 0.5)
            .remove();
        }
      }
    }

    // ── Nodes ──
    const nodeGroup = svg.append("g").attr("class", "nodes");
    const node = nodeGroup
      .selectAll("g")
      .data(nodesCopy)
      .enter()
      .append("g")
      .attr("cursor", "pointer");

    // Ambient glow behind each node
    node
      .filter((d) => !d.hidden)
      .append("circle")
      .attr("r", (d) => (d.type === "manufacturer" ? MFG_R + 15 : NODE_R + 12))
      .attr("fill", (d) => {
        if (d.offline) return COLORS.red;
        if (d.recovering) return COLORS.cyan;
        return COLORS.nodeColors[d.type] || COLORS.textDim;
      })
      .attr("opacity", 0.08)
      .attr("filter", "url(#glow-ambient)");

    // Outer ring
    node
      .append("circle")
      .attr("r", (d) => (d.type === "manufacturer" ? MFG_R : NODE_R))
      .attr("fill", "transparent")
      .attr("stroke", (d) => {
        if (d.offline) return COLORS.red;
        if (d.recovering) return COLORS.cyan;
        return COLORS.nodeColors[d.type] || COLORS.textDim;
      })
      .attr("stroke-width", 2)
      .attr("opacity", (d) => (d.hidden ? 0 : 0.8))
      .attr("filter", (d) => {
        if (d.offline) return "url(#glow-red)";
        if (d.recovering) return "url(#glow-cyan)";
        return "none";
      });

    // Inner fill
    node
      .append("circle")
      .attr("r", (d) => (d.type === "manufacturer" ? MFG_R - 5 : NODE_R - 4))
      .attr("fill", (d) => {
        if (d.offline) return "rgba(239,68,68,0.12)";
        if (d.recovering) return "rgba(6,182,212,0.12)";
        const c = COLORS.nodeColors[d.type] || COLORS.textDim;
        return c + "14";
      })
      .attr("stroke", (d) => {
        if (d.offline) return COLORS.red;
        if (d.recovering) return COLORS.cyan;
        return COLORS.nodeColors[d.type] || COLORS.textDim;
      })
      .attr("stroke-width", 1)
      .attr("opacity", (d) => (d.hidden ? 0 : 1));

    // Pulse animation on recovering nodes
    node
      .filter((d) => d.recovering)
      .append("circle")
      .attr("r", NODE_R)
      .attr("fill", "none")
      .attr("stroke", COLORS.cyan)
      .attr("stroke-width", 1.5)
      .attr("opacity", 0.6)
      .each(function () {
        const el = d3.select(this);
        function pulse() {
          el.attr("r", NODE_R)
            .attr("opacity", 0.6)
            .transition()
            .duration(1500)
            .attr("r", NODE_R + 20)
            .attr("opacity", 0)
            .on("end", pulse);
        }
        pulse();
      });

    // Pulse animation on offline nodes
    node
      .filter((d) => d.offline)
      .append("circle")
      .attr("r", NODE_R)
      .attr("fill", "none")
      .attr("stroke", COLORS.red)
      .attr("stroke-width", 1.5)
      .attr("opacity", 0.6)
      .each(function () {
        const el = d3.select(this);
        function pulse() {
          el.attr("r", NODE_R)
            .attr("opacity", 0.6)
            .transition()
            .duration(1000)
            .attr("r", NODE_R + 18)
            .attr("opacity", 0)
            .on("end", pulse);
        }
        pulse();
      });

    // Icon
    node
      .append("text")
      .text((d) => NODE_ICONS[d.type] || "\u2699\ufe0f")
      .attr("text-anchor", "middle")
      .attr("dy", "0.35em")
      .attr("font-size", (d) => (d.type === "manufacturer" ? "20px" : "16px"))
      .attr("opacity", (d) => (d.hidden ? 0 : 1));

    // Name label
    node
      .append("text")
      .text((d) => d.name)
      .attr("text-anchor", "middle")
      .attr("dy", (d) => (d.type === "manufacturer" ? MFG_R + 14 : NODE_R + 12))
      .attr("font-size", "10px")
      .attr("font-weight", "600")
      .attr("fill", (d) => {
        if (d.offline) return COLORS.red;
        if (d.recovering) return COLORS.cyan;
        return COLORS.text;
      })
      .attr("opacity", (d) => (d.hidden ? 0 : 1))
      .style("font-family", "'JetBrains Mono', monospace");

    // Role label
    node
      .append("text")
      .text((d) => d.role)
      .attr("text-anchor", "middle")
      .attr("dy", (d) => (d.type === "manufacturer" ? MFG_R + 26 : NODE_R + 24))
      .attr("font-size", "8px")
      .attr("fill", COLORS.textDim)
      .attr("opacity", (d) => (d.hidden ? 0 : 0.6))
      .style("font-family", "'JetBrains Mono', monospace");

    // Status dot
    node
      .filter((d) => !d.hidden)
      .append("circle")
      .attr("cx", (d) => (d.type === "manufacturer" ? MFG_R - 8 : NODE_R - 6))
      .attr("cy", (d) => (d.type === "manufacturer" ? -(MFG_R - 8) : -(NODE_R - 6)))
      .attr("r", 4.5)
      .attr("fill", (d) => {
        if (d.offline) return COLORS.red;
        if (d.recovering) return COLORS.cyan;
        return COLORS.green;
      })
      .attr("stroke", COLORS.bg)
      .attr("stroke-width", 1.5);

    // Click handler
    node.on("click", (event, d) => {
      if (!d.hidden) onSelectAgent(d);
    });

    // Drag
    const drag = d3
      .drag()
      .on("start", (event, d) => {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on("drag", (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on("end", (event, d) => {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      });
    node.call(drag);

    // ── Tick ──
    simulation.on("tick", () => {
      link
        .attr("x1", (d) => d.source.x)
        .attr("y1", (d) => d.source.y)
        .attr("x2", (d) => d.target.x)
        .attr("y2", (d) => d.target.y);

      edgeLabels
        .attr("x", (d) => (d.source.x + d.target.x) / 2)
        .attr("y", (d) => (d.source.y + d.target.y) / 2 - 8);

      node.attr("transform", (d) => `translate(${d.x},${d.y})`);
    });

    return () => simulation.stop();
  }, [nodes, edges, phase, onSelectAgent]);

  useEffect(() => {
    const cleanup = render();

    const ro = new ResizeObserver(() => {
      if (simulationRef.current) simulationRef.current.stop();
      render();
    });
    if (containerRef.current) ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      if (cleanup) cleanup();
    };
  }, [render]);

  return (
    <div ref={containerRef} className="flex-1 relative">
      <svg ref={svgRef} className="w-full h-full" style={{ background: "transparent" }} />
      {phase === "idle" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
          <div
            className="text-5xl"
            style={{ filter: "drop-shadow(0 0 20px rgba(6,182,212,0.3))" }}
          >
            {"\ud83c\udf10"}
          </div>
          <div
            className="text-sm font-medium"
            style={{
              color: COLORS.textDim,
              fontFamily: "'Space Grotesk', sans-serif",
            }}
          >
            Initialize the network to begin simulation
          </div>
          <div
            className="text-[10px] mt-1"
            style={{ color: COLORS.textDim, opacity: 0.4 }}
          >
            6 agents + 3 disruption scenarios ready
          </div>
        </div>
      )}
    </div>
  );
}

// ── Animation helpers ──

function animateParticle(particle, width, height) {
  particle
    .transition()
    .duration(Math.random() * 8000 + 4000)
    .attr("cx", Math.random() * width)
    .attr("cy", Math.random() * height)
    .attr("opacity", Math.random() * 0.3)
    .on("end", () => animateParticle(particle, width, height));
}

function animateFlowDot(dot, edge, delay) {
  function run() {
    const src = edge.source;
    const tgt = edge.target;
    if (!src.x || !tgt.x) {
      setTimeout(run, 100);
      return;
    }
    dot
      .attr("cx", src.x)
      .attr("cy", src.y)
      .attr("opacity", 0.8)
      .transition()
      .duration(2000)
      .delay(delay)
      .attr("cx", tgt.x)
      .attr("cy", tgt.y)
      .transition()
      .duration(0)
      .attr("opacity", 0)
      .on("end", run);
  }
  run();
}
