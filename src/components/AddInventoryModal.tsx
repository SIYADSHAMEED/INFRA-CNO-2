import React, { useState, useEffect } from 'react';
import { InventoryItem, InventoryStatus, InventoryCategory } from '../types';
import { X, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { guessCategoryFromName } from '../lib/supabase';

interface AddInventoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (itemData: Omit<InventoryItem, 'id' | 'siteId' | 'lastUpdated'>) => void;
  editingItem: InventoryItem | null;
  siteName: string;
}

export const AddInventoryModal: React.FC<AddInventoryModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingItem,
  siteName,
}) => {
  const [itemName, setItemName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [serialNumber, setSerialNumber] = useState('');
  const [status, setStatus] = useState<InventoryStatus>('Working');
  const [category, setCategory] = useState<InventoryCategory>('INFRA');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (editingItem) {
      setItemName(editingItem.itemName);
      setQuantity(editingItem.quantity);
      setSerialNumber(editingItem.serialNumber);
      setStatus(editingItem.status);
      setCategory(editingItem.category || 'INFRA');
    } else {
      setItemName('');
      setQuantity(1);
      setSerialNumber('');
      setStatus('Working');
      setCategory('INFRA');
    }
    setErrors({});
  }, [editingItem, isOpen]);

  // Dynamic suggestion for category as user types equipment name
  const handleItemNameChange = (val: string) => {
    setItemName(val);
    if (!editingItem) {
      const suggested = guessCategoryFromName(val);
      setCategory(suggested);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!itemName.trim()) newErrors.itemName = 'Equipment/Item name is required';
    if (!serialNumber.trim()) newErrors.serialNumber = 'Serial number is required';
    if (quantity <= 0) newErrors.quantity = 'Quantity must be at least 1';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSave({
      itemName: itemName.trim(),
      quantity: Number(quantity),
      serialNumber: serialNumber.trim().toUpperCase(),
      status,
      category,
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

        {/* Modal Window */}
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
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {editingItem ? 'Edit Equipment details' : 'Add Inventory Equipment'}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">Dest: {siteName}</p>
              </div>
              <button
                type="button"
                id="close-inventory-modal-btn"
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
                  Equipment/Item Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. RF Amplifier Block, Huawei S5700"
                  value={itemName}
                  onChange={(e) => handleItemNameChange(e.target.value)}
                  className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-hidden focus:ring-2 ${
                    errors.itemName
                      ? 'border-rose-300 focus:ring-rose-200'
                      : 'border-slate-200 focus:ring-indigo-100 focus:border-indigo-500'
                  }`}
                />
                {errors.itemName && <p className="text-xs text-rose-500 mt-1">{errors.itemName}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Quantity <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
                  />
                  {errors.quantity && <p className="text-xs text-rose-500 mt-1">{errors.quantity}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Serial Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. SN-KJA-12"
                    value={serialNumber}
                    onChange={(e) => setSerialNumber(e.target.value)}
                    className={`w-full rounded-lg border px-3 py-2 text-sm font-mono focus:outline-hidden focus:ring-2 ${
                      errors.serialNumber
                        ? 'border-rose-300 focus:ring-rose-200'
                        : 'border-slate-200 focus:ring-indigo-100 focus:border-indigo-500'
                    }`}
                  />
                  {errors.serialNumber && (
                    <p className="text-xs text-rose-500 mt-1">{errors.serialNumber}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Equipment Category / Tab
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as InventoryCategory)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
                  >
                    <option value="4G">4G Network</option>
                    <option value="3G">3G Network</option>
                    <option value="2G">2G Network</option>
                    <option value="INFRA">INFRA (Tower/Power)</option>
                    <option value="OFC">OFC (Fiber Cables)</option>
                    <option value="OLT">OLT (GPON Terminal)</option>
                    <option value="MAAN">MAAN (Metro SDH)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Status Tracker
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as InventoryStatus)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
                  >
                    <option value="Working">Working</option>
                    <option value="Ace9 Submitted">Ace9 Submitted</option>
                    <option value="Scrapped">Scrapped</option>
                  </select>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 mt-6">
                <button
                  type="button"
                  id="cancel-inventory-modal-btn"
                  onClick={onClose}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-slate-50 hover:text-gray-900 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="save-inventory-modal-btn"
                  className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 active:bg-indigo-800 transition-colors shadow-xs hover:shadow-md cursor-pointer"
                >
                  <Save className="h-4 w-4" />
                  {editingItem ? 'Save Changes' : 'Add to Site'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
};
