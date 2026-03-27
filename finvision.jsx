import { useState, useEffect, useCallback, useRef } from "react";

// ── Fonts via Google ──────────────────────────────────────────────────────────
const fontLink = document.createElement("link");
fontLink.rel = "stylesheet";
fontLink.href = "https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap";
document.head.appendChild(fontLink);

// ── CSS Variables & Global Styles ─────────────────────────────────────────────
const style = document.createElement("style");
style.textContent = `
  :root {
    --bg: #090c10;
    --bg2: #0e1318;
    --bg3: #141a22;
    --border: #1e2832;
    --border2: #243040;
    --text: #e8edf2;
    --text2: #8a97a8;
    --text3: #4a5568;
    --accent: #00d4aa;
    --accent2: #0099ff;
    --red: #ff4560;
    --green: #00d4aa;
    --yellow: #f5a623;
    --purple: #9b59b6;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: var(--bg); color: var(--text); font-family: 'DM Sans', sans-serif; overflow-x: hidden; }
  ::-webkit-scrollbar { width: 4px; height: 4px; }
  ::-webkit-scrollbar-track { background: var(--bg2); }
  ::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 2px; }
  .mono { font-family: 'DM Mono', monospace; }
  .syne { font-family: 'Syne', sans-serif; }
  .up { color: var(--green); }
  .down { color: var(--red); }
  .tag { display:inline-block; padding:2px 8px; border-radius:4px; font-size:10px; font-weight:600; letter-spacing:.5px; text-transform:uppercase; }
  .tag-green { background: rgba(0,212,170,.12); color: var(--green); }
  .tag-red { background: rgba(255,69,96,.12); color: var(--red); }
  .tag-blue { background: rgba(0,153,255,.12); color: var(--accent2); }
  .tag-yellow { background: rgba(245,166,35,.12); color: var(--yellow); }
  .card { background: var(--bg2); border: 1px solid var(--border); border-radius: 12px; padding: 20px; }
  .card:hover { border-color: var(--border2); }
  .btn { cursor:pointer; border:none; border-radius:8px; font-family:'DM Sans',sans-serif; font-weight:500; transition: all .15s; }
  .btn-primary { background: var(--accent); color: #000; padding: 8px 18px; font-size:13px; }
  .btn-primary:hover { background: #00bfa0; }
  .btn-ghost { background: transparent; color: var(--text2); border: 1px solid var(--border); padding: 7px 16px; font-size:13px; }
  .btn-ghost:hover { border-color: var(--border2); color: var(--text); }
  .input { background: var(--bg3); border: 1px solid var(--border); border-radius: 8px; color: var(--text); font-family:'DM Sans',sans-serif; font-size:13px; padding: 9px 14px; outline:none; transition: border .15s; }
  .input:focus { border-color: var(--accent); }
  .tab { cursor:pointer; padding: 7px 16px; border-radius:6px; font-size:13px; font-weight:500; color:var(--text2); transition:all .15s; border:none; background:transparent; }
  .tab.active { background: var(--bg3); color:var(--text); border: 1px solid var(--border); }
  .tab:hover:not(.active) { color: var(--text); }
  .shimmer { background: linear-gradient(90deg, var(--bg2) 25%, var(--bg3) 50%, var(--bg2) 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius:4px; }
  @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
  .fade-in { animation: fadeIn .3s ease; }
  @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  .chart-canvas { width:100%!important; }
  .heatmap-cell { border-radius:6px; display:flex; flex-direction:column; align-items:center; justify-content:center; cursor:pointer; transition:all .2s; }
  .heatmap-cell:hover { filter:brightness(1.2); transform:scale(1.02); }
  .sidebar-item { display:flex; align-items:center; gap:10px; padding:9px 14px; border-radius:8px; cursor:pointer; transition:all .15s; color:var(--text2); font-size:13px; font-weight:500; border:none; background:transparent; width:100%; text-align:left; }
  .sidebar-item:hover { background:var(--bg3); color:var(--text); }
  .sidebar-item.active { background:rgba(0,212,170,.1); color:var(--accent); }
  .price-flash { animation: flash .4s ease; }
  @keyframes flash { 0%,100%{opacity:1} 50%{opacity:.4} }
  .scrollable { overflow-y:auto; }
  .grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
  .grid-3 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:16px; }
  .grid-4 { display:grid; grid-template-columns:1fr 1fr 1fr 1fr; gap:16px; }
  @media(max-width:900px){.grid-4{grid-template-columns:1fr 1fr}.grid-3{grid-template-columns:1fr 1fr}.grid-2{grid-template-columns:1fr}}
`;
document.head.appendChild(style);

// ── Constants ─────────────────────────────────────────────────────────────────
const INDIAN_STOCKS = [
  { symbol: "RELIANCE.NS", name: "Reliance Industries", sector: "Energy" },
  { symbol: "TCS.NS", name: "Tata Consultancy", sector: "IT" },
  { symbol: "HDFCBANK.NS", name: "HDFC Bank", sector: "Banking" },
  { symbol: "INFY.NS", name: "Infosys", sector: "IT" },
  { symbol: "ICICIBANK.NS", name: "ICICI Bank", sector: "Banking" },
  { symbol: "HINDUNILVR.NS", name: "Hindustan Unilever", sector: "FMCG" },
  { symbol: "BAJFINANCE.NS", name: "Bajaj Finance", sector: "NBFC" },
  { symbol: "WIPRO.NS", name: "Wipro", sector: "IT" },
  { symbol: "TATAMOTORS.NS", name: "Tata Motors", sector: "Auto" },
  { symbol: "ADANIENT.NS", name: "Adani Enterprises", sector: "Conglomerate" },
];

const US_STOCKS = [
  { symbol: "AAPL", name: "Apple Inc.", sector: "Technology" },
  { symbol: "MSFT", name: "Microsoft", sector: "Technology" },
  { symbol: "GOOGL", name: "Alphabet", sector: "Technology" },
  { symbol: "AMZN", name: "Amazon", sector: "E-Commerce" },
  { symbol: "NVDA", name: "NVIDIA", sector: "Semiconductors" },
  { symbol: "TSLA", name: "Tesla", sector: "EV/Auto" },
  { symbol: "META", name: "Meta Platforms", sector: "Social Media" },
  { symbol: "JPM", name: "JPMorgan Chase", sector: "Banking" },
];

const INDICES = [
  { symbol: "^NSEI", name: "NIFTY 50", region: "India" },
  { symbol: "^BSESN", name: "SENSEX", region: "India" },
  { symbol: "^GSPC", name: "S&P 500", region: "US" },
  { symbol: "^DJI", name: "Dow Jones", region: "US" },
  { symbol: "^IXIC", name: "NASDAQ", region: "US" },
  { symbol: "^NSEBANK", name: "BANK NIFTY", region: "India" },
];

