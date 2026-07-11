import { useState, useEffect } from 'react';
import { Site, InventoryItem, InventoryStatus } from './types';
import { initialSites, initialInventory } from './mockData';
import { StatsDashboard } from './components/StatsDashboard';
import { SiteList } from './components/SiteList';
import { SiteDetails } from './components/SiteDetails';
import { AddSiteModal } from './components/AddSiteModal';
import { AddInventoryModal } from './components/AddInventoryModal';
import { HardDrive, Server, ShieldCheck, RefreshCw, Layers, Database } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { LoginPortal } from './components/LoginPortal';
import { SupabaseModal } from './components/SupabaseModal';
import { 
  isSupabaseConfigured, 
  fetchSitesFromSupabase, 
  fetchInventoryFromSupabase,
  saveSitesToSupabase, 
  saveInventoryToSupabase,
  deleteSiteFromSupabase,
  deleteInventoryFromSupabase,
  guessCategoryFromName
} from './lib/supabase';


interface OperatorSession {
  name: string;
  email: string;
  role: 'Administrator' | 'System Operator';
  operatorId: string;
}

export default function App() {
  // --- States ---
  const [currentUser, setCurrentUser] = useState<OperatorSession | null>(null);
  const [sites, setSites] = useState<Site[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [selectedSiteId, setSelectedSiteId] = useState<string | null>(null);

  // Modal control states
  const [isSiteModalOpen, setIsSiteModalOpen] = useState(false);
  const [editingSite, setEditingSite] = useState<Site | null>(null);

  const [isInventoryModalOpen, setIsInventoryModalOpen] = useState(false);
  const [editingInventory, setEditingInventory] = useState<InventoryItem | null>(null);
  
  // Supabase states
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  const [isSupabaseConnected, setIsSupabaseConnected] = useState(false);

  // Sync state indication
  const [isSyncing, setIsSyncing] = useState(false);

  // --- Load initial data from localStorage or fallback to mockData ---
  useEffect(() => {
    const savedSites = localStorage.getItem('telecom_sites');
    const savedInventory = localStorage.getItem('telecom_inventory');
    const savedSession = localStorage.getItem('telecom_operator_session');

    if (savedSession) {
      try {
        setCurrentUser(JSON.parse(savedSession));
      } catch (e) {
        // Safe fallback
      }
    }

    // Safely parse sites
    let parsedSites: Site[] = [];
    try {
      if (savedSites) {
        parsedSites = JSON.parse(savedSites);
      }
    } catch (e) {
      console.warn('Failed to parse saved telecom sites', e);
    }

    if (Array.isArray(parsedSites) && parsedSites.length > 0) {
      // Auto-migrate: enrich with 4G parameters from initialSites if missing
      const enrichedSites = parsedSites.map(site => {
        const match = initialSites.find(s => s.code === site.code);
        if (match && !site.cefIp) {
          return {
            ...site,
            cefIp: match.cefIp,
            cefGwIp: match.cefGwIp,
            cefVlan: match.cefVlan,
            mask: match.mask
          };
        }
        return site;
      });

      // Ensure ALL 49 initialSites are present (by matching code)
      const existingCodes = new Set(enrichedSites.map(s => s.code));
      const missingInitial = initialSites.filter(s => !existingCodes.has(s.code));
      
      const finalSites = [...enrichedSites, ...missingInitial];

      setSites(finalSites);
      try {
        localStorage.setItem('telecom_sites', JSON.stringify(finalSites));
      } catch (e) {
        console.warn('Failed to save migrated sites to localStorage', e);
      }
    } else {
      setSites(initialSites);
      try {
        localStorage.setItem('telecom_sites', JSON.stringify(initialSites));
      } catch (e) {
        console.warn('Failed to save default sites to localStorage', e);
      }
    }

    // Safely parse inventory
    let parsedInventory: InventoryItem[] = [];
    try {
      if (savedInventory) {
        const rawInv = JSON.parse(savedInventory);
        if (Array.isArray(rawInv)) {
          parsedInventory = rawInv.map((item: any) => ({
            ...item,
            category: item.category || guessCategoryFromName(item.itemName),
          }));
        }
      }
    } catch (e) {
      console.warn('Failed to parse saved inventory', e);
    }

    if (parsedInventory.length > 0 && Array.isArray(parsedSites) && parsedSites.length > 4) {
      setInventory(parsedInventory);
    } else {
      setInventory(initialInventory);
      try {
        localStorage.setItem('telecom_inventory', JSON.stringify(initialInventory));
      } catch (e) {
        console.warn('Failed to save default inventory to localStorage', e);
      }
    }

    // --- Automatic Supabase Cloud Sync on Mount ---
    if (isSupabaseConfigured) {
      setIsSyncing(true);
      Promise.all([fetchSitesFromSupabase(), fetchInventoryFromSupabase()])
        .then(([remoteSites, remoteInventory]) => {
          if (remoteSites && remoteInventory) {
            setSites(remoteSites);
            setInventory(remoteInventory);
            localStorage.setItem('telecom_sites', JSON.stringify(remoteSites));
            localStorage.setItem('telecom_inventory', JSON.stringify(remoteInventory));
            setIsSupabaseConnected(true);
          }
        })
        .catch((err) => {
          console.warn('Auto-fetch from Supabase failed. DB schema might need setting up:', err.message);
        })
        .finally(() => {
          setIsSyncing(false);
        });
    }
  }, []);

  const handleLogin = (session: OperatorSession) => {
    setCurrentUser(session);
    localStorage.setItem('telecom_operator_session', JSON.stringify(session));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('telecom_operator_session');
  };

  const handleResetDatabase = () => {
    if (
      window.confirm(
        'Are you sure you want to restore the database to the 49 standard telecom sites listed in the specifications?'
      )
    ) {
      setSites(initialSites);
      setInventory(initialInventory);
      localStorage.setItem('telecom_sites', JSON.stringify(initialSites));
      localStorage.setItem('telecom_inventory', JSON.stringify(initialInventory));
      setSelectedSiteId(null);
      triggerSyncFlash();
    }
  };

  // --- Save to localStorage helper ---
  const saveSitesToLocal = (updatedSites: Site[]) => {
    setSites(updatedSites);
    localStorage.setItem('telecom_sites', JSON.stringify(updatedSites));
    triggerSyncFlash();

    if (isSupabaseConfigured) {
      saveSitesToSupabase(updatedSites).catch((err) => {
        console.warn('Supabase auto-sync failed (is the table created in Supabase?):', err.message);
      });
    }
  };

  const saveInventoryToLocal = (updatedInventory: InventoryItem[]) => {
    setInventory(updatedInventory);
    localStorage.setItem('telecom_inventory', JSON.stringify(updatedInventory));
    triggerSyncFlash();

    if (isSupabaseConfigured) {
      saveInventoryToSupabase(updatedInventory).catch((err) => {
        console.warn('Supabase auto-sync failed (is the table created in Supabase?):', err.message);
      });
    }
  };

  const triggerSyncFlash = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
    }, 600);
  };

  // --- Site operations ---
  const handleSaveSite = (siteData: Omit<Site, 'id' | 'createdAt'>) => {
    if (editingSite) {
      // Editing existing site
      const updatedSites = sites.map((s) =>
        s.id === editingSite.id ? { ...s, ...siteData } : s
      );
      saveSitesToLocal(updatedSites);
    } else {
      // Registering new site
      const newSite: Site = {
        ...siteData,
        id: `site-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      saveSitesToLocal([...sites, newSite]);
    }
    setEditingSite(null);
  };

  const handleDeleteSite = (siteId: string) => {
    // Delete site
    const updatedSites = sites.filter((s) => s.id !== siteId);
    saveSitesToLocal(updatedSites);

    // Delete associated inventory items
    const updatedInventory = inventory.filter((item) => item.siteId !== siteId);
    saveInventoryToLocal(updatedInventory);

    if (isSupabaseConfigured) {
      deleteSiteFromSupabase(siteId).catch((err) => {
        console.warn('Supabase delete failed:', err.message);
      });
    }

    // If currently looking at this deleted site, back out
    if (selectedSiteId === siteId) {
      setSelectedSiteId(null);
    }
  };

  const handleEditSiteClick = (site: Site) => {
    setEditingSite(site);
    setIsSiteModalOpen(true);
  };

  const handleAddNewSiteClick = () => {
    setEditingSite(null);
    setIsSiteModalOpen(true);
  };

  // --- Inventory operations ---
  const handleSaveInventory = (
    itemData: Omit<InventoryItem, 'id' | 'siteId' | 'lastUpdated'>
  ) => {
    if (!selectedSiteId) return;

    if (editingInventory) {
      // Editing existing item
      const updatedInventory = inventory.map((item) =>
        item.id === editingInventory.id
          ? {
              ...item,
              ...itemData,
              lastUpdated: new Date().toISOString(),
            }
          : item
      );
      saveInventoryToLocal(updatedInventory);
    } else {
      // Adding new item
      const newItem: InventoryItem = {
        ...itemData,
        id: `inv-${Date.now()}`,
        siteId: selectedSiteId,
        lastUpdated: new Date().toISOString(),
      };
      saveInventoryToLocal([...inventory, newItem]);
    }
    setEditingInventory(null);
  };

  const handleDeleteInventory = (itemId: string) => {
    const updatedInventory = inventory.filter((item) => item.id !== itemId);
    saveInventoryToLocal(updatedInventory);

    if (isSupabaseConfigured) {
      deleteInventoryFromSupabase(itemId).catch((err) => {
        console.warn('Supabase delete failed:', err.message);
      });
    }
  };

  const handleUpdateStatus = (itemId: string, status: InventoryStatus) => {
    const updatedInventory = inventory.map((item) =>
      item.id === itemId
        ? {
            ...item,
            status,
            lastUpdated: new Date().toISOString(),
          }
        : item
    );
    saveInventoryToLocal(updatedInventory);
  };

  const handleUpdateQuantity = (itemId: string, newQty: number) => {
    const updatedInventory = inventory.map((item) =>
      item.id === itemId
        ? {
            ...item,
            quantity: newQty,
            lastUpdated: new Date().toISOString(),
          }
        : item
    );
    saveInventoryToLocal(updatedInventory);
  };

  const handleEditInventoryClick = (item: InventoryItem) => {
    setEditingInventory(item);
    setIsInventoryModalOpen(true);
  };

  const handleAddInventoryClick = () => {
    setEditingInventory(null);
    setIsInventoryModalOpen(true);
  };

  // --- Retrieve Active Context ---
  const activeSite = sites.find((s) => s.id === selectedSiteId);

  if (!currentUser) {
    return <LoginPortal onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased flex flex-col">
      {/* Premium System Header */}
      <header className="bg-slate-900 text-white shrink-0 shadow-md">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg text-white shadow-xs">
              <Server className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-bold tracking-tight font-sans">
                Chathannoor infra sub division 2
              </h1>
              <p className="text-[11px] text-slate-400 font-medium">
                Infrastructure & Asset Management Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 flex-wrap justify-center sm:justify-end">
            {/* Database Restore Action */}
            <button
              type="button"
              id="reset-db-btn"
              onClick={handleResetDatabase}
              className="flex items-center gap-1.5 bg-indigo-900/40 hover:bg-indigo-900/80 text-indigo-200 border border-indigo-700/40 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase transition-all duration-150 cursor-pointer"
              title="Factory reset to the 49 standard sites"
            >
              <RefreshCw className="h-3 w-3 text-indigo-400" />
              Reset to 49 Sites
            </button>

            {/* Supabase Database Settings Trigger */}
            <button
              type="button"
              id="supabase-panel-btn"
              onClick={() => setIsSupabaseModalOpen(true)}
              className={`flex items-center gap-1.5 border px-2.5 py-1 rounded-md text-[10px] font-bold uppercase transition-all duration-150 cursor-pointer ${
                isSupabaseConfigured
                  ? isSupabaseConnected
                    ? 'bg-emerald-950/40 hover:bg-emerald-950/80 text-emerald-300 border-emerald-700/40 font-mono'
                    : 'bg-indigo-950/40 hover:bg-indigo-950/80 text-indigo-300 border-indigo-700/40 font-mono'
                  : 'bg-amber-950/40 hover:bg-amber-950/80 text-amber-300 border-amber-700/40 font-mono'
              }`}
              title="Configure Supabase Database integration"
            >
              <Database className="h-3 w-3 text-emerald-400" />
              {isSupabaseConfigured 
                ? isSupabaseConnected 
                  ? 'SUPABASE ONLINE' 
                  : 'SUPABASE DISCONNECTED' 
                : 'CONNECT SUPABASE'}
            </button>

            {/* Sync State Indicator */}
            <div className="flex items-center gap-1.5 bg-slate-800/80 px-2.5 py-1 rounded-md border border-slate-700/50">
              <div className={`h-1.5 w-1.5 rounded-full ${isSyncing ? 'bg-amber-400 animate-ping' : 'bg-emerald-400'}`} />
              <span className="text-[10px] font-semibold text-slate-300 font-mono">
                {isSyncing ? 'SAVING...' : 'SYNCED'}
              </span>
            </div>

            {/* Active User Session */}
            <div className="flex items-center gap-3 bg-slate-800/60 pl-3 pr-2 py-1.5 rounded-xl border border-slate-700/40">
              <div className="text-left leading-none">
                <p className="text-xs font-semibold text-slate-200">{currentUser.name}</p>
                <p className="text-[9px] text-indigo-400 font-mono mt-0.5 uppercase tracking-wide">
                  {currentUser.role} &bull; {currentUser.operatorId}
                </p>
              </div>
              <button
                type="button"
                id="logout-btn"
                onClick={handleLogout}
                className="bg-rose-900/40 hover:bg-rose-900/80 text-rose-200 border border-rose-800/40 px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all uppercase tracking-wider cursor-pointer"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6">
        <AnimatePresence mode="wait">
          {/* Global statistics dashboard visible at the top */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <StatsDashboard sites={sites} inventory={inventory} />
          </motion.div>

          {!selectedSiteId ? (
            /* Dashboard Site Grid / Site List View */
            <motion.div
              key="site-list-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <SiteList
                sites={sites}
                inventory={inventory}
                onSelectSite={setSelectedSiteId}
                onEditSite={handleEditSiteClick}
                onDeleteSite={handleDeleteSite}
                onAddNewSite={handleAddNewSiteClick}
              />
            </motion.div>
          ) : (
            /* Open Site's Specific Details View */
            activeSite && (
              <motion.div
                key={`site-details-view-${selectedSiteId}`}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
              >
                <SiteDetails
                  site={activeSite}
                  inventory={inventory}
                  onBack={() => setSelectedSiteId(null)}
                  onAddItem={handleAddInventoryClick}
                  onEditItem={handleEditInventoryClick}
                  onDeleteItem={handleDeleteInventory}
                  onUpdateStatus={handleUpdateStatus}
                  onUpdateQuantity={handleUpdateQuantity}
                />
              </motion.div>
            )
          )}
        </AnimatePresence>
      </main>

      {/* Modern Operations Footer */}
      <footer className="bg-slate-100 border-t border-slate-200 py-4 mt-12 text-center text-xs text-gray-500 shrink-0">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-semibold text-slate-600">
            <ShieldCheck className="h-4 w-4 text-indigo-600" />
            Secured Asset Verification Protocol
          </div>
          <p className="text-[11px] text-gray-400">
            Telecom Inventory Manager &bull; Local Sync Enabled &bull; v1.4.0
          </p>
        </div>
      </footer>

      {/* Modals */}
      <AddSiteModal
        isOpen={isSiteModalOpen}
        onClose={() => {
          setIsSiteModalOpen(false);
          setEditingSite(null);
        }}
        onSave={handleSaveSite}
        editingSite={editingSite}
      />

      <AddInventoryModal
        isOpen={isInventoryModalOpen}
        onClose={() => {
          setIsInventoryModalOpen(false);
          setEditingInventory(null);
        }}
        onSave={handleSaveInventory}
        editingItem={editingInventory}
        siteName={activeSite ? activeSite.name : ''}
      />

      <SupabaseModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
        localSites={sites}
        localInventory={inventory}
        onSyncComplete={(pulledSites, pulledInventory) => {
          setSites(pulledSites);
          setInventory(pulledInventory);
          localStorage.setItem('telecom_sites', JSON.stringify(pulledSites));
          localStorage.setItem('telecom_inventory', JSON.stringify(pulledInventory));
          setIsSupabaseConnected(true);
          triggerSyncFlash();
        }}
      />
    </div>
  );
}
