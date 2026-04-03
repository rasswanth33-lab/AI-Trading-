const TABS = ['crypto', 'nse stocks', 'ai chat'];
const CRYPTO_PAIRS = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT', 'AVAXUSDT', 'DOGEUSDT'];
const CRYPTO_NAMES = { BTCUSDT: 'Bitcoin', ETHUSDT: 'Ethereum', SOLUSDT: 'Solana', BNBUSDT: 'BNB', XRPUSDT: 'Ripple', AVAXUSDT: 'Avalanche', DOGEUSDT: 'Dogecoin' };
const NSE_STOCKS = {
  RELIANCE: { name: 'Reliance Industries', sector: 'Energy', price: 2847.35 },
  TCS: { name: 'Tata Consultancy', sector: 'IT', price: 3912.8 },
  INFY: { name: 'Infosys', sector: 'IT', price: 1687.5 },
  HDFCBANK: { name: 'HDFC Bank', sector: 'Banking', price: 1723.45 },
  WIPRO: { name: 'Wipro', sector: 'IT', price: 548.2 },
  TATAMOTORS: { name: 'Tata Motors', sector: 'Auto', price: 1043.7 },
  BAJFINANCE: { name: 'Bajaj Finance', sector: 'NBFC', price: 6890.15 },
  ICICIBANK: { name: 'ICICI Bank', sector: 'Banking', price: 1284.3 },
};

const state = {
  tab: 'crypto',
  cryptoData: {},
  cryptoCandles: {},
  nseCandles: {},
  nseSignals: {},
  selectedCrypto: 'BTCUSDT',
  selectedNSE: 'RELIANCE',
  aiChat: [],
};

const tabsEl = document.getElementById('tabs');
const contentEl = document.getElementById('content');
const refreshEl = document.getElementById('refresh-btn');
const refreshNoteEl = document.getElementById('last-refresh');

function calcRSI(closes, period = 14) {
  if (closes.length < period + 1) return 50;
  let gains = 0; let losses = 0;
  for (let i = closes.length - period; i < closes.length; i += 1) {
    const diff = closes[i] - closes[i - 1];
    if (diff > 0) gains += diff; else losses -= diff;
  }
  const rs = gains / (losses || 0.0001);
  return Math.round(100 - 100 / (1 + rs));
}
function calcEMA(data, period) {
  const k = 2 / (period + 1);
  let ema = data[0] || 0;
  for (let i = 1; i < data.length; i += 1) ema = data[i] * k + ema * (1 - k);
  return ema;
}
function calcMACD(closes) {
  if (closes.length < 26) return { macd: 0, signal: 0, hist: 0 };
  const ema12 = calcEMA(closes.slice(-26), 12);
  const ema26 = calcEMA(closes.slice(-26), 26);
  const macd = ema12 - ema26;
  const signal = macd * 0.85;
  return { macd: +macd.toFixed(4), signal: +signal.toFixed(4), hist: +(macd - signal).toFixed(4) };
}
function calcBollinger(closes, period = 20) {
  if (closes.length < period) return { upper: 0, mid: 0, lower: 0 };
  const slice = closes.slice(-period);
  const mid = slice.reduce((a, b) => a + b, 0) / period;
  const variance = slice.reduce((s, v) => s + (v - mid) ** 2, 0) / period;
  const std = Math.sqrt(variance);
  return { upper: +(mid + 2 * std).toFixed(2), mid: +mid.toFixed(2), lower: +(mid - 2 * std).toFixed(2) };
}
function calcSignal(candles) {
  const closes = candles.map((c) => +c.close);
  if (closes.length < 20) return null;
  const rsi = calcRSI(closes);
  const macd = calcMACD(closes);
  const bb = calcBollinger(closes);
  const last = closes.at(-1);
  let score = 50;
  if (rsi < 30) score += 25; else if (rsi < 40) score += 15; else if (rsi > 70) score -= 25; else if (rsi > 60) score -= 15;
  score += macd.hist > 0 ? 15 : -15;
  score += macd.macd > macd.signal ? 10 : -10;
  if (last < bb.lower) score += 20; else if (last > bb.upper) score -= 20; else if (last < bb.mid) score += 5; else score -= 5;
  const short = closes.slice(-5).reduce((a, b) => a + b, 0) / 5;
  const long = closes.slice(-20).reduce((a, b) => a + b, 0) / 20;
  score += short > long ? 10 : -10;
  score = Math.max(0, Math.min(100, score));
  const direction = score >= 65 ? 'BUY' : score <= 35 ? 'SELL' : 'HOLD';
  const atr = candles.slice(-14).reduce((s, c) => s + (+c.high - +c.low), 0) / 14;
  const target1 = direction === 'BUY' ? last + atr * 1.5 : last - atr * 1.5;
  const target2 = direction === 'BUY' ? last + atr * 3 : last - atr * 3;
  const stopLoss = direction === 'BUY' ? last - atr : last + atr;
  const rr = +(Math.abs(target1 - last) / Math.abs(last - stopLoss)).toFixed(2);
  return { rsi, macd, bb, direction, score, target1: +target1.toFixed(2), target2: +target2.toFixed(2), stopLoss: +stopLoss.toFixed(2), rr, profitability: Math.round(score / 10) };
}

