import React, { useState, useEffect } from 'react';
import { Site } from '../types';
import { X, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AddSiteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (siteData: Omit<Site, 'id' | 'createdAt'>) => void;
  editingSite: Site | null;
}

export const AddSiteModal: React.FC<AddSiteModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingSite,
}) => {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [region, setRegion] = useState('South');
  const [address, setAddress] = useState('');
  const [cefIp, setCefIp] = useState('');
  const [cefGwIp, setCefGwIp] = useState('');
  const [cefVlan, setCefVlan] = useState('');
  const [mask, setMask] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (editingSite) {
      setName(editingSite.name);
      setCode(editingSite.code);
      setRegion(editingSite.region);
      setAddress(editingSite.address);
      setCefIp(editingSite.cefIp || '');
      setCefGwIp(editingSite.cefGwIp || '');
      setCefVlan(editingSite.cefVlan ? String(editingSite.cefVlan) : '');
      setMask(editingSite.mask ? String(editingSite.mask) : '');
    } else {
      setName('');
      setCode('');
      setRegion('South');
      setAddress('');
      setCefIp('');
      setCefGwIp('');
      setCefVlan('');
      setMask('');
    }
    setErrors({});
  }, [editingSite, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!name.trim()) newErrors.name = 'Site name is required';
    if (!code.trim()) newErrors.code = 'Site code is required (e.g. TX-402)';
    if (!address.trim()) newErrors.address = 'Location address is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSave({
      name: name.trim(),
      code: code.trim().toUpperCase(),
      region,
      address: address.trim(),
      cefIp: cefIp.trim() || undefined,
      cefGwIp: cefGwIp.trim() || undefined,
      cefVlan: cefVlan.trim() ? parseInt(cefVlan.trim(), 10) : undefined,
      mask: mask.trim() ? parseInt(mask.trim(), 10) : undefined,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
        />

        {/* Modal Wrapper */}
        <div className="flex min-h-screen items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 15 }}
            transition={{ type: 'spring', duration: 0.3 }}
            className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white p-6 shadow-xl border border-slate-100"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingSite ? 'Edit Telecom Site' : 'Register New Telecom Site'}
              </h3>
              <button
                type="button"
                id="close-site-modal-btn"
                onClick={onClose}
                className="rounded-lg p-1 text-gray-400 hover:bg-slate-50 hover:text-gray-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Site Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Dallas West Transmit Tower"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-hidden focus:ring-2 ${
                    errors.name
                      ? 'border-rose-300 focus:ring-rose-200'
                      : 'border-slate-200 focus:ring-indigo-100 focus:border-indigo-500'
                  }`}
                />
                {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Site Code / Tag <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. TX-412"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className={`w-full rounded-lg border px-3 py-2 text-sm font-mono focus:outline-hidden focus:ring-2 ${
                      errors.code
                        ? 'border-rose-300 focus:ring-rose-200'
                        : 'border-slate-200 focus:ring-indigo-100 focus:border-indigo-500'
                    }`}
                  />
                  {errors.code && <p className="text-xs text-rose-500 mt-1">{errors.code}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Region
                  </label>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
                  >
                    <option value="North">North</option>
                    <option value="South">South</option>
                    <option value="East">East</option>
                    <option value="West">West</option>
                    <option value="Midwest">Midwest</option>
                    <option value="South-East">South-East</option>
                    <option value="North-East">North-East</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Installation Address <span className="text-rose-500">*</span>
                </label>
                <textarea
                  placeholder="e.g. 104 Skyview Lane, Sector 9"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={2}
                  className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-hidden focus:ring-2 ${
                    errors.address
                      ? 'border-rose-300 focus:ring-rose-200'
                      : 'border-slate-200 focus:ring-indigo-100 focus:border-indigo-500'
                  }`}
                />
                {errors.address && <p className="text-xs text-rose-500 mt-1">{errors.address}</p>}
              </div>

              {/* 4G Network routing fields */}
              <div className="border-t border-slate-100 pt-4">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                  4G CEF Router Parameters (Optional)
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                      CEF IP Address
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 10.144.189.84"
                      value={cefIp}
                      onChange={(e) => setCefIp(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-mono focus:outline-hidden focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 text-gray-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                      Gateway IP (GW)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 10.144.189.8"
                      value={cefGwIp}
                      onChange={(e) => setCefGwIp(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-mono focus:outline-hidden focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 text-gray-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                      CEF VLAN ID
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 844"
                      value={cefVlan}
                      onChange={(e) => setCefVlan(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-mono focus:outline-hidden focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 text-gray-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                      Subnet Mask (CIDR)
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 28"
                      value={mask}
                      onChange={(e) => setMask(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-mono focus:outline-hidden focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 text-gray-800"
                    />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 mt-6">
                <button
                  type="button"
                  id="cancel-site-modal-btn"
                  onClick={onClose}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-slate-50 hover:text-gray-900 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="save-site-modal-btn"
                  className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 active:bg-indigo-800 transition-colors shadow-xs hover:shadow-md cursor-pointer"
                >
                  <Save className="h-4 w-4" />
                  {editingSite ? 'Update Site' : 'Register Site'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
};
