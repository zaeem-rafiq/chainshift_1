const API_URL = "/api/claude/v1/messages";

async function callClaude(systemPrompt, userMessage) {
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;

  const resp = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: systemPrompt,
      messages: [{ role: "user", content: userMessage }],
    }),
  });

  if (!resp.ok) {
    throw new Error(`API ${resp.status}: ${resp.statusText}`);
  }

  const data = await resp.json();
  return data.content?.[0]?.text || null;
}

// ═══════════════════════════════════════════════
// SCENARIO 1: Supplier Offline (Gamma Chassis)
// ═══════════════════════════════════════════════

export const RECOVERY_SUPPLIER = {
  async discovery() {
    const fallback =
      "Registry match found: Delta Polymers (JP-AI). Capabilities overlap on steel-stamping. Composite-panels offer upgrade path. Jurisdiction clear for US import.";
    try {
      const result = await callClaude(
        "You are a Discovery Agent in a NANDA-style supply chain agent network. You search agent registries for alternative suppliers. Respond concisely in 2-3 sentences. Be specific about capabilities, jurisdiction, and why this is a good match. Do not use markdown formatting.",
        "Our chassis supplier (Gamma Chassis Co, DE-NW, capabilities: steel-stamping, chassis-frames, body-panels) has gone offline. We need an alternative urgently. Registry search returned: Delta Polymers (JP-AI) with capabilities: steel-stamping, composite-panels, aluminum-extrusion. Evaluate this match and recommend."
      );
      return { text: result || fallback, live: true };
    } catch {
      return { text: fallback, live: false };
    }
  },

  async negotiation() {
    const fallback =
      "Terms agreed: $895/unit (5.7% premium over previous), 16-day expedited lead time. Volume discount of 2% triggers at 5,000+ units.";
    try {
      const result = await callClaude(
        "You are a Negotiation Agent in a supply chain network. You negotiate pricing, lead times, and terms with suppliers. Respond concisely in 3-4 sentences with specific numbers for pricing premium, lead time, and capacity. Do not use markdown formatting.",
        "Emergency procurement scenario: We need 2,400 chassis-equivalent steel-stamped units from Delta Polymers (JP-AI) to replace offline supplier Gamma Chassis. Original contract: $847/unit, 14-day lead time. Delta's standard rate is ~$920/unit, 18-day lead. Negotiate best emergency terms considering urgency and potential for long-term partnership."
      );
      return { text: result || fallback, live: true };
    } catch {
      return { text: fallback, live: false };
    }
  },

  async logistics() {
    const fallback =
      "Hybrid route locked: Air-freight 480 critical units Nagoya\u2192Detroit (2.5 days). Ocean express for remaining 1,920 units via Long Beach (16 days).";
    try {
      const result = await callClaude(
        "You are a Logistics Agent managing global freight routes. Propose a shipping route with specifics: port names, transit days, carrier, and cost estimate. Respond in 2-3 sentences. Do not use markdown formatting.",
        "Need to route 2,400 units of steel-stamped chassis parts from Aichi Prefecture, Japan to Detroit, Michigan, USA. Urgency: high (assembly line at risk in 72hrs). Available modes: ocean freight (standard 21 days), air freight (3 days but 8x cost), or ocean express + air hybrid. Recommend optimal route."
      );
      return { text: result || fallback, live: true };
    } catch {
      return { text: fallback, live: false };
    }
  },

  compliance: {
    agent: "ShieldCompliance",
    icon: "\ud83d\udee1\ufe0f",
    type: "recovery",
    text: "Delta Polymers (JP-AI): Sanctions screening CLEAR. Tariff classification validated under USJTA. ESG score: 82/100 \u2014 meets threshold. Approved for onboarding.",
  },

  report: {
    disruption: "Gamma Chassis Co (DE-NW) offline",
    impact: "2,400 units at risk, 72hr assembly line window",
    resolution: "Delta Polymers (JP-AI) onboarded",
    cost_delta: "+5.7% per unit ($895 vs $847)",
    lead_time: "16 days (vs 14 original)",
    route: "Hybrid air+ocean via Nagoya",
    compliance: "CLEAR \u2014 sanctions, tariff, ESG all validated",
  },
};

// ═══════════════════════════════════════════════
// SCENARIO 2: Logistics Blocked (PrimeFreight)
// ═══════════════════════════════════════════════