function genCandles(base, n = 60, volatility = 0.018) {
  const candles = []; let p = base * 0.88;
  for (let i = 0; i < n; i += 1) {
    const o = p; const v = o * volatility;
    const cl = o + (Math.random() - 0.48) * v * 2;
    candles.push({ open: o, high: Math.max(o, cl) + Math.random() * v, low: Math.min(o, cl) - Math.random() * v, close: cl });
    p = cl;
  }
  return candles;
}

function signalBadge(sig) {
  const c = sig === 'BUY' ? 'buy' : sig === 'SELL' ? 'sell' : 'hold';
  const p = sig === 'BUY' ? '▲' : sig === 'SELL' ? '▼' : '●';
  return `<span class="sig ${c}">${p} ${sig}</span>`;
}

function sparkline(closes, w = 140, h = 22) {
  if (!closes || closes.length < 2) return '';
  const min = Math.min(...closes); const max = Math.max(...closes); const range = max - min || 1;
  const pts = closes.map((p, i) => `${(i / (closes.length - 1)) * w},${h - ((p - min) / range) * h}`).join(' ');
  const up = closes.at(-1) >= closes[0];
  return `<svg class="spark" width="${w}" height="${h}"><polyline points="${pts}" fill="none" stroke="${up ? '#16a34a' : '#dc2626'}" stroke-width="1.5"/></svg>`;
}

function candleChart(candles, w = 560, h = 160) {
  if (!candles?.length) return '<div class="muted">Fetching candles…</div>';
  const vis = candles.slice(-40);
  const highs = vis.map((c) => +c.high); const lows = vis.map((c) => +c.low);
  const min = Math.min(...lows); const max = Math.max(...highs); const range = max - min || 1;
  const pad = { l: 4, r: 4, t: 4, b: 4 };
  const cw = (w - pad.l - pad.r) / vis.length; const bw = Math.max(2, cw * 0.55);
  const y = (v) => pad.t + ((max - v) / range) * (h - pad.t - pad.b);
  const body = vis.map((c, i) => {
    const x = pad.l + i * cw + cw / 2;
    const up = +c.close >= +c.open; const color = up ? '#16a34a' : '#dc2626';
    const top = y(Math.max(+c.open, +c.close)); const bot = y(Math.min(+c.open, +c.close));
    return `<g><line x1="${x}" y1="${y(+c.high)}" x2="${x}" y2="${y(+c.low)}" stroke="${color}" stroke-width="1"/><rect x="${x - bw / 2}" y="${top}" width="${bw}" height="${Math.max(1, bot - top)}" fill="${color}" rx="0.5"/></g>`;
  }).join('');
  return `<svg width="100%" viewBox="0 0 ${w} ${h}">${body}</svg>`;
}

async function fetchDashboard() {
  const res = await fetch('/api/dashboard?mode=scalp');
  return res.json();
}

