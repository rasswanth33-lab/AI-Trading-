import { useEffect, useRef, useState } from 'react';

export function TradingViewWidget() {
  const containerRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol: 'BINANCE:BTCUSDT',
      interval: '60',
      timezone: 'Etc/UTC',
      theme: 'dark',
      style: '1',
      locale: 'en',
      allow_symbol_change: true,
      support_host: 'https://www.tradingview.com',
    });

    script.onerror = () => setFailed(true);
    containerRef.current?.appendChild(script);

    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, []);

  if (failed) {
    return (
      <div className="flex h-[420px] items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-slate-950/60 text-sm text-slate-400">
        TradingView widget could not load in this environment. Connect to the internet or deploy the frontend to enable live charts.
      </div>
    );
  }

  return (
    <div className="h-[420px] overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/70">
      <div className="tradingview-widget-container h-full" ref={containerRef}>
        <div className="tradingview-widget-container__widget h-full" />
      </div>
    </div>
  );
}