export const RECOVERY_LOGISTICS = {
  async discovery() {
    const fallback =
      "Registry match found: SwiftCargo Global (GLOBAL). Capabilities: air-freight, rail-freight, last-mile-delivery, cold-chain. Multi-modal network bypasses port dependencies. Active in 40+ countries with customs pre-clearance.";
    try {
      const result = await callClaude(
        "You are a Discovery Agent in a NANDA-style supply chain agent network. You search agent registries for alternative logistics providers. Respond concisely in 2-3 sentences. Be specific about capabilities, coverage, and why this is a good replacement. Do not use markdown formatting.",
        "Our primary logistics provider PrimeFreight (capabilities: ocean-freight, intermodal-transport, customs-brokerage) is down due to a major port strike at Long Beach and Rotterdam. We need an alternative urgently to maintain supply lines to 3 suppliers. Registry search returned: SwiftCargo Global with capabilities: air-freight, rail-freight, last-mile-delivery, cold-chain. Global coverage, 40+ countries. Evaluate this match."
      );
      return { text: result || fallback, live: true };
    } catch {
      return { text: fallback, live: false };
    }
  },

  async negotiation() {
    const fallback =
      "Emergency freight contract agreed: Air-freight at $4.20/kg (22% premium over standard ocean rates). Rail-freight bridge available at $1.85/kg for non-urgent shipments. 48hr SLA on first pickup.";
    try {
      const result = await callClaude(
        "You are a Negotiation Agent in a supply chain network. You negotiate freight rates, transit SLAs, and contract terms with logistics providers. Respond concisely in 3-4 sentences with specific numbers. Do not use markdown formatting.",
        "Emergency logistics procurement: PrimeFreight is down due to port strikes. We need SwiftCargo Global to take over freight for 3 active supplier routes (US-OH, DE-NW, KR-GG all routing to US-MI). Previous ocean freight cost: ~$3.40/kg, 14-21 day transit. SwiftCargo offers air at ~$5/kg (2-3 days) and rail at ~$2.20/kg (8-10 days). Negotiate best emergency terms for mixed-mode coverage."
      );
      return { text: result || fallback, live: true };
    } catch {
      return { text: fallback, live: false };
    }
  },

  async logistics() {
    const fallback =
      "Route plan: Alpha Drivetrain (US-OH) \u2192 rail to Detroit (1 day). Gamma Chassis (DE-NW) \u2192 air-freight Frankfurt\u2192Detroit (2 days). Beta Electronics (KR-GG) \u2192 air-freight Incheon\u2192Chicago\u2192Detroit (2.5 days).";
    try {
      const result = await callClaude(
        "You are a Logistics Agent designing alternative freight routes. You must reroute 3 supplier lines avoiding ocean ports. Propose specific routes with transit times. Respond in 3-4 sentences. Do not use markdown formatting.",
        "Port strike has shut down ocean freight. We need to reroute 3 supplier lines using air and rail only: 1) Alpha Drivetrain from Ohio to Michigan (domestic), 2) Gamma Chassis from Germany (NW) to Michigan, 3) Beta Electronics from South Korea (Gyeonggi) to Michigan. Propose optimal mixed-mode routes avoiding all ocean ports."
      );
      return { text: result || fallback, live: true };
    } catch {
      return { text: fallback, live: false };
    }
  },

  compliance: {
    agent: "ShieldCompliance",
    icon: "\ud83d\udee1\ufe0f",
    type: "recovery",
    text: "SwiftCargo Global: Carrier license verified. Customs brokerage authorization valid across US, EU, KR corridors. Insurance coverage confirmed for air-freight cargo. Approved.",
  },

  report: {
    disruption: "PrimeFreight (GLOBAL) halted \u2014 port strike",
    impact: "5 shipments stranded, 3 supplier routes severed",
    resolution: "SwiftCargo Global activated (air + rail)",
    cost_delta: "+22% freight costs (air premium)",
    lead_time: "1\u20132.5 days (vs 14\u201321 ocean)",
    route: "Mixed air/rail bypassing ocean ports",
    compliance: "CLEAR \u2014 carrier license, customs, insurance verified",
  },
};

// ═══════════════════════════════════════════════
// SCENARIO 3: Sanctions Flag (Beta Electronics)
// ═══════════════════════════════════════════════