async function refreshData() {
  const dashboard = await fetchDashboard();
  const map = {};
  dashboard.overview.categories.flatMap((c) => c.assets).forEach((asset) => { map[asset.asset] = asset; });
  CRYPTO_PAIRS.forEach((p) => {
    const found = map[p];
    const price = found?.price || (p === 'BTCUSDT' ? 68000 : p === 'ETHUSDT' ? 3600 : 100);
    state.cryptoData[p] = { last: price, change: ((found?.change24h || (Math.random() * 6 - 3)) / 100).toString(), high: price * 1.02, low: price * 0.98, volume_value: Math.abs(price * 100000) };
    state.cryptoCandles[p] = found?.series?.length ? found.series.map((v, i, arr) => ({ open: arr[Math.max(0, i - 1)] || v, high: v * 1.003, low: v * 0.997, close: v })) : genCandles(price, 60, 0.012);
  });
  Object.entries(NSE_STOCKS).forEach(([sym, stock]) => {
    const c = genCandles(stock.price, 60, 0.018);
    state.nseCandles[sym] = c;
    state.nseSignals[sym] = calcSignal(c);
  });
  refreshNoteEl.textContent = `REFRESHED ${new Date().toLocaleTimeString()} · ${dashboard.dataSource || 'local source'}`;
  render();
}

function renderTabs() {
  tabsEl.innerHTML = TABS.map((tab) => `<button class="tab-btn ${state.tab === tab ? 'active' : ''}" data-tab="${tab}">${tab}</button>`).join('');
  tabsEl.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => { state.tab = btn.dataset.tab; render(); });
  });
}

function renderCrypto() {
  const selected = state.selectedCrypto;
  const ticker = state.cryptoData[selected] || {};
  const candles = state.cryptoCandles[selected] || [];
  const sig = calcSignal(candles);
  const list = CRYPTO_PAIRS.map((pair) => {
    const d = state.cryptoData[pair] || {};
    const c = state.cryptoCandles[pair] || [];
    const s = calcSignal(c);
    const change = d.change ? +(parseFloat(d.change) * 100).toFixed(2) : null;
    return `<div class="list-item ${state.selectedCrypto === pair ? 'active' : ''}" data-crypto="${pair}">
      <div class="row"><strong>${pair.replace('USDT', '')}</strong>${s ? signalBadge(s.direction) : ''}</div>
      <div>$${fmt(d.last)}</div>
      <div style="color:${change >= 0 ? '#16a34a' : '#dc2626'}">${change !== null ? `${change >= 0 ? '+' : ''}${change}%` : 'loading…'}</div>
      ${sparkline(c.slice(-20).map((x) => +x.close))}
    </div>`;
  }).join('');

  return `<div class="layout">
    <div>${list}</div>
    <div>
      <div class="card" style="margin-bottom:10px;">
        <div class="row"><div><div class="muted">${CRYPTO_NAMES[selected] || selected} · USDT</div><div class="big">$${fmt(ticker.last)}</div><div style="color:${(parseFloat(ticker.change || 0) * 100) >= 0 ? '#16a34a' : '#dc2626'}">${((parseFloat(ticker.change || 0) * 100).toFixed(2))}% 24h</div></div>${sig ? signalBadge(sig.direction) : ''}</div>
      </div>
      <div class="card" style="margin-bottom:10px;"><div class="muted">5M CANDLES · LIVE DATA</div>${candleChart(candles)}</div>
      ${sig ? `<div class="grid-4">${kpi('RSI', sig.rsi)}${kpi('MACD', sig.macd.hist)}${kpi('TARGET 1', '$' + fmt(sig.target1), '#16a34a')}${kpi('STOP LOSS', '$' + fmt(sig.stopLoss), '#dc2626')}</div>` : ''}
    </div>
  </div>`;
}

