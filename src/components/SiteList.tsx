import React, { useState } from 'react';
import { Site, InventoryItem } from '../types';
import { MapPin, ArrowRight, Plus, Search, Edit2, Trash2, Layers, Filter, X } from 'lucide-react';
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
    const searchLower = search.toLowerCase();
    const matchesSearch =
      site.name.toLowerCase().includes(searchLower) ||
      site.code.toLowerCase().includes(searchLower) ||
      site.address.toLowerCase().includes(searchLower) ||
      (site.cefIp && site.cefIp.toLowerCase().includes(searchLower)) ||
      (site.cefGwIp && site.cefGwIp.toLowerCase().includes(searchLower)) ||
      (site.cefVlan && String(site.cefVlan).includes(searchLower)) ||
      (site.mask && String(site.mask).includes(searchLower));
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
      <div className="space-y-2">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by code, name, location, IP (e.g. 10.144) or VLAN..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-10 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 text-gray-900 placeholder-gray-400 shadow-2xs"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-2.5 text-gray-400 hover:text-indigo-600 transition-colors p-0.5 rounded-full hover:bg-slate-100 cursor-pointer"
                title="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 bg-white px-3 py-2 border border-slate-200 rounded-lg shadow-2xs">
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

        {/* Search Results Summary */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 font-sans font-medium px-1">
          <span>
            Showing <b className="text-slate-800">{filteredSites.length}</b> of <b className="text-slate-800">{sites.length}</b> registered sites
          </span>
          {(search || selectedRegion !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedRegion('All');
              }}
              className="text-indigo-600 hover:text-indigo-800 font-bold hover:underline transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          )}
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
                <div className="mb-3">
                  <h3 className="text-base font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
                    {site.name}
                  </h3>
                  <p className="flex items-start gap-1 text-xs text-gray-500 mt-1.5 leading-relaxed">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span className="truncate">{site.address}</span>
                  </p>
                </div>

                {/* 4G CEF Routing Specifications */}
                {site.cefIp && (
                  <div className="mb-4 bg-blue-50/50 border border-blue-100/60 rounded-xl p-3 text-[11px] font-sans">
                    <div className="flex items-center gap-1.5 mb-2 pb-1 border-b border-blue-100/40">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse shrink-0" />
                      <span className="font-extrabold text-blue-700 uppercase tracking-wider text-[9px]">4G Router (CEF Link)</span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-slate-600">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400 font-medium">CEF IP:</span>
                        <span className="font-mono font-bold text-slate-800">{site.cefIp}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400 font-medium">GW IP:</span>
                        <span className="font-mono font-bold text-slate-800">{site.cefGwIp || '-'}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400 font-medium">VLAN:</span>
                        <span className="font-mono font-bold text-slate-800">{site.cefVlan || '-'}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400 font-medium">Mask:</span>
                        <span className="font-mono font-bold text-slate-800">/{site.mask || '-'}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Active Category Badges Preview */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {Array.from(new Set(
                    inventory
                      .filter((item) => item.siteId === site.id && item.quantity > 0)
                      .map((item) => item.category || 'INFRA')
                  )).map((cat) => {
                    let style = 'bg-slate-50 text-slate-600 border-slate-200';
                    if (cat === '4G') style = 'bg-blue-50/50 text-blue-600 border-blue-100';
                    if (cat === '3G') style = 'bg-cyan-50/50 text-cyan-600 border-cyan-100';
                    if (cat === '2G') style = 'bg-indigo-50/50 text-indigo-600 border-indigo-100';
                    if (cat === 'INFRA') style = 'bg-amber-50/50 text-amber-600 border-amber-100';
                    if (cat === 'OFC') style = 'bg-emerald-50/50 text-emerald-600 border-emerald-100';
                    if (cat === 'OLT') style = 'bg-purple-50/50 text-purple-600 border-purple-100';
                    if (cat === 'MAAN') style = 'bg-rose-50/50 text-rose-600 border-rose-100';
                    
                    return (
                      <span 
                        key={cat} 
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[9px] font-bold border tracking-wide uppercase ${style}`}
                      >
                        {cat}
                      </span>
                    );
                  })}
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
