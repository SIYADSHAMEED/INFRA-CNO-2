import React, { useState, useEffect } from 'react';
import { 
  X, Database, CheckCircle2, AlertTriangle, Copy, Check, 
  Terminal, ArrowUpRight, ArrowDownLeft, RefreshCw, HelpCircle, Key, Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  isSupabaseConfigured, 
  testConnection, 
  SUPABASE_SQL_SETUP, 
  saveSitesToSupabase, 
  saveInventoryToSupabase,
  fetchSitesFromSupabase,
  fetchInventoryFromSupabase,
  supabaseUrl
} from '../lib/supabase';
import { Site, InventoryItem } from '../types';

interface SupabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  localSites: Site[];
  localInventory: InventoryItem[];
  onSyncComplete: (sites: Site[], inventory: InventoryItem[]) => void;
}

export const SupabaseModal: React.FC<SupabaseModalProps> = ({
  isOpen,
  onClose,
  localSites,
  localInventory,
  onSyncComplete,
}) => {
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);
  const [copiedEnv, setCopiedEnv] = useState<'url' | 'key' | null>(null);
  const [syncStatus, setSyncStatus] = useState<{
    type: 'idle' | 'pushing' | 'pulling' | 'success' | 'error';
    message: string;
  }>({ type: 'idle', message: '' });

  // Test the Supabase connection when modal opens
  useEffect(() => {
    if (isOpen) {
      setSyncStatus({ type: 'idle', message: '' });
      if (isSupabaseConfigured) {
        setIsConnected(null);
        testConnection().then((ok) => {
          setIsConnected(ok);
        });
      } else {
        setIsConnected(false);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SETUP);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  const handlePushData = async () => {
    if (!isSupabaseConfigured) return;
    setSyncStatus({ type: 'pushing', message: 'Pushing local data to Supabase...' });

    try {
      // 1. Push sites first (since inventory references siteId)
      await saveSitesToSupabase(localSites);
      // 2. Push inventory
      await saveInventoryToSupabase(localInventory);

      setSyncStatus({
        type: 'success',
        message: `Successfully pushed ${localSites.length} sites and ${localInventory.length} inventory items to Supabase!`,
      });
      setIsConnected(true);
    } catch (error: any) {
      console.error(error);
      setSyncStatus({
        type: 'error',
        message: `Push failed: ${error.message || 'Make sure you have run the SQL setup script in your Supabase SQL Editor first.'}`,
      });
    }
  };

  const handlePullData = async () => {
    if (!isSupabaseConfigured) return;
    setSyncStatus({ type: 'pulling', message: 'Pulling latest data from Supabase...' });

    try {
      const remoteSites = await fetchSitesFromSupabase();
      const remoteInventory = await fetchInventoryFromSupabase();

      if (remoteSites === null || remoteInventory === null) {
        throw new Error('No data received from Supabase.');
      }

      // Sync local app state with pulled data
      onSyncComplete(remoteSites, remoteInventory);

      setSyncStatus({
        type: 'success',
        message: `Successfully pulled ${remoteSites.length} sites and ${remoteInventory.length} inventory items!`,
      });
      setIsConnected(true);
    } catch (error: any) {
      console.error(error);
      setSyncStatus({
        type: 'error',
        message: `Pull failed: ${error.message || 'Check your database tables and try again.'}`,
      });
    }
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
          className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs"
        />

        {/* Modal Wrapper */}
        <div className="flex min-h-screen items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 15 }}
            transition={{ type: 'spring', duration: 0.35 }}
            className="relative w-full max-w-2xl overflow-hidden rounded-2xl bg-white p-6 shadow-xl border border-slate-100 flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="bg-emerald-500/10 p-2 rounded-lg text-emerald-600">
                  <Database className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    Supabase Cloud Database Settings
                  </h3>
                  <p className="text-xs text-gray-400">
                    Store and synchronize your inventory in a production PostgreSQL database
                  </p>
                </div>
              </div>
              <button
                type="button"
                id="close-supabase-modal-btn"
                onClick={onClose}
                className="rounded-lg p-1 text-gray-400 hover:bg-slate-50 hover:text-gray-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-5 text-sm text-slate-600">
              
              {/* Connection Status Panel */}
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4">
                <h4 className="font-semibold text-slate-800 mb-2.5 flex items-center gap-1.5">
                  Connection Status
                </h4>
                
                {isSupabaseConfigured ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {isConnected === null ? (
                          <div className="flex items-center gap-2 text-amber-600 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200/50">
                            <RefreshCw className="h-4 w-4 animate-spin text-amber-500" />
                            <span className="font-semibold text-xs">Testing database connection...</span>
                          </div>
                        ) : isConnected ? (
                          <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200/50">
                            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                            <span className="font-semibold text-xs">Connected to Supabase PostgreSQL</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-rose-700 bg-rose-50 px-3 py-1.5 rounded-lg border border-rose-200/50">
                            <AlertTriangle className="h-4 w-4 text-rose-500" />
                            <span className="font-semibold text-xs">Connection failed or tables missing</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="text-[11px] font-mono text-slate-400 bg-white border border-slate-200 px-2 py-1 rounded">
                        URL: {supabaseUrl ? `${supabaseUrl.substring(0, 25)}...` : 'Not loaded'}
                      </div>
                    </div>

                    <p className="text-xs text-slate-500">
                      Your keys are detected in the environment. You can synchronize your data below. If connection failed, make sure you copied and executed the **SQL Setup script** in your Supabase Dashboard SQL Editor.
                    </p>

                    {/* Sync Actions */}
                    <div className="flex gap-3 pt-1">
                      <button
                        type="button"
                        id="btn-push-supabase"
                        onClick={handlePushData}
                        disabled={syncStatus.type === 'pushing' || syncStatus.type === 'pulling'}
                        className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold py-2 px-3 rounded-lg text-xs transition shadow-xs cursor-pointer"
                        title="Upload your local telecom_sites and telecom_inventory to Supabase"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                        Push Local to Supabase
                      </button>

                      <button
                        type="button"
                        id="btn-pull-supabase"
                        onClick={handlePullData}
                        disabled={syncStatus.type === 'pushing' || syncStatus.type === 'pulling'}
                        className="flex-1 flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 disabled:bg-slate-400 text-white font-semibold py-2 px-3 rounded-lg text-xs transition shadow-xs cursor-pointer"
                        title="Fetch existing sites and items from Supabase"
                      >
                        <ArrowDownLeft className="h-4 w-4" />
                        Pull Supabase to Local
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-amber-700 bg-amber-50 px-3 py-2 rounded-lg border border-amber-200/50 text-xs">
                      <HelpCircle className="h-4 w-4 text-amber-500" />
                      <span className="font-semibold">Local Storage Fallback Mode Active</span>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      To connect your real database, you need to provide your Supabase connection parameters. Below is a guide on how to configure this on your deployed domain on **Vercel** or locally in your environment.
                    </p>
                  </div>
                )}

                {/* Operation Progress Feedback */}
                {syncStatus.message && (
                  <div className={`mt-3 p-3 rounded-lg border text-xs flex items-start gap-2 ${
                    syncStatus.type === 'success' 
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                      : syncStatus.type === 'error' 
                      ? 'bg-rose-50 text-rose-800 border-rose-200' 
                      : 'bg-indigo-50 text-indigo-800 border-indigo-200'
                  }`}>
                    {syncStatus.type === 'success' ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 mt-0.5" />
                    ) : syncStatus.type === 'error' ? (
                      <AlertTriangle className="h-4 w-4 shrink-0 text-rose-500 mt-0.5" />
                    ) : (
                      <RefreshCw className="h-4 w-4 shrink-0 animate-spin text-indigo-500 mt-0.5" />
                    )}
                    <span>{syncStatus.message}</span>
                  </div>
                )}
              </div>

              {/* Vercel Environment Configuration Instructions */}
              <div className="space-y-2">
                <h4 className="font-bold text-slate-800 flex items-center gap-1.5 text-xs uppercase tracking-wider">
                  <Globe className="h-4 w-4 text-indigo-600" />
                  How to configure in Vercel (siyadshameed.co.in)
                </h4>
                <div className="bg-slate-900 text-slate-300 rounded-xl p-4 font-sans text-xs space-y-3.5 leading-relaxed">
                  <p>
                    Since your app is updated on GitHub and deployed on Vercel, adding Supabase credentials takes less than 2 minutes:
                  </p>
                  <ol className="list-decimal list-inside space-y-2 pl-1">
                    <li>
                      Go to your <strong className="text-white">Vercel Dashboard</strong> and open your project settings.
                    </li>
                    <li>
                      Navigate to the <strong className="text-white">Environment Variables</strong> tab.
                    </li>
                    <li>
                      Add the following two variables (making sure to select Production/Preview/Development environments):
                    </li>
                  </ol>
                  
                  <div className="space-y-2 pt-1">
                    <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between font-mono text-[11px]">
                      <div>
                        <span className="text-pink-400">Key:</span> <span className="text-emerald-400 font-semibold">VITE_SUPABASE_URL</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText('VITE_SUPABASE_URL');
                          setCopiedEnv('url');
                          setTimeout(() => setCopiedEnv(null), 1500);
                        }}
                        className="text-slate-500 hover:text-white transition"
                      >
                        {copiedEnv === 'url' ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>

                    <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between font-mono text-[11px]">
                      <div>
                        <span className="text-pink-400">Key:</span> <span className="text-emerald-400 font-semibold">VITE_SUPABASE_ANON_KEY</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText('VITE_SUPABASE_ANON_KEY');
                          setCopiedEnv('key');
                          setTimeout(() => setCopiedEnv(null), 1500);
                        }}
                        className="text-slate-500 hover:text-white transition"
                      >
                        {copiedEnv === 'key' ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-400 italic">
                    💡 Tip: Vite requires the <strong className="text-slate-300">VITE_</strong> prefix so these values can be read directly by the frontend in your browser! Once saved, trigger a redeploy of your project on Vercel to apply the changes.
                  </p>
                </div>
              </div>

              {/* Database Schema Setup Guide */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-800 flex items-center gap-1.5 text-xs uppercase tracking-wider">
                    <Terminal className="h-4 w-4 text-emerald-600" />
                    Supabase Database SQL Setup Script
                  </h4>
                  <button
                    type="button"
                    onClick={handleCopySql}
                    className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-1 px-2.5 rounded-lg text-xs font-semibold transition border border-slate-200 cursor-pointer"
                  >
                    {copiedSql ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy SQL
                      </>
                    )}
                  </button>
                </div>
                
                <p className="text-xs text-slate-500">
                  Run this SQL statement in the <strong className="text-slate-700">SQL Editor</strong> on your Supabase dashboard to create the tables, enable row-level security, and configure public permission policies:
                </p>

                <div className="relative">
                  <pre className="bg-slate-900 text-emerald-400 p-4 rounded-xl font-mono text-[11px] overflow-x-auto max-h-60 leading-normal border border-slate-800 select-all">
                    {SUPABASE_SQL_SETUP}
                  </pre>
                </div>
              </div>

            </div>

            {/* Footer buttons */}
            <div className="mt-4 pt-4 border-t border-slate-100 flex justify-end shrink-0">
              <button
                type="button"
                id="close-modal-btn"
                onClick={onClose}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2 px-4 rounded-lg text-xs transition cursor-pointer"
              >
                Close Settings
              </button>
            </div>

          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
};