export const RECOVERY_COMPLIANCE = {
  async discovery() {
    const fallback =
      "Registry match found: Epsilon Microtech (TW-TP). Capabilities: ECU-modules, ADAS-sensors, power-management-ICs. Strong overlap with Beta Electronics\u2019 product line. Taiwan jurisdiction \u2014 no active sanctions. TSMC-adjacent supply chain.";
    try {
      const result = await callClaude(
        "You are a Discovery Agent in a NANDA-style supply chain agent network. You search agent registries for alternative suppliers, with special attention to compliance and sanctions clearance. Respond concisely in 2-3 sentences. Be specific about capabilities, jurisdiction, and sanctions status. Do not use markdown formatting.",
        "Beta Electronics (KR-GG, capabilities: ECU-modules, sensor-arrays, infotainment-systems) has been flagged in OFAC sanctions screening. Parent entity linked to restricted military program. We need an alternative supplier urgently with CLEAN compliance record. Registry search returned: Epsilon Microtech (TW-TP) with capabilities: ECU-modules, ADAS-sensors, power-management-ICs. Evaluate compliance safety and capability match."
      );
      return { text: result || fallback, live: true };
    } catch {
      return { text: fallback, live: false };
    }
  },

  async negotiation() {
    const fallback =
      "Terms agreed: ECU modules at $312/unit (vs $295 previous), ADAS sensors at $178/unit. 21-day lead for initial batch, dropping to 14-day on second order. Minimum order: 1,000 units.";
    try {
      const result = await callClaude(
        "You are a Negotiation Agent in a supply chain network. You negotiate pricing, lead times, and terms with suppliers. Respond concisely in 3-4 sentences with specific numbers for pricing, lead time, and minimums. Do not use markdown formatting.",
        "Emergency procurement: Beta Electronics sanctioned, need to onboard Epsilon Microtech (TW-TP) for ECU modules and sensor arrays. Previous Beta pricing: ECU modules $295/unit, sensor arrays $165/unit, 12-day lead. Epsilon standard rates: ECU ~$340/unit, ADAS sensors ~$195/unit, 24-day lead. We need 1,800 vehicle sets urgently. Negotiate best emergency terms with long-term partnership incentive."
      );
      return { text: result || fallback, live: true };
    } catch {
      return { text: fallback, live: false };
    }
  },

  async logistics() {
    const fallback =
      "Route plan: Epsilon Microtech (Taipei) \u2192 air-freight Taoyuan\u2192Detroit via Anchorage hub (2 days for first 500 sets). Ocean express Kaohsiung\u2192Long Beach\u2192rail to Detroit for remaining 1,300 sets (15 days).";
    try {
      const result = await callClaude(
        "You are a Logistics Agent managing global freight routes. Propose a shipping route with specifics: port names, transit days, and mode. Respond in 2-3 sentences. Do not use markdown formatting.",
        "Need to route 1,800 vehicle-sets of ECU modules and ADAS sensors from Taipei, Taiwan to Detroit, Michigan, USA. Components are high-value, low-weight electronics. Urgency: high (1,800 vehicle builds stalled). Available modes: air freight (2 days, high cost), ocean express (14-16 days), or hybrid. Recommend optimal route balancing speed and cost."
      );
      return { text: result || fallback, live: true };
    } catch {
      return { text: fallback, live: false };
    }
  },

  compliance: {
    agent: "ShieldCompliance",
    icon: "\ud83d\udee1\ufe0f",
    type: "recovery",
    text: "Epsilon Microtech (TW-TP): OFAC screening CLEAR. No restricted entity links. Export control classification EAR99. ESG score: 88/100. Taiwan Semiconductor Alliance member. Approved for immediate onboarding.",
  },

  report: {
    disruption: "Beta Electronics (KR-GG) sanctions-flagged",
    impact: "1,800 vehicle builds stalled, compliance violation risk",
    resolution: "Epsilon Microtech (TW-TP) onboarded",
    cost_delta: "+5.8% ECU, +7.9% sensors",
    lead_time: "21 days initial, 14 days steady-state",
    route: "Hybrid air+ocean via Taipei",
    compliance: "CLEAR \u2014 OFAC clean, EAR99, ESG 88/100",
  },
};
