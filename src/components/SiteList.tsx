import React, { useState } from 'react';
import { Site, InventoryItem } from '../types';
import { MapPin, ArrowRight, Plus, Search, Edit2, Trash2, Layers, Filter } from 'lucide-react';
import { motion } from 'motion/react';

interface SiteListProps {
  sites: Site[];
  inventory: InventoryItem[];
  onSelectSite: (id: string) => void;
  onEditSite: (site: Site) => void;
  onDeleteSite: (id: string) => void;
  onAddNewSite: () => void;
}

export const SiteList: React.FC<SiteListProps> = ({
  sites,
  inventory,
  onSelectSite,
  onEditSite,
  onDeleteSite,
  onAddNewSite,
}) => {
  const [search, setSearch] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('All');

  // Regions available
  const regions = ['All', ...Array.from(new Set(sites.map((s) => s.region)))];

  const filteredSites = sites.filter((site) => {
    const matchesSearch =
      site.name.toLowerCase().includes(search.toLowerCase()) ||
      site.code.toLowerCase().includes(search.toLowerCase()) ||
      site.address.toLowerCase().includes(search.toLowerCase());
    const matchesRegion = selectedRegion === 'All' || site.region === selectedRegion;
    return matchesSearch && matchesRegion;
  });

  const getSiteInventoryStats = (siteId: string) => {
    const siteItems = inventory.filter((item) => item.siteId === siteId);
    const totalCount = siteItems.reduce((acc, item) => acc + item.quantity, 0);
    const working = siteItems
      .filter((item) => item.status === 'Working')
      .reduce((acc, item) => acc + item.quantity, 0);
    const ace9 = siteItems
      .filter((item) => item.status === 'Ace9 Submitted')
      .reduce((acc, item) => acc + item.quantity, 0);
    const scrapped = siteItems
      .filter((item) => item.status === 'Scrapped')
      .reduce((acc, item) => acc + item.quantity, 0);

    return { totalCount, uniqueTypes: siteItems.length, working, ace9, scrapped };
  };

  return (
    <div className="space-y-4">
      {/* Title Bar with controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Layers className="h-5 w-5 text-indigo-600" />
            Telecom Inventory Sites
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Select a site to inspect and manage its telecom equipment inventory.
          </p>
        </div>
        <button
          type="button"
          id="add-new-site-btn"
          onClick={onAddNewSite}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold text-sm px-4 py-2.5 rounded-lg transition-colors shadow-xs hover:shadow-md cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5" />
          Register Site
        </button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search sites by code, name, location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 text-gray-900 placeholder-gray-400"
          />
        </div>
        <div className="flex items-center gap-2 bg-white px-3 py-2 border border-slate-200 rounded-lg">
          <Filter className="h-3.5 w-3.5 text-gray-400" />
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Region:</span>
          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="text-xs bg-transparent border-0 font-medium text-gray-700 focus:outline-hidden cursor-pointer"
          >
            {regions.map((reg) => (
              <option key={reg} value={reg}>
                {reg}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid of sites */}
      {filteredSites.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-200 rounded-xl p-8 text-center">
          <Layers className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-gray-600">No telecom sites found</p>
          <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">
            Try adjusting your search criteria or register a new telecom site to begin tracking.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredSites.map((site) => {
            const stats = getSiteInventoryStats(site.id);
            return (
              <motion.div
                layout
                key={site.id}
                id={`site-card-${site.id}`}
                className="group relative flex flex-col justify-between bg-white border border-slate-200 rounded-xl p-5 shadow-xs hover:shadow-md hover:border-indigo-200 transition-all duration-200 cursor-pointer"
                onClick={() => onSelectSite(site.id)}
              >
                {/* Upper row: Code & Region, Actions */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center bg-indigo-50 dark:bg-indigo-950/20 px-2.5 py-1 rounded-md text-xs font-semibold font-mono text-indigo-700 dark:text-indigo-400 tracking-wide uppercase border border-indigo-100 dark:border-indigo-950/50">
                      {site.code}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
                      {site.region} Region
                    </span>
                  </div>
                  <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      id={`edit-site-btn-${site.id}`}
                      onClick={() => onEditSite(site)}
                      className="p-1 rounded-md text-gray-400 hover:bg-slate-50 hover:text-indigo-600 transition-colors"
                      title="Edit site details"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      id={`delete-site-btn-${site.id}`}
                      onClick={() => {
                        if (window.confirm(`Are you sure you want to delete ${site.name} and all its inventory items?`)) {
                          onDeleteSite(site.id);
                        }
                      }}
                      className="p-1 rounded-md text-gray-400 hover:bg-slate-50 hover:text-rose-600 transition-colors"
                      title="Delete site"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Mid row: Name and address */}
                <div className="mb-4">
                  <h3 className="text-base font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
                    {site.name}
                  </h3>
                  <p className="flex items-start gap-1 text-xs text-gray-500 mt-1.5 leading-relaxed">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span className="truncate">{site.address}</span>
                  </p>
                </div>

                {/* Footer stats summary */}
                <div className="border-t border-slate-100 pt-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="font-semibold text-slate-700">
                      {stats.totalCount} {stats.totalCount === 1 ? 'unit' : 'units'}
                    </span>
                    <span className="text-slate-300">|</span>
                    <div className="flex gap-1.5">
                      <span className="inline-flex items-center text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-sm font-medium">
                        {stats.working} W
                      </span>
                      <span className="inline-flex items-center text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-sm font-medium">
                        {stats.ace9} A
                      </span>
                      <span className="inline-flex items-center text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded-sm font-medium">
                        {stats.scrapped} S
                      </span>
                    </div>
                  </div>

                  <span className="text-xs font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                    Open Site
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};
