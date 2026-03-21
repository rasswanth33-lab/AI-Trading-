import { formatPercent, formatPrice } from '../lib/formatters.js';

export function MarketTable({ assets }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800">
      <table className="min-w-full divide-y divide-slate-800 text-sm">
        <thead className="bg-slate-950/80 text-left text-slate-400">
          <tr>
            <th className="px-4 py-3">Asset</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Price</th>
            <th className="px-4 py-3">24H</th>
            <th className="px-4 py-3">RSI</th>
            <th className="px-4 py-3">Trend</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800 bg-slate-900/40">
          {assets.map((asset) => (
            <tr key={asset.asset}>
              <td className="px-4 py-3 font-medium text-white">{asset.label}</td>
              <td className="px-4 py-3 text-slate-400">{asset.category}</td>
              <td className="px-4 py-3 text-slate-200">{formatPrice(asset.price)}</td>
              <td className={`px-4 py-3 ${asset.change24h >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {formatPercent(asset.change24h)}
              </td>
              <td className="px-4 py-3 text-slate-300">{asset.rsi}</td>
              <td className="px-4 py-3 capitalize text-slate-300">{asset.trend}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
