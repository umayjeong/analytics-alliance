const STEPS = [
  { id: 1, label: "Quantitative\nScreen" },
  { id: 2, label: "Fundamental\nReview" },
  { id: 3, label: "Stress\nTesting" },
  { id: 4, label: "Analyst\nSign-Off" },
  { id: 5, label: "Published\nRecommendation" },
];

/* Layout constants */
const NODE_W = 130;
const NODE_H = 64;
const NODE_RX = 10;
const H_GAP = 52;       // gap between nodes
const ARROW_HEAD = 8;
const SVG_H = 120;
const STEP_STRIDE = NODE_W + H_GAP;
const TOTAL_W = STEPS.length * NODE_W + (STEPS.length - 1) * H_GAP;
const NODE_Y = (SVG_H - NODE_H) / 2;
const MID_Y = SVG_H / 2;

export default function ResearchFlowchart() {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-6">
      <div className="min-w-[680px]">
        <svg
          viewBox={`0 0 ${TOTAL_W} ${SVG_H}`}
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-auto"
          aria-label="Research process flowchart"
        >
          <defs>
            <marker
              id="arrow"
              markerWidth={ARROW_HEAD}
              markerHeight={ARROW_HEAD}
              refX={ARROW_HEAD - 1}
              refY={ARROW_HEAD / 2}
              orient="auto"
            >
              <path
                d={`M0,0 L0,${ARROW_HEAD} L${ARROW_HEAD},${ARROW_HEAD / 2} Z`}
                fill="#818cf8"
              />
            </marker>
          </defs>

          {/* Connector lines */}
          {STEPS.slice(0, -1).map((step, i) => {
            const x1 = i * STEP_STRIDE + NODE_W;
            const x2 = (i + 1) * STEP_STRIDE - 1;
            return (
              <line
                key={`line-${step.id}`}
                x1={x1}
                y1={MID_Y}
                x2={x2}
                y2={MID_Y}
                stroke="#818cf8"
                strokeWidth={2}
                markerEnd="url(#arrow)"
              />
            );
          })}

          {/* Nodes */}
          {STEPS.map((step, i) => {
            const x = i * STEP_STRIDE;
            const isLast = i === STEPS.length - 1;
            return (
              <g key={step.id}>
                <rect
                  x={x}
                  y={NODE_Y}
                  width={NODE_W}
                  height={NODE_H}
                  rx={NODE_RX}
                  fill={isLast ? "#818cf8" : "#1e1d2e"}
                  stroke={isLast ? "#818cf8" : "#3b3a6e"}
                  strokeWidth={1.5}
                />
                {step.label.split("\n").map((line, li, arr) => {
                  const lineCount = arr.length;
                  const lineHeight = 17;
                  const blockHeight = lineCount * lineHeight;
                  const startY = MID_Y - blockHeight / 2 + lineHeight * 0.75;
                  return (
                    <text
                      key={li}
                      x={x + NODE_W / 2}
                      y={startY + li * lineHeight}
                      textAnchor="middle"
                      fill={isLast ? "#1e1d2e" : "#E2E8F0"}
                      fontSize={12}
                      fontFamily="Inter, system-ui, sans-serif"
                      fontWeight={isLast ? "700" : "500"}
                    >
                      {line}
                    </text>
                  );
                })}

                {/* Step number badge */}
                <circle
                  cx={x + 14}
                  cy={NODE_Y + 14}
                  r={9}
                  fill={isLast ? "#1e1d2e" : "#818cf8"}
                />
                <text
                  x={x + 14}
                  y={NODE_Y + 18.5}
                  textAnchor="middle"
                  fill={isLast ? "#818cf8" : "#1e1d2e"}
                  fontSize={9}
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  {step.id}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Legend */}
        <div className="flex flex-wrap gap-x-6 gap-y-1 mt-4 justify-center">
          {STEPS.map((step, i) => (
            <span key={step.id} className="text-xs text-text-light/50 dark:text-slate-400 font-mono">
              <span className="text-teal font-semibold">{i + 1}.</span>{" "}
              {step.label.replace("\n", " ")}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
