function niceMax(v: number): number {
  if (v <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / pow;
  const nice = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return nice * pow;
}

const defaultFormat = (n: number) =>
  new Intl.NumberFormat("en-US", { notation: "compact" }).format(n);

function smoothPath(points: [number, number][]): string {
  if (points.length < 2) return "";
  let d = `M ${points[0][0]},${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    const mx = (x0 + x1) / 2;
    d += ` C ${mx},${y0} ${mx},${y1} ${x1},${y1}`;
  }
  return d;
}

interface SeriesDef {
  key: string;
  name: string;
  color: string;
}

export interface AreaDatum {
  label: string;
  [key: string]: number | string;
}

export function AreaChart({
  data,
  series,
  formatValue = defaultFormat,
}: {
  data: AreaDatum[];
  series: SeriesDef[];
  formatValue?: (n: number) => string;
}) {
  const W = 640;
  const H = 250;
  const pad = { l: 44, r: 14, t: 14, b: 30 };
  const innerW = W - pad.l - pad.r;
  const innerH = H - pad.t - pad.b;

  const allValues = data.flatMap((d) => series.map((s) => Number(d[s.key] ?? 0)));
  const maxV = niceMax(Math.max(...allValues, 1));
  const ticks = 4;

  const x = (i: number) =>
    pad.l + (data.length === 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
  const y = (v: number) => pad.t + innerH - (v / maxV) * innerH;

  const showLabels = data.length <= 14;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-4">
        {series.map((s) => (
          <span key={s.key} className="flex items-center gap-1.5 text-xs text-taupe">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: s.color }}
            />
            {s.name}
          </span>
        ))}
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full"
        role="img"
        aria-label="Area chart"
      >
        <defs>
          {series.map((s, i) => (
            <linearGradient key={s.key} id={`area-fill-${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity="0.28" />
              <stop offset="100%" stopColor={s.color} stopOpacity="0.02" />
            </linearGradient>
          ))}
        </defs>

        {Array.from({ length: ticks + 1 }).map((_, i) => {
          const v = (maxV / ticks) * i;
          const yy = y(v);
          return (
            <g key={i}>
              <line
                x1={pad.l}
                x2={W - pad.r}
                y1={yy}
                y2={yy}
                stroke="currentColor"
                className="text-sand"
                strokeWidth={1}
              />
              <text
                x={pad.l - 8}
                y={yy + 3.5}
                textAnchor="end"
                className="fill-taupe"
                fontSize={10}
              >
                {formatValue(v)}
              </text>
            </g>
          );
        })}

        {series.map((s, si) => {
          const points = data.map(
            (d, i) => [x(i), y(Number(d[s.key] ?? 0))] as [number, number]
          );
          const line = smoothPath(points);
          const area = `${line} L ${points[points.length - 1][0]},${pad.t + innerH} L ${points[0][0]},${pad.t + innerH} Z`;
          return (
            <g key={s.key}>
              <path
                d={area}
                fill={`url(#area-fill-${si})`}
                className="chart-area-fill"
                style={{ animationDelay: `${si * 120}ms` }}
              />
              <path
                d={line}
                pathLength={1}
                fill="none"
                stroke={s.color}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="chart-line"
                style={{ animationDelay: `${si * 200}ms` }}
              />
            </g>
          );
        })}

        {showLabels &&
          series.map((s) =>
            data.map((d, i) => (
              <g key={`${s.key}-${i}`}>
                <circle
                  cx={x(i)}
                  cy={y(Number(d[s.key] ?? 0))}
                  r={3}
                  fill="white"
                  stroke={s.color}
                  strokeWidth={2}
                  className="chart-dot"
                  style={{ animationDelay: `${500 + i * 70}ms` }}
                >
                  <title>{`${d.label} · ${s.name}: ${formatValue(Number(d[s.key] ?? 0))}`}</title>
                </circle>
              </g>
            ))
          )}

        {showLabels &&
          data.map((d, i) => (
            <text
              key={i}
              x={x(i)}
              y={H - 8}
              textAnchor="middle"
              className="fill-taupe"
              fontSize={10}
            >
              {d.label}
            </text>
          ))}
      </svg>
    </div>
  );
}