const SECTORS = ["Technology","Banking","Energy","IT","FMCG","Auto","Pharma","NBFC","Metals","Infra"];

// ── Mock Data Generator ───────────────────────────────────────────────────────
const rand = (min, max) => Math.random() * (max - min) + min;
const randInt = (min, max) => Math.floor(rand(min, max));

function generatePrice(base) {
  return parseFloat((base * (1 + rand(-0.02, 0.02))).toFixed(2));
}

function generateStockData(symbol, name, sector, isIndian = false) {
  const basePrice = isIndian ? rand(200, 4000) : rand(50, 500);
  const price = generatePrice(basePrice);
  const change = parseFloat((rand(-5, 5)).toFixed(2));
  const changePct = parseFloat((change / price * 100).toFixed(2));
  return {
    symbol, name, sector,
    price: parseFloat(price.toFixed(2)),
    change: parseFloat(change.toFixed(2)),
    changePct: parseFloat(changePct.toFixed(2)),
    volume: randInt(1000000, 50000000),
    marketCap: parseFloat((price * randInt(100, 5000) * 1e6 / 1e9).toFixed(2)),
    pe: parseFloat(rand(10, 80).toFixed(1)),
    eps: parseFloat(rand(5, 200).toFixed(2)),
    divYield: parseFloat(rand(0, 5).toFixed(2)),
    week52High: parseFloat((price * rand(1.1, 1.5)).toFixed(2)),
    week52Low: parseFloat((price * rand(0.6, 0.9)).toFixed(2)),
    roe: parseFloat(rand(8, 35).toFixed(1)),
    roce: parseFloat(rand(8, 30).toFixed(1)),
    debtEquity: parseFloat(rand(0.1, 2.5).toFixed(2)),
    revenue: parseFloat(rand(1000, 50000).toFixed(0)),
    netProfit: parseFloat(rand(100, 10000).toFixed(0)),
    ebitda: parseFloat(rand(200, 15000).toFixed(0)),
    currency: isIndian ? "₹" : "$",
    isIndian,
  };
}

function generateChartData(points = 60, base = 100, volatility = 2) {
  const data = [];
  let price = base;
  const now = Date.now();
  for (let i = points; i >= 0; i--) {
    price = price * (1 + rand(-volatility / 100, volatility / 100));
    data.push({
      t: new Date(now - i * 5 * 60000).toISOString(),
      o: parseFloat((price * rand(0.998, 1)).toFixed(2)),
      h: parseFloat((price * rand(1, 1.005)).toFixed(2)),
      l: parseFloat((price * rand(0.995, 0.999)).toFixed(2)),
      c: parseFloat(price.toFixed(2)),
      v: randInt(100000, 5000000),
    });
  }
  return data;
}

function generateCandleData(basePrice, count = 60) {
  return generateChartData(count, basePrice, 1.5);
}

// ── Mini Sparkline ─────────────────────────────────────────────────────────────
function Sparkline({ data, color, width = 80, height = 32 }) {
  if (!data || data.length < 2) return null;
  const vals = data.map(d => d.c);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const range = max - min || 1;
  const pts = vals.map((v, i) => {
    const x = (i / (vals.length - 1)) * width;
    const y = height - ((v - min) / range) * height;
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg width={width} height={height} style={{ display: "block" }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

// ── Bar Chart ─────────────────────────────────────────────────────────────────
function BarChart({ data, color = "var(--accent)", height = 80 }) {
  if (!data || !data.length) return null;
  const max = Math.max(...data.map(d => d.v));
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height }}>
      {data.slice(-20).map((d, i) => (
        <div key={i} style={{
          flex: 1, height: `${(d.v / max) * 100}%`,
          background: color, opacity: 0.6, borderRadius: "2px 2px 0 0",
          minHeight: 2,
        }} />
      ))}
    </div>
  );
}

// ── Line Chart ────────────────────────────────────────────────────────────────
function LineChart({ data, color = "var(--accent)", height = 120, showGrid = true }) {
  if (!data || data.length < 2) return null;
  const vals = data.map(d => d.c);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const range = max - min || 1;
  const W = 400, H = height;
  const pts = vals.map((v, i) => {
    const x = (i / (vals.length - 1)) * W;
    const y = H - ((v - min) / range) * (H - 10) - 5;
    return `${x},${y}`;
  });
  const pathD = `M ${pts.join(" L ")}`;
  const areaD = `M ${pts[0]} L ${pts.join(" L ")} L ${W},${H} L 0,${H} Z`;
  const isUp = vals[vals.length - 1] >= vals[0];
  const lineColor = isUp ? "var(--green)" : "var(--red)";
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height }} preserveAspectRatio="none">
      <defs>
        <linearGradient id={`grad-${color}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={lineColor} stopOpacity="0.15" />
          <stop offset="100%" stopColor={lineColor} stopOpacity="0" />
        </linearGradient>
      </defs>
      {showGrid && [0.25, 0.5, 0.75].map(p => (
        <line key={p} x1="0" y1={H * p} x2={W} y2={H * p}
          stroke="var(--border)" strokeWidth="0.5" strokeDasharray="4,4" />
      ))}
      <path d={areaD} fill={`url(#grad-${color})`} />
      <path d={pathD} fill="none" stroke={lineColor} strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx={pts[pts.length - 1].split(",")[0]} cy={pts[pts.length - 1].split(",")[1]}
        r="3" fill={lineColor} />
    </svg>
  );
}

// ── Candlestick Chart ─────────────────────────────────────────────────────────
function CandlestickChart({ data, height = 200 }) {
  if (!data || data.length < 2) return null;
  const slice = data.slice(-40);
  const highs = slice.map(d => d.h);
  const lows = slice.map(d => d.l);
  const max = Math.max(...highs);
  const min = Math.min(...lows);
  const range = max - min || 1;
  const W = 400, H = height;
  const cw = W / slice.length - 1;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height }} preserveAspectRatio="none">
      {[0.2, 0.4, 0.6, 0.8].map(p => (
        <line key={p} x1="0" y1={H * p} x2={W} y2={H * p}
          stroke="var(--border)" strokeWidth="0.5" strokeDasharray="4,4" />
      ))}
      {slice.map((d, i) => {
        const x = i * (cw + 1);
        const isUp = d.c >= d.o;
        const color = isUp ? "var(--green)" : "var(--red)";
        const yH = H - ((d.h - min) / range) * H;
        const yL = H - ((d.l - min) / range) * H;
        const yO = H - ((d.o - min) / range) * H;
        const yC = H - ((d.c - min) / range) * H;
        const top = Math.min(yO, yC);
        const bot = Math.max(yO, yC);
        return (
          <g key={i}>
            <line x1={x + cw / 2} y1={yH} x2={x + cw / 2} y2={yL}
              stroke={color} strokeWidth="1" />
            <rect x={x} y={top} width={cw} height={Math.max(bot - top, 1)}
              fill={color} opacity={isUp ? 0.9 : 0.8} rx="1" />
          </g>
        );
      })}
    </svg>
  );
}