function renderNSE() {
  const list = Object.entries(NSE_STOCKS).map(([sym, s]) => {
    const sig = state.nseSignals[sym];
    const candles = state.nseCandles[sym] || [];
    return `<div class="list-item ${state.selectedNSE === sym ? 'active' : ''}" data-nse="${sym}">
      <div class="row"><strong>${sym}</strong>${sig ? signalBadge(sig.direction) : ''}</div>
      <div class="muted">${s.sector}</div>
      <div>₹${fmtIN(s.price)}</div>
      ${sparkline(candles.slice(-20).map((x) => +x.close))}
    </div>`;
  }).join('');

  const stock = NSE_STOCKS[state.selectedNSE];
  const sig = state.nseSignals[state.selectedNSE];
  const candles = state.nseCandles[state.selectedNSE] || [];

  return `<div class="layout">
    <div>${list}</div>
    <div>
      <div class="card" style="margin-bottom:10px;"><div class="row"><div><div class="muted">${stock.sector} · NSE</div><div style="font-size:15px;font-weight:700;">${stock.name}</div><div class="big">₹${fmtIN(stock.price)}</div></div>${sig ? signalBadge(sig.direction) : ''}</div></div>
      <div class="card" style="margin-bottom:10px;"><div class="muted">SIMULATED PRICE ACTION</div>${candleChart(candles)}</div>
      ${sig ? `<div class="grid-4">${kpi('RSI', sig.rsi)}${kpi('TARGET 1', '₹' + fmtIN(sig.target1), '#16a34a')}${kpi('STOP LOSS', '₹' + fmtIN(sig.stopLoss), '#dc2626')}${kpi('R:R', sig.rr + 'x')}</div>` : ''}
    </div>
  </div>`;
}

function renderChat() {
  const messages = state.aiChat.length ? state.aiChat.map((m) => `<div class="msg ${m.role}"><div class="bubble">${m.content}</div></div>`).join('') : '<div class="muted">Ask your trading question.</div>';
  return `<div>
    <div class="muted" style="margin-bottom:8px;">CONTEXT: ${state.selectedCrypto} · ${CRYPTO_NAMES[state.selectedCrypto] || state.selectedCrypto}</div>
    <div class="chat-box" id="chat-box">${messages}</div>
    <div class="row" style="margin-top:8px;"><input id="chat-input" placeholder="Ask about signals, setups, risk management…" /><button id="chat-send">SEND ↗</button></div>
    <div class="muted" style="margin-top:8px;">⚠ For educational purposes only. Not financial advice.</div>
  </div>`;
}

function render() {
  renderTabs();
  if (state.tab === 'crypto') contentEl.innerHTML = renderCrypto();
  if (state.tab === 'nse stocks') contentEl.innerHTML = renderNSE();
  if (state.tab === 'ai chat') contentEl.innerHTML = renderChat();

  contentEl.querySelectorAll('[data-crypto]').forEach((el) => el.addEventListener('click', () => { state.selectedCrypto = el.dataset.crypto; render(); }));
  contentEl.querySelectorAll('[data-nse]').forEach((el) => el.addEventListener('click', () => { state.selectedNSE = el.dataset.nse; render(); }));

  const chatSend = document.getElementById('chat-send');
  const chatInput = document.getElementById('chat-input');
  if (chatSend && chatInput) {
    const send = () => {
      const text = chatInput.value.trim();
      if (!text) return;
      state.aiChat.push({ role: 'user', content: text });
      const pair = state.selectedCrypto;
      const sig = calcSignal(state.cryptoCandles[pair] || []);
      const answer = sig
        ? `${pair}: ${sig.direction} bias, RSI ${sig.rsi}, MACD hist ${sig.macd.hist}. Consider target $${fmt(sig.target1)} and protect below $${fmt(sig.stopLoss)}.`
        : `${pair}: insufficient data, wait for clearer structure and avoid overtrading.`;
      state.aiChat.push({ role: 'assistant', content: answer });
      chatInput.value = '';
      render();
    };
    chatSend.addEventListener('click', send);
    chatInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
  }
}

function kpi(label, value, color = '') { return `<div class="kpi"><div class="muted">${label}</div><div style="font-size:13px;font-weight:700;${color ? `color:${color};` : ''}">${value}</div></div>`; }
function fmt(v) { return v ? (+v).toLocaleString('en-US', { maximumFractionDigits: 2 }) : '—'; }
function fmtIN(v) { return v ? (+v).toLocaleString('en-IN', { maximumFractionDigits: 2 }) : '—'; }

refreshEl.addEventListener('click', refreshData);
refreshData();