export function DonutChart({
  data,
  size = 180,
  thickness = 26,
  centerLabel = "Total",
  formatValue = defaultFormat,
}: {
  data: { label: string; value: number; color: string }[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  formatValue?: (n: number) => string;
}) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const r = (size - thickness) / 2;
  const C = 2 * Math.PI * r;
  const gap = total > 0 && data.length > 1 ? Math.min(4, C * 0.008) : 0;

  let acc = 0;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Donut chart">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          className="text-sand"
          strokeWidth={thickness}
        />
        {total > 0 &&
          data.map((d, i) => {
            const frac = d.value / total;
            const segLen = Math.max(frac * C - gap, 0);
            const offset = -C * 0.25 + acc;
            acc += frac * C;
            return (
              <circle
                key={i}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={d.color}
                strokeWidth={thickness}
                strokeDasharray={`${segLen} ${C}`}
                strokeDashoffset={offset}
                strokeLinecap={data.length === 1 ? "round" : "butt"}
                className="chart-donut"
                style={{ animationDelay: `${i * 90}ms` }}
              >
                <title>{`${d.label}: ${formatValue(d.value)}`}</title>
              </circle>
            );
          })}
        <text
          x="50%"
          y="47%"
          textAnchor="middle"
          className="fill-ink"
          fontSize={Math.round(size / 7)}
          fontWeight={700}
        >
          {formatValue(total)}
        </text>
        <text
          x="50%"
          y="58%"
          textAnchor="middle"
          className="fill-taupe"
          fontSize={Math.round(size / 16)}
        >
          {centerLabel}
        </text>
      </svg>

      <ul className="space-y-2">
        {data.map((d) => {
          const pct = total > 0 ? Math.round((d.value / total) * 100) : 0;
          return (
            <li key={d.label} className="flex items-center gap-2.5 text-sm">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: d.color }}
              />
              <span className="text-taupe">{d.label}</span>
              <span className="ml-auto pl-4 font-semibold text-ink">
                {formatValue(d.value)}
              </span>
              <span className="w-10 text-right text-xs text-taupe/70">{pct}%</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function BarChart({
  data,
  series,
  formatValue = defaultFormat,
}: {
  data: { label: string; values: number[] }[];
  series: { name: string; color: string }[];
  formatValue?: (n: number) => string;
}) {
  const W = 640;
  const H = 230;
  const pad = { l: 44, r: 14, t: 14, b: 30 };
  const innerW = W - pad.l - pad.r;
  const innerH = H - pad.t - pad.b;

  const maxV = niceMax(Math.max(...data.flatMap((d) => d.values), 1));
  const ticks = 4;
  const groupW = innerW / Math.max(data.length, 1);
  const barW = Math.min(34, (groupW / series.length) * 0.62);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-4">
        {series.map((s) => (
          <span key={s.name} className="flex items-center gap-1.5 text-xs text-taupe">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
            {s.name}
          </span>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Bar chart">
        {Array.from({ length: ticks + 1 }).map((_, i) => {
          const v = (maxV / ticks) * i;
          const yy = pad.t + innerH - (v / maxV) * innerH;
          return (
            <g key={i}>
              <line
                x1={pad.l}
                x2={W - pad.r}
                y1={yy}
                y2={yy}
                stroke="currentColor"
                className="text-sand"
                strokeWidth={1}
              />
              <text
                x={pad.l - 8}
                y={yy + 3.5}
                textAnchor="end"
                className="fill-taupe"
                fontSize={10}
              >
                {formatValue(v)}
              </text>
            </g>
          );
        })}

        {data.map((d, di) => {
          const groupX = pad.l + di * groupW;
          const start = groupX + (groupW - barW * series.length) / 2;
          return (
            <g key={di}>
              {d.values.map((v, si) => {
                const h = (v / maxV) * innerH;
                const bx = start + si * barW;
                const by = pad.t + innerH - h;
                return (
                  <rect
                    key={si}
                    x={bx}
                    y={by}
                    width={barW}
                    height={Math.max(h, v > 0 ? 2 : 0)}
                    rx={3}
                    fill={series[si].color}
                    className="chart-bar transition-opacity hover:opacity-80"
                    style={{ animationDelay: `${di * 60 + si * 80}ms` }}
                  >
                    <title>{`${d.label} · ${series[si].name}: ${formatValue(v)}`}</title>
                  </rect>
                );
              })}
              <text
                x={groupX + groupW / 2}
                y={H - 8}
                textAnchor="middle"
                className="fill-taupe"
                fontSize={10}
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