// ── Sector Heatmap ────────────────────────────────────────────────────────────
function SectorHeatmap() {
  const sectors = SECTORS.map(s => ({
    name: s,
    change: parseFloat(rand(-4, 4).toFixed(2)),
    size: randInt(1, 5),
  }));
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6 }}>
      {sectors.map(s => {
        const intensity = Math.min(Math.abs(s.change) / 4, 1);
        const bg = s.change >= 0
          ? `rgba(0,212,170,${0.1 + intensity * 0.5})`
          : `rgba(255,69,96,${0.1 + intensity * 0.5})`;
        return (
          <div key={s.name} className="heatmap-cell" style={{
            background: bg, height: 60 + s.size * 10, border: "1px solid var(--border)",
          }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text)" }}>{s.name}</div>
            <div className={`mono ${s.change >= 0 ? "up" : "down"}`} style={{ fontSize: 12, marginTop: 2 }}>
              {s.change >= 0 ? "+" : ""}{s.change}%
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Number Formatter ──────────────────────────────────────────────────────────
function fmt(n, currency = "") {
  if (n >= 1e9) return `${currency}${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `${currency}${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `${currency}${(n / 1e3).toFixed(1)}K`;
  return `${currency}${n}`;
}

// ── Stock Row ─────────────────────────────────────────────────────────────────
function StockRow({ stock, onClick, isInWatchlist, onWatchlist }) {
  const sparkData = generateChartData(20, stock.price, 1.5);
  const isUp = stock.changePct >= 0;
  return (
    <div onClick={() => onClick(stock)} style={{
      display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 80px 32px",
      alignItems: "center", padding: "12px 16px", borderBottom: "1px solid var(--border)",
      cursor: "pointer", transition: "background .15s",
      gap: 12,
    }}
      onMouseEnter={e => e.currentTarget.style.background = "var(--bg3)"}
      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
    >
      <div>
        <div style={{ fontWeight: 600, fontSize: 13, color: "var(--text)" }}>{stock.symbol.replace(".NS", "").replace(".BO", "")}</div>
        <div style={{ fontSize: 11, color: "var(--text2)", marginTop: 2 }}>{stock.name}</div>
      </div>
      <div className="mono" style={{ fontWeight: 600, fontSize: 14 }}>
        {stock.currency}{stock.price.toLocaleString()}
      </div>
      <div className={`mono ${isUp ? "up" : "down"}`} style={{ fontSize: 13, fontWeight: 500 }}>
        {isUp ? "+" : ""}{stock.changePct}%
      </div>
      <div style={{ fontSize: 12, color: "var(--text2)" }}>
        {fmt(stock.volume)}
      </div>
      <Sparkline data={sparkData} color={isUp ? "var(--green)" : "var(--red)"} />
      <button className="btn" onClick={e => { e.stopPropagation(); onWatchlist(stock); }}
        style={{ background: "transparent", padding: 4, color: isInWatchlist ? "var(--yellow)" : "var(--text3)", fontSize: 16 }}>
        {isInWatchlist ? "★" : "☆"}
      </button>
    </div>
  );
}

// ── Index Card ────────────────────────────────────────────────────────────────
function IndexCard({ index }) {
  const data = generateChartData(30, randInt(10000, 40000), 1);
  const isUp = rand(-1, 1) >= 0;
  const price = data[data.length - 1].c;
  const change = parseFloat(rand(-2, 2).toFixed(2));
  return (
    <div className="card fade-in" style={{ padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
        <div>
          <div style={{ fontSize: 11, color: "var(--text2)", marginBottom: 4 }}>
            <span className="tag tag-blue">{index.region}</span>
          </div>
          <div style={{ fontWeight: 700, fontSize: 13, fontFamily: "Syne" }}>{index.name}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div className="mono" style={{ fontWeight: 700, fontSize: 16 }}>{price.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
          <div className={`mono ${change >= 0 ? "up" : "down"}`} style={{ fontSize: 12 }}>
            {change >= 0 ? "+" : ""}{change}%
          </div>
        </div>
      </div>
      <LineChart data={data} height={60} showGrid={false} />
    </div>
  );
}

// ── Stock Detail Modal ────────────────────────────────────────────────────────
function StockDetail({ stock, onClose }) {
  const [tab, setTab] = useState("overview");
  const [range, setRange] = useState("1D");
  const chartData = generateCandleData(stock.price, 60);
  const tabs = ["overview", "financials", "technicals", "news"];
  const ranges = ["1D", "1W", "1M", "3M", "1Y", "5Y"];

  const news = [
    { title: `${stock.name} reports strong quarterly earnings`, sentiment: "positive", time: "2h ago", source: "Economic Times" },
    { title: `Analysts upgrade ${stock.symbol.replace(".NS", "")} target price`, sentiment: "positive", time: "4h ago", source: "Moneycontrol" },
    { title: `${stock.sector} sector faces headwinds amid global uncertainty`, sentiment: "negative", time: "6h ago", source: "Bloomberg" },
    { title: `${stock.name} announces new expansion plans`, sentiment: "neutral", time: "1d ago", source: "Reuters" },
    { title: `FII activity in ${stock.sector} stocks this week`, sentiment: "neutral", time: "1d ago", source: "NSE India" },
  ];

  const financials = [
    { label: "Revenue (Cr)", value: stock.revenue, yoy: rand(-10, 40).toFixed(1) },
    { label: "Net Profit (Cr)", value: stock.netProfit, yoy: rand(-15, 50).toFixed(1) },
    { label: "EBITDA (Cr)", value: stock.ebitda, yoy: rand(-5, 35).toFixed(1) },
    { label: "EPS", value: stock.eps, yoy: rand(-20, 60).toFixed(1) },
  ];

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,.8)", zIndex: 100,
      display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
      backdropFilter: "blur(4px)",
    }} onClick={onClose}>
      <div style={{
        background: "var(--bg2)", border: "1px solid var(--border2)", borderRadius: 16,
        width: "min(900px, 100%)", maxHeight: "90vh", overflow: "auto",
      }} onClick={e => e.stopPropagation()} className="fade-in">
        {/* Header */}
        <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 10, background: "var(--bg3)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: "Syne", fontWeight: 700, fontSize: 14, color: "var(--accent)",
              }}>{stock.symbol.replace(".NS", "").replace(".BO", "").slice(0, 2)}</div>
              <div>
                <div className="syne" style={{ fontWeight: 700, fontSize: 18 }}>{stock.name}</div>
                <div style={{ display: "flex", gap: 6, marginTop: 3 }}>
                  <span className="tag tag-blue">{stock.symbol}</span>
                  <span className="tag tag-yellow">{stock.sector}</span>
                </div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 8 }}>
              <div className="mono" style={{ fontSize: 28, fontWeight: 700 }}>{stock.currency}{stock.price.toLocaleString()}</div>
              <div className={`mono ${stock.changePct >= 0 ? "up" : "down"}`} style={{ fontSize: 16, fontWeight: 600 }}>
                {stock.changePct >= 0 ? "+" : ""}{stock.changePct}% ({stock.changePct >= 0 ? "+" : ""}{stock.change})
              </div>
            </div>
          </div>
          <button className="btn btn-ghost" onClick={onClose} style={{ fontSize: 18, padding: "4px 10px" }}>✕</button>
        </div>

        {/* Tabs */}
        <div style={{ padding: "12px 24px", borderBottom: "1px solid var(--border)", display: "flex", gap: 4 }}>
          {tabs.map(t => (
            <button key={t} className={`tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}
              style={{ textTransform: "capitalize" }}>{t}</button>
          ))}
        </div>

        <div style={{ padding: 24 }}>
          {tab === "overview" && (
            <div>
              {/* Key Metrics */}
              <div className="grid-4" style={{ marginBottom: 20 }}>
                {[
                  { label: "Market Cap", value: `${stock.currency}${stock.marketCap}B` },
                  { label: "P/E Ratio", value: stock.pe },
                  { label: "EPS", value: `${stock.currency}${stock.eps}` },
                  { label: "Div. Yield", value: `${stock.divYield}%` },
                  { label: "ROE", value: `${stock.roe}%` },
                  { label: "ROCE", value: `${stock.roce}%` },
                  { label: "Debt/Equity", value: stock.debtEquity },
                  { label: "52W High", value: `${stock.currency}${stock.week52High}` },
                ].map(m => (
                  <div key={m.label} style={{ background: "var(--bg3)", borderRadius: 10, padding: 14, border: "1px solid var(--border)" }}>
                    <div style={{ fontSize: 11, color: "var(--text2)", marginBottom: 6 }}>{m.label}</div>
                    <div className="mono" style={{ fontSize: 16, fontWeight: 600 }}>{m.value}</div>
                  </div>
                ))}
              </div>

              {/* Chart */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ display: "flex", gap: 4, marginBottom: 12 }}>
                  {ranges.map(r => (
                    <button key={r} className={`tab ${range === r ? "active" : ""}`} onClick={() => setRange(r)}
                      style={{ padding: "5px 12px", fontSize: 12 }}>{r}</button>
                  ))}
                </div>
                <div style={{ background: "var(--bg3)", borderRadius: 10, padding: 16, border: "1px solid var(--border)" }}>
                  <CandlestickChart data={chartData} height={200} />
                  <div style={{ marginTop: 8 }}>
                    <BarChart data={chartData} height={40} color="var(--accent2)" />
                  </div>
                </div>
              </div>

              {/* AI Insight */}
              <div style={{ background: "rgba(0,212,170,.05)", border: "1px solid rgba(0,212,170,.2)", borderRadius: 10, padding: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                  <span style={{ fontSize: 16 }}>🤖</span>
                  <span className="syne" style={{ fontWeight: 700, fontSize: 13, color: "var(--accent)" }}>AI Research Summary</span>
                </div>
                <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.7 }}>
                  <strong style={{ color: "var(--text)" }}>{stock.name}</strong> shows {stock.changePct >= 0 ? "bullish momentum" : "bearish pressure"} with
                  a P/E of {stock.pe}x vs sector average of ~{parseFloat(stock.pe * rand(0.8, 1.2)).toFixed(1)}x,
                  suggesting the stock is {stock.pe > 30 ? "slightly overvalued" : "attractively valued"} relative to peers.
                  ROE of {stock.roe}% indicates {stock.roe > 15 ? "strong" : "moderate"} capital efficiency.
                  {stock.debtEquity < 1 ? " Low leverage provides financial flexibility." : " Elevated debt warrants monitoring."}
                  {" "}Revenue growth trajectory and management commentary from the recent earnings call suggest
                  {stock.changePct >= 0 ? " continued execution on growth levers." : " near-term challenges ahead."}
                </p>
              </div>
            </div>
          )}

          {tab === "financials" && (
            <div>
              <div className="grid-2" style={{ marginBottom: 20 }}>
                {financials.map(f => {
                  const isUp = parseFloat(f.yoy) >= 0;
                  return (
                    <div key={f.label} style={{ background: "var(--bg3)", borderRadius: 10, padding: 16, border: "1px solid var(--border)" }}>
                      <div style={{ fontSize: 12, color: "var(--text2)", marginBottom: 6 }}>{f.label}</div>
                      <div className="mono" style={{ fontSize: 20, fontWeight: 700 }}>{parseFloat(f.value).toLocaleString()}</div>
                      <div className={`mono ${isUp ? "up" : "down"}`} style={{ fontSize: 12, marginTop: 4 }}>
                        {isUp ? "▲" : "▼"} {Math.abs(f.yoy)}% YoY
                      </div>
                      <div style={{ marginTop: 10 }}>
                        <LineChart data={generateChartData(12, f.value, 5)} height={50} showGrid={false} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ background: "var(--bg3)", borderRadius: 10, border: "1px solid var(--border)", overflow: "hidden" }}>
                <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)", fontFamily: "Syne", fontWeight: 600, fontSize: 13 }}>
                  Quarterly Snapshot (₹ Cr)
                </div>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                  <thead>
                    <tr style={{ background: "var(--bg2)" }}>
                      {["Quarter", "Revenue", "Net Profit", "EBITDA", "Margin"].map(h => (
                        <th key={h} style={{ padding: "10px 16px", textAlign: "left", color: "var(--text2)", fontWeight: 500 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {["Q4 FY25", "Q3 FY25", "Q2 FY25", "Q1 FY25"].map((q, i) => {
                      const rev = parseFloat((stock.revenue * rand(0.9, 1.1)).toFixed(0));
                      const profit = parseFloat((stock.netProfit * rand(0.85, 1.15)).toFixed(0));
                      const ebitda = parseFloat((stock.ebitda * rand(0.88, 1.12)).toFixed(0));
                      return (
                        <tr key={q} style={{ borderTop: "1px solid var(--border)" }}>
                          <td style={{ padding: "10px 16px", color: "var(--text2)" }}>{q}</td>
                          <td className="mono" style={{ padding: "10px 16px" }}>{rev.toLocaleString()}</td>
                          <td className="mono" style={{ padding: "10px 16px", color: profit > 0 ? "var(--green)" : "var(--red)" }}>{profit.toLocaleString()}</td>
                          <td className="mono" style={{ padding: "10px 16px" }}>{ebitda.toLocaleString()}</td>
                          <td className="mono" style={{ padding: "10px 16px", color: "var(--accent)" }}>{((profit / rev) * 100).toFixed(1)}%</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "technicals" && (
            <div>
              <div className="grid-3" style={{ marginBottom: 20 }}>
                {[
                  { label: "RSI (14)", value: parseFloat(rand(25, 75).toFixed(1)), good: v => v < 70 && v > 30 },
                  { label: "MACD", value: parseFloat(rand(-5, 5).toFixed(2)), good: v => v > 0 },
                  { label: "50D MA", value: parseFloat((stock.price * rand(0.95, 1.05)).toFixed(2)), good: v => v < stock.price },
                  { label: "200D MA", value: parseFloat((stock.price * rand(0.88, 1.08)).toFixed(2)), good: v => v < stock.price },
                  { label: "Beta", value: parseFloat(rand(0.5, 1.8).toFixed(2)), good: v => v < 1 },
                  { label: "ATR (14)", value: parseFloat(rand(5, 50).toFixed(2)), good: () => true },
                ].map(m => {
                  const isGood = m.good(m.value);
                  return (
                    <div key={m.label} style={{ background: "var(--bg3)", borderRadius: 10, padding: 14, border: "1px solid var(--border)" }}>
                      <div style={{ fontSize: 11, color: "var(--text2)", marginBottom: 6 }}>{m.label}</div>
                      <div className="mono" style={{ fontSize: 18, fontWeight: 600 }}>{m.value}</div>
                      <div style={{ marginTop: 6 }}>
                        <span className={`tag ${isGood ? "tag-green" : "tag-red"}`}>{isGood ? "Bullish" : "Bearish"}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={{ background: "var(--bg3)", borderRadius: 10, padding: 16, border: "1px solid var(--border)" }}>
                <div style={{ fontFamily: "Syne", fontWeight: 600, marginBottom: 12, fontSize: 13 }}>Price Chart with MA</div>
                <LineChart data={generateChartData(60, stock.price, 1.5)} height={150} />
              </div>
            </div>
          )}

          {tab === "news" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {news.map((n, i) => (
                <div key={i} style={{ background: "var(--bg3)", borderRadius: 10, padding: 16, border: "1px solid var(--border)", display: "flex", gap: 14, alignItems: "flex-start" }}>
                  <div style={{ fontSize: 20, marginTop: 2 }}>
                    {n.sentiment === "positive" ? "📈" : n.sentiment === "negative" ? "📉" : "📰"}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500, fontSize: 13, marginBottom: 6, lineHeight: 1.5 }}>{n.title}</div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <span style={{ fontSize: 11, color: "var(--text3)" }}>{n.source}</span>
                      <span style={{ fontSize: 11, color: "var(--text3)" }}>•</span>
                      <span style={{ fontSize: 11, color: "var(--text3)" }}>{n.time}</span>
                      <span className={`tag tag-${n.sentiment === "positive" ? "green" : n.sentiment === "negative" ? "red" : "blue"}`}>
                        {n.sentiment}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Screener ──────────────────────────────────────────────────────────────────
function Screener({ allStocks, onSelect }) {
  const [filters, setFilters] = useState({ minPe: "", maxPe: "", minRoe: "", sector: "", minMarketCap: "" });
  const [results, setResults] = useState(allStocks);

  const applyFilters = () => {
    let res = allStocks;
    if (filters.minPe) res = res.filter(s => s.pe >= parseFloat(filters.minPe));
    if (filters.maxPe) res = res.filter(s => s.pe <= parseFloat(filters.maxPe));
    if (filters.minRoe) res = res.filter(s => s.roe >= parseFloat(filters.minRoe));
    if (filters.sector) res = res.filter(s => s.sector.toLowerCase().includes(filters.sector.toLowerCase()));
    if (filters.minMarketCap) res = res.filter(s => s.marketCap >= parseFloat(filters.minMarketCap));
    setResults(res);
  };

  return (
    <div className="fade-in">
      <div className="syne" style={{ fontWeight: 700, fontSize: 20, marginBottom: 20 }}>Stock Screener</div>
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 12, marginBottom: 16 }}>
          {[
            { key: "minPe", label: "Min P/E" },
            { key: "maxPe", label: "Max P/E" },
            { key: "minRoe", label: "Min ROE (%)" },
            { key: "sector", label: "Sector" },
            { key: "minMarketCap", label: "Min Market Cap (B)" },
          ].map(f => (
            <div key={f.key}>
              <div style={{ fontSize: 11, color: "var(--text2)", marginBottom: 4 }}>{f.label}</div>
              <input className="input" style={{ width: "100%" }} value={filters[f.key]}
                onChange={e => setFilters(p => ({ ...p, [f.key]: e.target.value }))}
                placeholder={`Enter ${f.label}`} />
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-primary" onClick={applyFilters}>Apply Filters</button>
          <button className="btn btn-ghost" onClick={() => { setFilters({ minPe: "", maxPe: "", minRoe: "", sector: "", minMarketCap: "" }); setResults(allStocks); }}>Reset</button>
          <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--text2)", alignSelf: "center" }}>{results.length} results</span>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr", padding: "10px 16px", borderBottom: "1px solid var(--border)", gap: 12 }}>
          {["Stock", "Price", "P/E", "ROE", "Market Cap", "Change"].map(h => (
            <div key={h} style={{ fontSize: 11, color: "var(--text2)", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".5px" }}>{h}</div>
          ))}
        </div>
        {results.map(s => (
          <div key={s.symbol} onClick={() => onSelect(s)} style={{
            display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr",
            padding: "12px 16px", borderBottom: "1px solid var(--border)",
            cursor: "pointer", gap: 12, transition: "background .15s",
          }}
            onMouseEnter={e => e.currentTarget.style.background = "var(--bg3)"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          >
            <div>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{s.symbol.replace(".NS", "")}</div>
              <div style={{ fontSize: 11, color: "var(--text2)" }}>{s.sector}</div>
            </div>
            <div className="mono" style={{ fontSize: 13 }}>{s.currency}{s.price}</div>
            <div className="mono" style={{ fontSize: 13 }}>{s.pe}x</div>
            <div className="mono" style={{ fontSize: 13, color: s.roe > 15 ? "var(--green)" : "var(--text)" }}>{s.roe}%</div>
            <div className="mono" style={{ fontSize: 13 }}>{s.currency}{s.marketCap}B</div>
            <div className={`mono ${s.changePct >= 0 ? "up" : "down"}`} style={{ fontSize: 13 }}>
              {s.changePct >= 0 ? "+" : ""}{s.changePct}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Watchlist ─────────────────────────────────────────────────────────────────
function WatchlistView({ watchlist, allStocks, onSelect, onRemove }) {
  const stocks = allStocks.filter(s => watchlist.includes(s.symbol));
  return (
    <div className="fade-in">
      <div className="syne" style={{ fontWeight: 700, fontSize: 20, marginBottom: 20 }}>My Watchlist</div>
      {stocks.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: 48 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>⭐</div>
          <div style={{ color: "var(--text2)", fontSize: 14 }}>No stocks in your watchlist yet.</div>
          <div style={{ color: "var(--text3)", fontSize: 12, marginTop: 6 }}>Click the ☆ icon on any stock to add it.</div>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          {stocks.map(s => <StockRow key={s.symbol} stock={s} onClick={onSelect} isInWatchlist={true} onWatchlist={onRemove} />)}
        </div>
      )}
    </div>
  );
}

// ── Portfolio ─────────────────────────────────────────────────────────────────
function Portfolio({ allStocks, onSelect }) {
  const [holdings] = useState(() => {
    const sample = allStocks.slice(0, 5);
    return sample.map(s => ({
      ...s,
      qty: randInt(5, 100),
      avgCost: parseFloat((s.price * rand(0.8, 1.1)).toFixed(2)),
    }));
  });

  const totalValue = holdings.reduce((sum, h) => sum + h.price * h.qty, 0);
  const totalCost = holdings.reduce((sum, h) => sum + h.avgCost * h.qty, 0);
  const totalPnl = totalValue - totalCost;
  const totalPct = ((totalPnl / totalCost) * 100).toFixed(2);

  return (
    <div className="fade-in">
      <div className="syne" style={{ fontWeight: 700, fontSize: 20, marginBottom: 20 }}>Portfolio Tracker</div>
      <div className="grid-3" style={{ marginBottom: 20 }}>
        {[
          { label: "Total Value", value: `₹${totalValue.toFixed(0).toLocaleString()}`, color: "var(--text)" },
          { label: "Total P&L", value: `${totalPnl >= 0 ? "+" : ""}₹${totalPnl.toFixed(0).toLocaleString()}`, color: totalPnl >= 0 ? "var(--green)" : "var(--red)" },
          { label: "Returns", value: `${totalPct >= 0 ? "+" : ""}${totalPct}%`, color: totalPct >= 0 ? "var(--green)" : "var(--red)" },
        ].map(m => (
          <div key={m.label} className="card">
            <div style={{ fontSize: 12, color: "var(--text2)", marginBottom: 8 }}>{m.label}</div>
            <div className="mono syne" style={{ fontSize: 24, fontWeight: 700, color: m.color }}>{m.value}</div>
          </div>
        ))}
      </div>
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr", padding: "10px 16px", borderBottom: "1px solid var(--border)", gap: 12 }}>
          {["Stock", "Qty", "Avg Cost", "LTP", "Value", "P&L"].map(h => (
            <div key={h} style={{ fontSize: 11, color: "var(--text2)", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".5px" }}>{h}</div>
          ))}
        </div>
        {holdings.map(h => {
          const value = h.price * h.qty;
          const pnl = (h.price - h.avgCost) * h.qty;
          const pnlPct = ((pnl / (h.avgCost * h.qty)) * 100).toFixed(2);
          return (
            <div key={h.symbol} onClick={() => onSelect(h)} style={{
              display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr",
              padding: "12px 16px", borderBottom: "1px solid var(--border)",
              cursor: "pointer", gap: 12, transition: "background .15s",
            }}
              onMouseEnter={e => e.currentTarget.style.background = "var(--bg3)"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{h.symbol.replace(".NS", "")}</div>
                <div style={{ fontSize: 11, color: "var(--text2)" }}>{h.name}</div>
              </div>
              <div className="mono" style={{ fontSize: 13 }}>{h.qty}</div>
              <div className="mono" style={{ fontSize: 13 }}>{h.currency}{h.avgCost}</div>
              <div className="mono" style={{ fontSize: 13 }}>{h.currency}{h.price}</div>
              <div className="mono" style={{ fontSize: 13 }}>{h.currency}{value.toFixed(0)}</div>
              <div className={`mono ${pnl >= 0 ? "up" : "down"}`} style={{ fontSize: 13 }}>
                {pnl >= 0 ? "+" : ""}{pnlPct}%
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Comparison Tool ───────────────────────────────────────────────────────────
function ComparisonTool({ allStocks, onSelect }) {
  const [selected, setSelected] = useState(allStocks.slice(0, 3));
  const [search, setSearch] = useState("");
  const metrics = ["price", "pe", "roe", "roce", "debtEquity", "marketCap", "divYield", "changePct"];
  const metricLabels = { price: "Price", pe: "P/E", roe: "ROE %", roce: "ROCE %", debtEquity: "D/E Ratio", marketCap: "Mkt Cap (B)", divYield: "Div Yield %", changePct: "Change %" };

  const filtered = search ? allStocks.filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || s.symbol.toLowerCase().includes(search.toLowerCase())) : [];

  return (
    <div className="fade-in">
      <div className="syne" style={{ fontWeight: 700, fontSize: 20, marginBottom: 20 }}>Compare Stocks</div>
      <div style={{ display: "flex", gap: 10, marginBottom: 20, alignItems: "center" }}>
        <input className="input" placeholder="Search and add stock..." value={search}
          onChange={e => setSearch(e.target.value)} style={{ width: 240 }} />
        {filtered.slice(0, 5).map(s => (
          <button key={s.symbol} className="btn btn-ghost" style={{ fontSize: 12 }}
            onClick={() => { if (!selected.find(x => x.symbol === s.symbol)) setSelected(p => [...p, s].slice(0, 5)); setSearch(""); }}>
            + {s.symbol.replace(".NS", "")}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        {selected.map(s => (
          <div key={s.symbol} style={{
            background: "rgba(0,212,170,.1)", border: "1px solid rgba(0,212,170,.3)",
            borderRadius: 20, padding: "4px 12px", fontSize: 12, display: "flex", alignItems: "center", gap: 8,
          }}>
            {s.symbol.replace(".NS", "")}
            <span style={{ cursor: "pointer", color: "var(--text3)" }} onClick={() => setSelected(p => p.filter(x => x.symbol !== s.symbol))}>✕</span>
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "var(--bg3)", borderBottom: "1px solid var(--border)" }}>
              <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, color: "var(--text2)", fontWeight: 600 }}>Metric</th>
              {selected.map(s => (
                <th key={s.symbol} style={{ padding: "12px 16px", textAlign: "right", fontSize: 12, color: "var(--accent)", fontWeight: 700 }}>
                  {s.symbol.replace(".NS", "")}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {metrics.map(m => {
              const vals = selected.map(s => parseFloat(s[m]));
              const maxVal = Math.max(...vals);
              return (
                <tr key={m} style={{ borderBottom: "1px solid var(--border)" }}>
                  <td style={{ padding: "12px 16px", fontSize: 12, color: "var(--text2)", fontWeight: 500 }}>{metricLabels[m]}</td>
                  {selected.map(s => {
                    const v = parseFloat(s[m]);
                    const isBest = v === maxVal;
                    return (
                      <td key={s.symbol} className="mono" style={{
                        padding: "12px 16px", textAlign: "right", fontSize: 13,
                        color: isBest ? "var(--accent)" : "var(--text)", fontWeight: isBest ? 700 : 400,
                      }}>
                        {m === "changePct" ? `${v >= 0 ? "+" : ""}${v}%` : m === "price" ? `${s.currency}${v}` : v}
                        {isBest && <span style={{ fontSize: 9, marginLeft: 4, color: "var(--accent)" }}>★</span>}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: 20 }}>
        <div className="syne" style={{ fontWeight: 600, fontSize: 14, marginBottom: 12 }}>Performance Chart</div>
        <div className="card">
          {selected.map((s, i) => {
            const colors = ["var(--accent)", "var(--accent2)", "var(--yellow)", "var(--purple)", "var(--red)"];
            const data = generateChartData(30, s.price, 1.5);
            return (
              <div key={s.symbol} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                <div style={{ width: 80, fontSize: 12, color: colors[i], fontWeight: 600 }}>{s.symbol.replace(".NS", "")}</div>
                <div style={{ flex: 1 }}><Sparkline data={data} color={colors[i]} width={300} height={30} /></div>
                <div className={`mono ${s.changePct >= 0 ? "up" : "down"}`} style={{ fontSize: 12, width: 60, textAlign: "right" }}>
                  {s.changePct >= 0 ? "+" : ""}{s.changePct}%
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function FinVision() {
  const [page, setPage] = useState("dashboard");
  const [selectedStock, setSelectedStock] = useState(null);
  const [watchlist, setWatchlist] = useState(["RELIANCE.NS", "TCS.NS", "AAPL"]);
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  const allStocks = [
    ...INDIAN_STOCKS.map(s => generateStockData(s.symbol, s.name, s.sector, true)),
    ...US_STOCKS.map(s => generateStockData(s.symbol, s.name, s.sector, false)),
  ];

  const [marketData, setMarketData] = useState(allStocks);

  // Simulate live price updates
  useEffect(() => {
    const interval = setInterval(() => {
      setMarketData(prev => prev.map(s => ({
        ...s,
        price: parseFloat((s.price * (1 + rand(-0.003, 0.003))).toFixed(2)),
        changePct: parseFloat((s.changePct + rand(-0.05, 0.05)).toFixed(2)),
      })));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (search.length > 1) {
      setSearchResults(marketData.filter(s =>
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.symbol.toLowerCase().includes(search.toLowerCase())
      ).slice(0, 6));
    } else setSearchResults([]);
  }, [search, marketData]);

  const toggleWatchlist = (stock) => {
    setWatchlist(prev =>
      prev.includes(stock.symbol) ? prev.filter(s => s !== stock.symbol) : [...prev, stock.symbol]
    );
  };

  const navItems = [
    { id: "dashboard", icon: "⬛", label: "Dashboard" },
    { id: "markets", icon: "📈", label: "Markets" },
    { id: "screener", icon: "🔍", label: "Screener" },
    { id: "compare", icon: "⚖️", label: "Compare" },
    { id: "watchlist", icon: "⭐", label: "Watchlist" },
    { id: "portfolio", icon: "💼", label: "Portfolio" },
    { id: "macro", icon: "🌐", label: "Macro" },
  ];

  const gainers = [...marketData].sort((a, b) => b.changePct - a.changePct).slice(0, 5);
  const losers = [...marketData].sort((a, b) => a.changePct - b.changePct).slice(0, 5);

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      {/* Sidebar */}
      <div style={{
        width: 200, background: "var(--bg2)", borderRight: "1px solid var(--border)",
        display: "flex", flexDirection: "column", padding: "16px 10px",
        flexShrink: 0,
      }}>
        <div style={{ padding: "4px 6px 20px", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 30, height: 30, borderRadius: 8, background: "var(--accent)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: "Syne", fontWeight: 800, fontSize: 14, color: "#000",
          }}>F</div>
          <div className="syne" style={{ fontWeight: 800, fontSize: 16, color: "var(--text)" }}>FinVision</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1 }}>
          {navItems.map(n => (
            <button key={n.id} className={`sidebar-item ${page === n.id ? "active" : ""}`}
              onClick={() => setPage(n.id)}>
              <span style={{ fontSize: 15 }}>{n.icon}</span>
              <span>{n.label}</span>
            </button>
          ))}
        </div>
        <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12, marginTop: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px" }}>
            <div style={{
              width: 28, height: 28, borderRadius: "50%", background: "var(--accent2)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: "Syne", fontWeight: 700, fontSize: 12, color: "#fff",
            }}>U</div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600 }}>Trader</div>
              <div style={{ fontSize: 10, color: "var(--text2)" }}>Pro Plan</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Top Bar */}
        <div style={{
          height: 56, background: "var(--bg2)", borderBottom: "1px solid var(--border)",
          display: "flex", alignItems: "center", padding: "0 20px", gap: 16, flexShrink: 0,
        }}>
          <div style={{ position: "relative", flex: 1, maxWidth: 400 }}>
            <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text3)", fontSize: 14 }}>🔍</span>
            <input className="input" placeholder="Search stocks, indices..." value={search}
              onChange={e => setSearch(e.target.value)} style={{ width: "100%", paddingLeft: 34 }} />
            {searchResults.length > 0 && (
              <div style={{
                position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0,
                background: "var(--bg3)", border: "1px solid var(--border2)", borderRadius: 10,
                zIndex: 50, overflow: "hidden",
              }}>
                {searchResults.map(s => (
                  <div key={s.symbol} onClick={() => { setSelectedStock(s); setSearch(""); setSearchResults([]); }}
                    style={{ padding: "10px 14px", display: "flex", justifyContent: "space-between", cursor: "pointer", borderBottom: "1px solid var(--border)" }}
                    onMouseEnter={e => e.currentTarget.style.background = "var(--bg2)"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                  >
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{s.symbol.replace(".NS", "")}</div>
                      <div style={{ fontSize: 11, color: "var(--text2)" }}>{s.name}</div>
                    </div>
                    <div className={`mono ${s.changePct >= 0 ? "up" : "down"}`} style={{ fontSize: 13, alignSelf: "center" }}>
                      {s.currency}{s.price}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--green)", boxShadow: "0 0 6px var(--green)" }} />
            <span style={{ fontSize: 12, color: "var(--text2)" }}>Live</span>
          </div>
          <div style={{ fontSize: 12, color: "var(--text2)", fontFamily: "DM Mono" }}>
            {new Date().toLocaleTimeString()}
          </div>
        </div>

        {/* Page Content */}
        <div style={{ flex: 1, overflow: "auto", padding: 20 }}>
          {page === "dashboard" && (
            <div className="fade-in">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                <div className="syne" style={{ fontWeight: 700, fontSize: 20 }}>Market Overview</div>
                <div className="tag tag-green">Market Open</div>
              </div>

              {/* Indices */}
              <div className="grid-3" style={{ marginBottom: 20 }}>
                {INDICES.slice(0, 6).map(idx => <IndexCard key={idx.symbol} index={idx} />)}
              </div>

              {/* Gainers & Losers */}
              <div className="grid-2" style={{ marginBottom: 20 }}>
                <div className="card" style={{ padding: 0 }}>
                  <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 8 }}>
                    <span>📈</span>
                    <span className="syne" style={{ fontWeight: 700, fontSize: 13, color: "var(--green)" }}>Top Gainers</span>
                  </div>
                  {gainers.map(s => (
                    <div key={s.symbol} onClick={() => setSelectedStock(s)} style={{
                      display: "flex", justifyContent: "space-between", padding: "10px 16px",
                      borderBottom: "1px solid var(--border)", cursor: "pointer", transition: "background .15s",
                    }}
                      onMouseEnter={e => e.currentTarget.style.background = "var(--bg3)"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    >
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{s.symbol.replace(".NS", "")}</div>
                        <div style={{ fontSize: 11, color: "var(--text2)" }}>{s.name}</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div className="mono" style={{ fontSize: 13 }}>{s.currency}{s.price}</div>
                        <div className="mono up" style={{ fontSize: 12 }}>+{s.changePct}%</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="card" style={{ padding: 0 }}>
                  <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 8 }}>
                    <span>📉</span>
                    <span className="syne" style={{ fontWeight: 700, fontSize: 13, color: "var(--red)" }}>Top Losers</span>
                  </div>
                  {losers.map(s => (
                    <div key={s.symbol} onClick={() => setSelectedStock(s)} style={{
                      display: "flex", justifyContent: "space-between", padding: "10px 16px",
                      borderBottom: "1px solid var(--border)", cursor: "pointer", transition: "background .15s",
                    }}
                      onMouseEnter={e => e.currentTarget.style.background = "var(--bg3)"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    >
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{s.symbol.replace(".NS", "")}</div>
                        <div style={{ fontSize: 11, color: "var(--text2)" }}>{s.name}</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div className="mono" style={{ fontSize: 13 }}>{s.currency}{s.price}</div>
                        <div className="mono down" style={{ fontSize: 12 }}>{s.changePct}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sector Heatmap */}
              <div className="card">
                <div className="syne" style={{ fontWeight: 700, fontSize: 14, marginBottom: 14 }}>Sector Heatmap</div>
                <SectorHeatmap />
              </div>
            </div>
          )}

          {page === "markets" && (
            <div className="fade-in">
              <div className="syne" style={{ fontWeight: 700, fontSize: 20, marginBottom: 20 }}>All Markets</div>
              <div className="card" style={{ padding: 0, overflow: "hidden" }}>
                <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 80px 32px", padding: "10px 16px", borderBottom: "1px solid var(--border)", gap: 12 }}>
                  {["Stock", "Price", "Change", "Volume", "7D Chart", "Watch"].map(h => (
                    <div key={h} style={{ fontSize: 11, color: "var(--text2)", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".5px" }}>{h}</div>
                  ))}
                </div>
                {marketData.map(s => (
                  <StockRow key={s.symbol} stock={s} onClick={setSelectedStock}
                    isInWatchlist={watchlist.includes(s.symbol)} onWatchlist={toggleWatchlist} />
                ))}
              </div>
            </div>
          )}

          {page === "screener" && <Screener allStocks={marketData} onSelect={setSelectedStock} />}
          {page === "compare" && <ComparisonTool allStocks={marketData} onSelect={setSelectedStock} />}
          {page === "watchlist" && <WatchlistView watchlist={watchlist} allStocks={marketData} onSelect={setSelectedStock} onRemove={toggleWatchlist} />}
          {page === "portfolio" && <Portfolio allStocks={marketData} onSelect={setSelectedStock} />}

          {page === "macro" && (
            <div className="fade-in">
              <div className="syne" style={{ fontWeight: 700, fontSize: 20, marginBottom: 20 }}>Global Macro Dashboard</div>
              <div className="grid-4" style={{ marginBottom: 20 }}>
                {[
                  { label: "US CPI (YoY)", value: "3.2%", change: "-0.1%", icon: "📊" },
                  { label: "Fed Rate", value: "5.25%", change: "0%", icon: "🏦" },
                  { label: "India Repo Rate", value: "6.5%", change: "0%", icon: "🇮🇳" },
                  { label: "Crude Oil (WTI)", value: "$82.4", change: "+1.2%", icon: "🛢️" },
                  { label: "Gold", value: "$2,340", change: "+0.4%", icon: "🥇" },
                  { label: "USD/INR", value: "83.42", change: "+0.1%", icon: "💱" },
                  { label: "10Y US Treasury", value: "4.28%", change: "+0.05%", icon: "📈" },
                  { label: "VIX", value: "14.8", change: "-2.1%", icon: "⚡" },
                ].map(m => (
                  <div key={m.label} className="card">
                    <div style={{ fontSize: 20, marginBottom: 8 }}>{m.icon}</div>
                    <div style={{ fontSize: 11, color: "var(--text2)", marginBottom: 4 }}>{m.label}</div>
                    <div className="mono syne" style={{ fontSize: 20, fontWeight: 700 }}>{m.value}</div>
                    <div className={`mono ${m.change.startsWith("+") ? "up" : m.change.startsWith("-") ? "down" : ""}`} style={{ fontSize: 12, marginTop: 4 }}>
                      {m.change}
                    </div>
                    <div style={{ marginTop: 10 }}>
                      <LineChart data={generateChartData(20, parseFloat(m.value.replace(/[^0-9.]/g, "")), 1)} height={40} showGrid={false} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="card">
                <div className="syne" style={{ fontWeight: 700, fontSize: 14, marginBottom: 14 }}>Global Sector Heatmap</div>
                <SectorHeatmap />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Stock Detail Modal */}
      {selectedStock && (
        <StockDetail stock={selectedStock} onClose={() => setSelectedStock(null)} />
      )}
    </div>
  );
}
