
import React, { useState, useEffect } from 'react';
import { InventoryItem, Kondisi, RuangKelas } from '../types';
import { PRE_FILLED_BARANG, RUANG_OPSI, RUANG_KELAS_LIST } from '../constants';

type ViewMode = 'SEMUA' | 'KELAS' | 'LAB' | 'PERPUS' | 'GURU' | 'TU' | 'GUDANG';

interface Props {
  onAdd: (item: Omit<InventoryItem, 'id' | 'tanggalUpdate'>) => void;
  viewMode: ViewMode;
}

const InventoryForm: React.FC<Props> = ({ onAdd, viewMode }) => {
  // Get filtered rooms based on viewMode
  const getAvailableRooms = (): RuangKelas[] => {
    if (viewMode === 'SEMUA') return RUANG_OPSI;
    if (viewMode === 'KELAS') return RUANG_KELAS_LIST;
    if (viewMode === 'LAB') return ['Laboratorium'];
    if (viewMode === 'PERPUS') return ['Perpustakaan'];
    if (viewMode === 'GURU') return ['Kantor Guru'];
    if (viewMode === 'TU') return ['Ruang Tata Usaha'];
    if (viewMode === 'GUDANG') return ['Gudang'];
    return RUANG_OPSI;
  };

  const availableRooms = getAvailableRooms();

  const [formData, setFormData] = useState({
    namaBarang: PRE_FILLED_BARANG[0],
    customNama: '',
    jumlah: 1,
    kondisi: Kondisi.Baik,
    keterangan: '',
    ruangKelas: availableRooms[0],
    useCustomName: false
  });

  // Reset room when viewMode changes to ensure it's always valid
  useEffect(() => {
    const rooms = getAvailableRooms();
    setFormData(prev => ({ ...prev, ruangKelas: rooms[0] }));
  }, [viewMode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalNama = formData.useCustomName ? formData.customNama : formData.namaBarang;
    
    if (!finalNama.trim()) {
      alert("Nama barang tidak boleh kosong.");
      return;
    }

    onAdd({
      namaBarang: finalNama,
      jumlah: formData.jumlah,
      kondisi: formData.kondisi,
      keterangan: formData.keterangan,
      ruangKelas: formData.ruangKelas,
    });
    
    // Reset specific fields
    setFormData(prev => ({ 
      ...prev, 
      customNama: '', 
      keterangan: '', 
      jumlah: 1,
      useCustomName: false 
    }));
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
      <h2 className="text-sm font-black mb-6 text-slate-800 uppercase tracking-widest flex items-center">
        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
          <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
          </svg>
        </div>
        Input Inventaris Baru
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1.5">
          <div className="flex justify-between items-end">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Nama Barang</label>
            <button 
              type="button"
              onClick={() => setFormData({...formData, useCustomName: !formData.useCustomName})}
              className="text-[10px] font-bold text-blue-600 hover:text-blue-800 transition-colors uppercase"
            >
              {formData.useCustomName ? "← Pilih dari daftar" : "+ Input Manual"}
            </button>
          </div>
          
          {!formData.useCustomName ? (
            <select 
              value={formData.namaBarang}
              onChange={(e) => setFormData({...formData, namaBarang: e.target.value})}
              className="w-full border-2 border-slate-100 rounded-xl px-4 py-3 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:outline-none bg-slate-50 text-slate-900 font-bold text-sm transition-all"
            >
              {PRE_FILLED_BARANG.map(item => <option key={item} value={item}>{item}</option>)}
            </select>
          ) : (
            <input 
              type="text"
              placeholder="Masukkan nama barang baru..."
              value={formData.customNama}
              onChange={(e) => setFormData({...formData, customNama: e.target.value})}
              className="w-full border-2 border-blue-100 rounded-xl px-4 py-3 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:outline-none bg-white text-black font-bold text-sm transition-all shadow-inner"
              required
              autoFocus
            />
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Ruang / Unit</label>
            <select 
              value={formData.ruangKelas}
              onChange={(e) => setFormData({...formData, ruangKelas: e.target.value as RuangKelas})}
              className="w-full border-2 border-slate-100 rounded-xl px-4 py-3 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:outline-none bg-slate-50 text-slate-900 font-bold text-xs transition-all cursor-pointer"
            >
              {availableRooms.map(ruang => <option key={ruang} value={ruang}>{ruang}</option>)}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Kondisi</label>
            <select 
              value={formData.kondisi}
              onChange={(e) => setFormData({...formData, kondisi: e.target.value as Kondisi})}
              className="w-full border-2 border-slate-100 rounded-xl px-4 py-3 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:outline-none bg-slate-50 text-slate-900 font-bold text-xs transition-all cursor-pointer"
            >
              <option value={Kondisi.Baik}>✅ {Kondisi.Baik}</option>
              <option value={Kondisi.RusakRingan}>⚠️ {Kondisi.RusakRingan}</option>
              <option value={Kondisi.RusakBerat}>❌ {Kondisi.RusakBerat}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Jumlah Unit</label>
            <input 
              type="number"
              min="1"
              value={formData.jumlah}
              onChange={(e) => setFormData({...formData, jumlah: parseInt(e.target.value) || 0})}
              className="w-full border-2 border-slate-100 rounded-xl px-4 py-3 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:outline-none bg-white text-black font-black text-lg shadow-sm"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Keterangan Tambahan</label>
          <textarea 
            rows={2}
            value={formData.keterangan}
            onChange={(e) => setFormData({...formData, keterangan: e.target.value})}
            className="w-full border-2 border-slate-100 rounded-xl px-4 py-3 focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:outline-none bg-white text-black text-sm transition-all shadow-sm"
            placeholder="Contoh: Lokasi di pojok kanan, kondisi luntur, dll..."
          />
        </div>

        <button 
          type="submit" 
          className="w-full bg-blue-700 text-white font-black py-4 rounded-xl shadow-lg hover:bg-blue-800 transition-all active:scale-[0.98] flex items-center justify-center space-x-2 text-sm tracking-widest"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
          <span>SIMPAN DATA</span>
        </button>
      </form>
    </div>
  );
};

export default InventoryForm;
