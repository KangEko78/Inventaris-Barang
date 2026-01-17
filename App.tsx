
import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import InventoryForm from './components/InventoryForm';
import InventoryTable from './components/InventoryTable';
import { InventoryItem, RuangKelas, Kondisi, InventoryFilters } from './types';
import { RUANG_OPSI, KONDISI_OPSI, RUANG_KELAS_LIST } from './constants';
import { analyzeInventoryStatus } from './services/geminiService';

type ViewMode = 'SEMUA' | 'KELAS' | 'LAB' | 'PERPUS' | 'GURU' | 'TU' | 'GUDANG';

const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('SEMUA');
  const [items, setItems] = useState<InventoryItem[]>(() => {
    const saved = localStorage.getItem('smpn2k_inventory');
    return saved ? JSON.parse(saved) : [];
  });

  const [filters, setFilters] = useState<InventoryFilters>({
    ruangKelas: 'Semua',
    kondisi: 'Semua',
    search: ''
  });

  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    localStorage.setItem('smpn2k_inventory', JSON.stringify(items));
  }, [items]);

  // Determine if a room belongs to the current view mode
  const isRoomInView = (room: RuangKelas, mode: ViewMode): boolean => {
    if (mode === 'SEMUA') return true;
    if (mode === 'KELAS') return RUANG_KELAS_LIST.includes(room);
    if (mode === 'LAB') return room === 'Laboratorium';
    if (mode === 'PERPUS') return room === 'Perpustakaan';
    if (mode === 'GURU') return room === 'Kantor Guru';
    if (mode === 'TU') return room === 'Ruang Tata Usaha';
    if (mode === 'GUDANG') return room === 'Gudang';
    return false;
  };

  // Reset room filter if it's no longer valid for the selected view
  useEffect(() => {
    if (filters.ruangKelas !== 'Semua' && !isRoomInView(filters.ruangKelas as RuangKelas, viewMode)) {
      setFilters(prev => ({ ...prev, ruangKelas: 'Semua' }));
    }
    setAiAnalysis(null);
  }, [viewMode]);

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      if (!isRoomInView(item.ruangKelas, viewMode)) return false;

      const matchRuang = filters.ruangKelas === 'Semua' || item.ruangKelas === filters.ruangKelas;
      const matchKondisi = filters.kondisi === 'Semua' || item.kondisi === filters.kondisi;
      const matchSearch = item.namaBarang.toLowerCase().includes(filters.search.toLowerCase());
      return matchRuang && matchKondisi && matchSearch;
    });
  }, [items, filters, viewMode]);

  const statsByRoom = useMemo(() => {
    const stats: Record<string, number> = {};
    items.filter(i => isRoomInView(i.ruangKelas, viewMode)).forEach(item => {
      stats[item.ruangKelas] = (stats[item.ruangKelas] || 0) + item.jumlah;
    });
    return Object.entries(stats).sort((a, b) => b[1] - a[1]);
  }, [items, viewMode]);

  const maxCount = Math.max(...statsByRoom.map(s => s[1]), 1);

  const handleAddItem = (newItem: Omit<InventoryItem, 'id' | 'tanggalUpdate'>) => {
    const item: InventoryItem = {
      ...newItem,
      id: Date.now(),
      tanggalUpdate: new Date().toISOString()
    };
    setItems(prev => [item, ...prev]);
  };

  const handleDeleteItem = (id: number) => {
    setItems(prev => prev.filter(i => i.id !== id));
  };

  const handleUpdateItem = (id: number, updates: Partial<InventoryItem>) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, ...updates, tanggalUpdate: new Date().toISOString() } : i));
  };

  const handleAiAnalysis = async () => {
    if (filteredItems.length === 0) return;
    setIsAnalyzing(true);
    const context = filters.ruangKelas === 'Semua' ? `Halaman ${viewMode}` : `Ruang ${filters.ruangKelas}`;
    const analysis = await analyzeInventoryStatus(filteredItems, context);
    setAiAnalysis(analysis);
    setIsAnalyzing(false);
  };

  const exportToCSV = () => {
    if (items.length === 0) return;
    
    const itemsToExport = items
      .filter(i => isRoomInView(i.ruangKelas, viewMode))
      .sort((a, b) => a.ruangKelas.localeCompare(b.ruangKelas));

    if (itemsToExport.length === 0) {
      alert("Tidak ada data untuk diekspor pada halaman ini.");
      return;
    }

    const headers = ['No', 'Ruang', 'Nama Barang', 'Jumlah', 'Kondisi', 'Keterangan', 'Tanggal Update'];
    const rows = itemsToExport.map((item, index) => [
      index + 1,
      item.ruangKelas,
      item.namaBarang,
      item.jumlah,
      item.kondisi,
      `"${item.keterangan.replace(/"/g, '""')}"`,
      new Date(item.tanggalUpdate).toLocaleDateString('id-ID')
    ]);

    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Inventaris_${viewMode}_SMPN2K_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const navItems: { mode: ViewMode; label: string; icon: string }[] = [
    { mode: 'SEMUA', label: 'SEMUA', icon: '📋' },
    { mode: 'KELAS', label: 'RUANG KELAS', icon: '🏫' },
    { mode: 'LAB', label: 'LABORATORIUM', icon: '🧪' },
    { mode: 'PERPUS', label: 'PERPUSTAKAAN', icon: '📚' },
    { mode: 'GURU', label: 'RUANG GURU', icon: '☕' },
    { mode: 'TU', label: 'RUANG TU', icon: '📎' },
    { mode: 'GUDANG', label: 'GUDANG', icon: '📦' },
  ];

  return (
    <div className="min-h-screen bg-slate-100 pb-12">
      <Header />
      
      {/* Navigation Menu */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-40 overflow-x-auto no-scrollbar shadow-sm">
        <div className="container mx-auto px-4 flex space-x-1 py-2">
          {navItems.map((nav) => (
            <button
              key={nav.mode}
              onClick={() => setViewMode(nav.mode)}
              className={`whitespace-nowrap px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex flex-col items-center justify-center min-w-[100px] border-2 ${
                viewMode === nav.mode 
                ? 'bg-blue-600 text-white border-blue-700 shadow-md' 
                : 'bg-slate-50 text-slate-500 border-transparent hover:bg-slate-200'
              }`}
            >
              <span className="text-xl mb-1">{nav.icon}</span>
              {nav.label}
            </button>
          ))}
        </div>
      </div>

      <main className="container mx-auto px-4 mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar: Form & Stats */}
        <div className="lg:col-span-4 space-y-6">
          <InventoryForm onAdd={handleAddItem} viewMode={viewMode} />
          
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Statistik Halaman Ini</h3>
            
            {statsByRoom.length > 0 ? (
              <div className="space-y-4">
                {statsByRoom.map(([room, count]) => (
                  <div key={room} className="group">
                    <div className="flex justify-between text-[11px] font-bold text-slate-700 mb-1">
                      <span>{room}</span>
                      <span className="bg-slate-100 px-2 py-0.5 rounded text-blue-600">{count} unit</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200 shadow-inner">
                      <div 
                        className="bg-blue-600 h-full transition-all duration-700 ease-out group-hover:bg-blue-500" 
                        style={{ width: `${(count / maxCount) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center border-2 border-dashed border-slate-100 rounded-xl">
                <p className="text-xs text-slate-400 font-medium">Belum ada data barang di sini.</p>
              </div>
            )}

            <div className="mt-10 space-y-3">
              <button 
                onClick={handleAiAnalysis}
                disabled={isAnalyzing || filteredItems.length === 0}
                className="w-full bg-blue-700 text-white py-3.5 rounded-xl text-xs font-black flex items-center justify-center space-x-2 hover:bg-blue-800 transition-all shadow-lg active:scale-95 disabled:opacity-50"
              >
                {isAnalyzing ? (
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/><path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd"/></svg>
                )}
                <span>ANALISIS AI HALAMAN {viewMode}</span>
              </button>

              <button 
                onClick={exportToCSV}
                disabled={items.length === 0}
                className="w-full bg-white border-2 border-slate-800 text-slate-800 py-3.5 rounded-xl text-xs font-black flex items-center justify-center space-x-2 hover:bg-slate-800 hover:text-white transition-all active:scale-95 disabled:opacity-50 shadow-sm"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                <span>UNDUH LAPORAN {viewMode}</span>
              </button>
            </div>
          </div>

          {aiAnalysis && (
            <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-500 relative ring-4 ring-blue-500/20">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center space-x-2">
                  <span className="flex h-2 w-2 rounded-full bg-blue-500 animate-pulse"></span>
                  <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400">Ringkasan Cerdas AI</h4>
                </div>
                <button onClick={() => setAiAnalysis(null)} className="text-slate-500 hover:text-white transition-colors">✕</button>
              </div>
              <p className="text-xs leading-relaxed font-medium text-slate-200 whitespace-pre-line">{aiAnalysis}</p>
            </div>
          )}
        </div>

        {/* Content: List & Filter */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col sm:flex-row gap-4">
             <div className="flex-1 relative">
                <input 
                  type="text" 
                  placeholder="Cari barang..." 
                  value={filters.search}
                  onChange={(e) => setFilters({...filters, search: e.target.value})}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:outline-none text-sm transition-all"
                />
                <svg className="w-5 h-5 absolute left-3 top-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
             </div>
             <div className="flex gap-2">
                <select 
                  value={filters.ruangKelas}
                  onChange={(e) => setFilters({...filters, ruangKelas: e.target.value as RuangKelas | 'Semua'})}
                  className="flex-1 min-w-[140px] px-3 py-3 bg-white border border-slate-200 rounded-xl text-[11px] font-black uppercase tracking-wider focus:ring-4 focus:ring-blue-100 focus:outline-none transition-all cursor-pointer"
                >
                  <option value="Semua">🏠 SEMUA RUANG</option>
                  {RUANG_OPSI.filter(r => isRoomInView(r, viewMode)).map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
                <select 
                  value={filters.kondisi}
                  onChange={(e) => setFilters({...filters, kondisi: e.target.value as Kondisi | 'Semua'})}
                  className="flex-1 min-w-[140px] px-3 py-3 bg-white border border-slate-200 rounded-xl text-[11px] font-black uppercase tracking-wider focus:ring-4 focus:ring-blue-100 focus:outline-none transition-all cursor-pointer"
                >
                  <option value="Semua">📦 KONDISI</option>
                  {KONDISI_OPSI.map(k => <option key={k} value={k}>{k}</option>)}
                </select>
             </div>
          </div>

          <div className="flex items-center justify-between px-2">
            <h3 className="text-slate-900 font-black text-xs uppercase tracking-[0.1em] flex items-center">
              <span>LIST INVENTARIS</span>
              <span className="mx-2 text-slate-300">•</span>
              <span className="text-blue-600">{viewMode}</span>
              <span className="ml-3 bg-blue-100 text-blue-700 text-[10px] px-2.5 py-1 rounded-full font-black">
                {filteredItems.length}
              </span>
            </h3>
            {items.length > 0 && (
               <button 
                onClick={() => { if(confirm('⚠️ PERHATIAN: Ini akan menghapus SELURUH data inventaris dari browser ini. Lanjutkan?')) setItems([]); }}
                className="text-[9px] font-black text-red-400 hover:text-red-600 uppercase tracking-widest bg-red-50 px-3 py-1.5 rounded-lg transition-colors"
              >
                KOSONGKAN DATA
              </button>
            )}
          </div>

          <InventoryTable 
            items={filteredItems} 
            onDelete={handleDeleteItem} 
            onUpdate={handleUpdateItem} 
          />
        </div>
      </main>

      <footer className="mt-12 text-center">
        <div className="inline-block p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
           <p className="text-slate-400 text-[9px] font-black uppercase tracking-[0.3em]">SMP Negeri 2 Kalibaru • Sistem Inventaris Terpadu v2.0</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
