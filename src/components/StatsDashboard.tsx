import React from 'react';
import { Site, InventoryItem } from '../types';
import { 
  Radio,
  Zap,
  Network,
  Database,
  Cpu,
  Tv,
  Layers
} from 'lucide-react';

interface StatsDashboardProps {
  sites: Site[];
  inventory: InventoryItem[];
}

export const StatsDashboard: React.FC<StatsDashboardProps> = ({ sites, inventory }) => {
  const totalItemsCount = inventory.reduce((acc, item) => acc + item.quantity, 0);

  // Category definitions and icons
  const categories = [
    { name: '4G', label: '4G LTE Network', icon: Radio, barColor: 'bg-blue-600', textColor: 'text-blue-700 dark:text-blue-400', badgeBg: 'bg-blue-50/70 border-blue-150 dark:bg-blue-950/25 dark:border-blue-900/50' },
    { name: '3G', label: '3G Network', icon: Tv, barColor: 'bg-cyan-600', textColor: 'text-cyan-700 dark:text-cyan-400', badgeBg: 'bg-cyan-50/70 border-cyan-150 dark:bg-cyan-950/25 dark:border-cyan-900/50' },
    { name: '2G', label: '2G GSM Network', icon: Radio, barColor: 'bg-indigo-600', textColor: 'text-indigo-700 dark:text-indigo-400', badgeBg: 'bg-indigo-50/70 border-indigo-150 dark:bg-indigo-950/25 dark:border-indigo-900/50' },
    { name: 'INFRA', label: 'Infrastructure & Power', icon: Zap, barColor: 'bg-amber-600', textColor: 'text-amber-700 dark:text-amber-400', badgeBg: 'bg-amber-50/70 border-amber-150 dark:bg-amber-950/25 dark:border-amber-900/50' },
    { name: 'OFC', label: 'Fiber Optic Cable', icon: Network, barColor: 'bg-emerald-600', textColor: 'text-emerald-700 dark:text-emerald-400', badgeBg: 'bg-emerald-50/70 border-emerald-150 dark:bg-emerald-950/25 dark:border-emerald-900/50' },
    { name: 'OLT', label: 'GPON OLT Terminal', icon: Database, barColor: 'bg-purple-600', textColor: 'text-purple-700 dark:text-purple-400', badgeBg: 'bg-purple-50/70 border-purple-150 dark:bg-purple-950/25 dark:border-purple-900/50' },
    { name: 'MAAN', label: 'Metro SDH Transport', icon: Cpu, barColor: 'bg-rose-600', textColor: 'text-rose-700 dark:text-rose-400', badgeBg: 'bg-rose-50/70 border-rose-150 dark:bg-rose-950/25 dark:border-rose-900/50' },
  ] as const;

  const categoryStats = categories.map((cat) => {
    const catItems = inventory.filter((item) => (item.category || 'INFRA') === cat.name);
    const count = catItems.reduce((acc, item) => acc + item.quantity, 0);
    const pct = totalItemsCount > 0 ? Math.round((count / totalItemsCount) * 100) : 0;

    const working = catItems.filter((i) => i.status === 'Working').reduce((acc, i) => acc + i.quantity, 0);
    const ace9 = catItems.filter((i) => i.status === 'Ace9 Submitted').reduce((acc, i) => acc + i.quantity, 0);
    const scrapped = catItems.filter((i) => i.status === 'Scrapped').reduce((acc, i) => acc + i.quantity, 0);

    return {
      ...cat,
      count,
      pct,
      working,
      ace9,
      scrapped,
    };
  });

  return (
    <div className="space-y-3 mb-6" id="stats-dashboard-container">
      {/* Dashboard Section Title */}
      <div className="flex items-center gap-2 px-1">
        <Layers className="h-4.5 w-4.5 text-indigo-500" />
        <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-500 dark:text-slate-400">
          Sub-Division Category Breakdown ({categories.length} System Classes)
        </h2>
      </div>

      {/* Main Grid of Category Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {categoryStats.map((cat) => {
          const CategoryIcon = cat.icon;
          return (
            <div
              key={cat.name}
              id={`stat-category-${cat.name.toLowerCase()}`}
              className={`flex flex-col justify-between p-4 rounded-xl border bg-white ${cat.badgeBg} shadow-xs transition-all duration-200 hover:shadow-md hover:scale-[1.02]`}
            >
              <div>
                {/* Header icon + Label */}
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-xs font-extrabold tracking-wider uppercase ${cat.textColor}`}>
                    {cat.name}
                  </span>
                  <CategoryIcon className={`h-4.5 w-4.5 ${cat.textColor}`} />
                </div>

                <p className="text-[9px] text-slate-400 font-semibold mb-2 truncate" title={cat.label}>
                  {cat.label}
                </p>

                {/* Equipment count and percentage */}
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-extrabold text-slate-900 dark:text-white leading-none">
                    {cat.count}
                  </span>
                  <span className="text-[10px] text-slate-500 font-bold">
                    ({cat.pct}%)
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-200/60 dark:bg-slate-750 h-1.5 rounded-full mt-2.5 overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${cat.barColor} transition-all duration-500`}
                    style={{ width: `${cat.pct}%` }}
                  />
                </div>
              </div>

              {/* Status Breakdown counters */}
              <div className="mt-4 pt-3 border-t border-slate-200/50 dark:border-slate-700/40 flex items-center justify-between text-[10px] font-extrabold">
                <span className="text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20 px-1.5 py-0.5 rounded-md" title="Working / Active">
                  W: {cat.working}
                </span>
                <span className="text-amber-600 dark:text-amber-400 bg-amber-50/50 dark:bg-amber-950/20 px-1.5 py-0.5 rounded-md" title="Ace9 Submitted">
                  A: {cat.ace9}
                </span>
                <span className="text-rose-600 dark:text-rose-400 bg-rose-50/50 dark:bg-rose-950/20 px-1.5 py-0.5 rounded-md" title="Scrapped">
                  S: {cat.scrapped}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
