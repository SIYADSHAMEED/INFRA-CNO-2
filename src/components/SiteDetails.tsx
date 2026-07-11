import React, { useState } from 'react';
import { Site, InventoryItem, InventoryStatus } from '../types';
import {
  ArrowLeft,
  Plus,
  Search,
  Edit2,
  Trash2,
  MapPin,
  Calendar,
  Layers,
  ChevronDown,
  Tag,
  CheckCircle2,
  FileUp,
  Trash,
  MinusCircle,
  PlusCircle,
  Hash,
  Download,
} from 'lucide-react';
import { motion } from 'motion/react';

interface SiteDetailsProps {
  site: Site;
  inventory: InventoryItem[];
  onBack: () => void;
  onAddItem: () => void;
  onEditItem: (item: InventoryItem) => void;
  onDeleteItem: (id: string) => void;
  onUpdateStatus: (itemId: string, status: InventoryStatus) => void;
  onUpdateQuantity: (itemId: string, newQty: number) => void;
}

export const SiteDetails: React.FC<SiteDetailsProps> = ({
  site,
  inventory,
  onBack,
  onAddItem,
  onEditItem,
  onDeleteItem,
  onUpdateStatus,
  onUpdateQuantity,
}) => {
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedCategoryTab, setSelectedCategoryTab] = useState<string>('All');

  const siteItems = inventory.filter((item) => item.siteId === site.id);

  // Filter items
  const filteredItems = siteItems.filter((item) => {
    const matchesSearch =
      item.itemName.toLowerCase().includes(search.toLowerCase()) ||
      item.serialNumber.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = selectedStatus === 'All' || item.status === selectedStatus;
    const matchesCategory = selectedCategoryTab === 'All' || item.category === selectedCategoryTab;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const handleDownloadCSV = () => {
    if (filteredItems.length === 0) {
      alert('No inventory items match the current filters to export.');
      return;
    }

    // Build the CSV headers and rows
    const headers = ['Item Name', 'Category', 'Quantity', 'Serial Number', 'Status', 'Last Updated'];
    const rows = filteredItems.map((item) => [
      `"${item.itemName.replace(/"/g, '""')}"`,
      `"${item.category || 'INFRA'}"`,
      item.quantity,
      `"${item.serialNumber.replace(/"/g, '""')}"`,
      `"${item.status}"`,
      `"${new Date(item.lastUpdated).toISOString()}"`
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(e => e.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${site.code}_${site.name.replace(/\s+/g, '_')}_inventory.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Calculate local stats
  const totalUnits = siteItems.reduce((acc, item) => acc + item.quantity, 0);
  const workingUnits = siteItems
    .filter((item) => item.status === 'Working')
    .reduce((acc, item) => acc + item.quantity, 0);
  const ace9Units = siteItems
    .filter((item) => item.status === 'Ace9 Submitted')
    .reduce((acc, item) => acc + item.quantity, 0);
  const scrappedUnits = siteItems
    .filter((item) => item.status === 'Scrapped')
    .reduce((acc, item) => acc + item.quantity, 0);

  // Status badging styles
  const getStatusBadgeStyles = (status: InventoryStatus) => {
    switch (status) {
      case 'Working':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Ace9 Submitted':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Scrapped':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  // Category badging styles
  const getCategoryBadgeStyles = (cat: string) => {
    switch (cat) {
      case '4G':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case '3G':
        return 'bg-cyan-50 text-cyan-700 border-cyan-200';
      case '2G':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'INFRA':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'OFC':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'OLT':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'MAAN':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const formattedDate = new Date(site.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* Back to list and header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-start gap-3">
          <button
            type="button"
            id="back-to-sites-btn"
            onClick={onBack}
            className="mt-1 p-2 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            title="Back to Sites"
          >
            <ArrowLeft className="h-4.5 w-4.5" />
          </button>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-indigo-600 px-2 py-0.5 rounded-md text-xs font-mono font-bold text-white uppercase tracking-wider">
                {site.code}
              </span>
              <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                {site.region} Region
              </span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mt-1">{site.name}</h2>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            id="download-csv-btn"
            onClick={handleDownloadCSV}
            className="flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm px-4 py-2.5 rounded-lg border border-slate-200 transition-colors cursor-pointer"
            title="Download CSV Inventory Report"
          >
            <Download className="h-4 w-4.5 text-indigo-600" />
            Download CSV
          </button>
          <button
            type="button"
            id="add-inventory-btn"
            onClick={onAddItem}
            className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold text-sm px-4 py-2.5 rounded-lg transition-colors shadow-xs hover:shadow-md cursor-pointer"
          >
            <Plus className="h-4.5 w-4.5" />
            Add Inventory Equipment
          </button>
        </div>
      </div>

      {/* Meta Specs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 rounded-xl p-4 border border-slate-100">
        <div className="flex items-start gap-3">
          <div className="bg-white p-2 border border-slate-200 rounded-lg shrink-0 text-indigo-500">
            <MapPin className="h-4 w-4" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
              Installation Address
            </span>
            <span className="text-xs font-medium text-gray-700 leading-relaxed block mt-0.5">
              {site.address}
            </span>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="bg-white p-2 border border-slate-200 rounded-lg shrink-0 text-indigo-500">
            <Calendar className="h-4 w-4" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
              Registered Date
            </span>
            <span className="text-xs font-semibold text-gray-700 block mt-0.5">{formattedDate}</span>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="bg-white p-2 border border-slate-200 rounded-lg shrink-0 text-indigo-500">
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
              Active Status Mix
            </span>
            <div className="flex items-center gap-2 mt-1">
              <span className="inline-flex items-center text-[10px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded font-semibold">
                {workingUnits} Working
              </span>
              <span className="inline-flex items-center text-[10px] bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded font-semibold">
                {ace9Units} Ace9
              </span>
              <span className="inline-flex items-center text-[10px] bg-rose-50 text-rose-700 px-1.5 py-0.5 rounded font-semibold">
                {scrappedUnits} Scrapped
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 4G CEF Router Parameters bar if present */}
      {site.cefIp && (
        <div className="bg-blue-50/40 border border-blue-100 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse shrink-0" />
            <div>
              <span className="text-[10px] font-extrabold text-blue-700 uppercase tracking-widest block leading-none">4G LTE Router Link</span>
              <span className="text-xs text-slate-500 font-medium block mt-1.5">Network routing parameter configurations for this sector node</span>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1 max-w-2xl bg-white/75 p-3 rounded-lg border border-blue-100/60 shadow-xs">
            <div>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">CEF IP Address</span>
              <span className="text-xs font-mono font-bold text-slate-800">{site.cefIp}</span>
            </div>
            <div>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Gateway IP (GW)</span>
              <span className="text-xs font-mono font-bold text-slate-800">{site.cefGwIp || '-'}</span>
            </div>
            <div>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">CEF VLAN ID</span>
              <span className="text-xs font-mono font-bold text-slate-800">{site.cefVlan || '-'}</span>
            </div>
            <div>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Subnet Mask</span>
              <span className="text-xs font-mono font-bold text-slate-800">/{site.mask || '-'}</span>
            </div>
          </div>
        </div>
      )}

      {/* Category Tabs (4G 2G 3G INFRA OFC OLT MAAN) */}
      <div className="border-b border-slate-200 pb-px">
        <nav className="flex flex-wrap gap-1 md:gap-1.5" aria-label="Tabs">
          {['All', '4G', '3G', '2G', 'INFRA', 'OFC', 'OLT', 'MAAN'].map((cat) => {
            const count = cat === 'All' 
              ? siteItems.length 
              : siteItems.filter(item => item.category === cat).length;
            const isActive = selectedCategoryTab === cat;
            
            return (
              <button
                key={cat}
                type="button"
                id={`tab-${cat.toLowerCase()}`}
                onClick={() => setSelectedCategoryTab(cat)}
                className={`flex items-center gap-1.5 px-3 md:px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-t-lg border-t border-x transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-white border-slate-200 text-indigo-600 border-b-2 border-b-indigo-600 font-extrabold shadow-xs'
                    : 'bg-slate-50/50 border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50 border-b border-b-slate-200'
                }`}
              >
                <span>{cat}</span>
                <span className={`inline-flex items-center justify-center px-1.5 py-0.5 text-[9px] font-bold rounded-full leading-none ${
                  isActive 
                    ? 'bg-indigo-100 text-indigo-700 font-extrabold' 
                    : 'bg-slate-200/60 text-slate-600'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search inventory by item name or serial number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 text-gray-900 placeholder-gray-400"
          />
        </div>
        <div className="flex items-center gap-2 bg-white px-3 py-2 border border-slate-200 rounded-lg">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Status:</span>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="text-xs bg-transparent border-0 font-medium text-gray-700 focus:outline-hidden cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="Working">Working</option>
            <option value="Ace9 Submitted">Ace9 Submitted</option>
            <option value="Scrapped">Scrapped</option>
          </select>
        </div>
      </div>

      {/* Desktop Inventory Table */}
      {filteredItems.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-200 rounded-xl p-10 text-center">
          <Tag className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-gray-600">No inventory items matched</p>
          <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">
            Try resetting filters or click "Add Inventory Equipment" to register items at this telecom site.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="px-5 py-3">Equipment Name</th>
                  <th className="px-5 py-3 text-center">Quantity</th>
                  <th className="px-5 py-3">Serial Number</th>
                  <th className="px-5 py-3">Status Tracker</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => (
                  <tr
                    key={item.id}
                    id={`inventory-row-${item.id}`}
                    className="hover:bg-slate-50/50 transition-colors"
                  >
                    {/* Item Name with Category Badge */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-gray-900">{item.itemName}</span>
                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] font-bold border tracking-wide uppercase ${getCategoryBadgeStyles(item.category || 'INFRA')}`}>
                          {item.category || 'INFRA'}
                        </span>
                      </div>
                      <span className="text-[10px] text-gray-400 block mt-1 font-sans">
                        Last Modified: {new Date(item.lastUpdated).toLocaleString()}
                      </span>
                    </td>

                    {/* Quantity with controls */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          id={`qty-dec-${item.id}`}
                          onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))}
                          className="text-slate-400 hover:text-indigo-600 transition-colors"
                          title="Decrease quantity"
                        >
                          <MinusCircle className="h-4.5 w-4.5" />
                        </button>
                        <span className="text-sm font-bold font-mono text-gray-900 w-8 text-center bg-slate-100 rounded px-1.5 py-0.5">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          id={`qty-inc-${item.id}`}
                          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                          className="text-slate-400 hover:text-indigo-600 transition-colors"
                          title="Increase quantity"
                        >
                          <PlusCircle className="h-4.5 w-4.5" />
                        </button>
                      </div>
                    </td>

                    {/* Serial Number */}
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold font-mono text-slate-700 bg-slate-100 px-2 py-1 rounded-md border border-slate-200">
                        <Hash className="h-3 w-3 text-slate-400 shrink-0" />
                        {item.serialNumber}
                      </span>
                    </td>

                    {/* Status Tracker Dropdown (Requested feature!) */}
                    <td className="px-5 py-4">
                      <div className="relative inline-block w-44">
                        <select
                          id={`status-select-${item.id}`}
                          value={item.status}
                          onChange={(e) => onUpdateStatus(item.id, e.target.value as InventoryStatus)}
                          className={`w-full text-xs font-semibold py-1.5 pl-3 pr-8 rounded-lg border appearance-none cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-indigo-100 bg-white ${getStatusBadgeStyles(
                            item.status
                          )}`}
                        >
                          <option value="Working" className="bg-white text-slate-900">
                            Working
                          </option>
                          <option value="Ace9 Submitted" className="bg-white text-slate-900">
                            Ace9 Submitted
                          </option>
                          <option value="Scrapped" className="bg-white text-slate-900">
                            Scrapped
                          </option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-current">
                          <ChevronDown className="h-3.5 w-3.5" />
                        </div>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          id={`edit-item-btn-${item.id}`}
                          onClick={() => onEditItem(item)}
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-indigo-600 transition-colors"
                          title="Edit Equipment info"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          id={`delete-item-btn-${item.id}`}
                          onClick={() => {
                            if (window.confirm(`Delete ${item.itemName} (SN: ${item.serialNumber}) from inventory?`)) {
                              onDeleteItem(item.id);
                            }
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                          title="Delete from site"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
