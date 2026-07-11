import React from 'react';
import { Site, InventoryItem } from '../types';
import { Layers, Package, CheckCircle2, FileUp, Trash2 } from 'lucide-react';

interface StatsDashboardProps {
  sites: Site[];
  inventory: InventoryItem[];
}

export const StatsDashboard: React.FC<StatsDashboardProps> = ({ sites, inventory }) => {
  const totalSites = sites.length;
  const totalItemsCount = inventory.reduce((acc, item) => acc + item.quantity, 0);
  const totalItemTypes = inventory.length;

  const workingCount = inventory
    .filter((item) => item.status === 'Working')
    .reduce((acc, item) => acc + item.quantity, 0);

  const ace9Count = inventory
    .filter((item) => item.status === 'Ace9 Submitted')
    .reduce((acc, item) => acc + item.quantity, 0);

  const scrappedCount = inventory
    .filter((item) => item.status === 'Scrapped')
    .reduce((acc, item) => acc + item.quantity, 0);

  const stats = [
    {
      id: 'stat-sites',
      label: 'Telecom Sites',
      value: totalSites,
      subtext: 'Configured sectors',
      icon: Layers,
      color: 'text-indigo-600 dark:text-indigo-400',
      bgColor: 'bg-indigo-50 dark:bg-indigo-950/30 border-indigo-100 dark:border-indigo-900/50',
    },
    {
      id: 'stat-items',
      label: 'Total Equipment',
      value: totalItemsCount,
      subtext: `${totalItemTypes} cataloged types`,
      icon: Package,
      color: 'text-slate-600 dark:text-slate-400',
      bgColor: 'bg-slate-50 dark:bg-slate-900/30 border-slate-100 dark:border-slate-800/50',
    },
    {
      id: 'stat-working',
      label: 'Working / Active',
      value: workingCount,
      subtext: 'Operational in field',
      icon: CheckCircle2,
      color: 'text-emerald-600 dark:text-emerald-400',
      bgColor: 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-100 dark:border-emerald-900/50',
    },
    {
      id: 'stat-ace9',
      label: 'Ace9 Submitted',
      value: ace9Count,
      subtext: 'Decommission process',
      icon: FileUp,
      color: 'text-amber-600 dark:text-amber-400',
      bgColor: 'bg-amber-50 dark:bg-amber-950/30 border-amber-100 dark:border-amber-900/50',
    },
    {
      id: 'stat-scrapped',
      label: 'Scrapped',
      value: scrappedCount,
      subtext: 'Disposed / Recycled',
      icon: Trash2,
      color: 'text-rose-600 dark:text-rose-400',
      bgColor: 'bg-rose-50 dark:bg-rose-950/30 border-rose-100 dark:border-rose-900/50',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
      {stats.map((stat) => {
        const IconComponent = stat.icon;
        return (
          <div
            key={stat.id}
            id={stat.id}
            className={`p-4 rounded-xl border ${stat.bgColor} flex flex-col justify-between shadow-xs transition-all duration-200 hover:shadow-md`}
          >
            <div className="flex items-start justify-between">
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">{stat.label}</span>
              <IconComponent className={`h-5 w-5 ${stat.color}`} />
            </div>
            <div className="mt-2">
              <span className="text-2xl md:text-3xl font-bold font-sans text-gray-900 leading-tight">
                {stat.value}
              </span>
              <p className="text-[11px] text-gray-500 mt-1 truncate">{stat.subtext}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};
