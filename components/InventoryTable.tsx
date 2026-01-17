
import React from 'react';
import { InventoryItem, Kondisi } from '../types';

interface Props {
  items: InventoryItem[];
  onDelete: (id: number) => void;
  onUpdate: (id: number, updates: Partial<InventoryItem>) => void;
}

const InventoryTable: React.FC<Props> = ({ items, onDelete, onUpdate }) => {
  if (items.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center text-slate-500">
        <p className="text-lg">Tidak ada data ditemukan untuk filter ini.</p>
      </div>
    );
  }

  const getKondisiStyle = (k: Kondisi) => {
    switch (k) {
      case Kondisi.Baik: return "bg-green-100 text-green-700 border-green-200";
      case Kondisi.RusakRingan: return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case Kondisi.RusakBerat: return "bg-red-100 text-red-700 border-red-200";
      default: return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  const handleEditJumlah = (item: InventoryItem) => {
    const newJumlah = prompt(`Ubah jumlah untuk ${item.namaBarang}:`, item.jumlah.toString());
    if (newJumlah !== null && !isNaN(parseInt(newJumlah))) {
      onUpdate(item.id, { jumlah: parseInt(newJumlah) });
    }
  };

  const handleEditKeterangan = (item: InventoryItem) => {
    const newKet = prompt(`Ubah keterangan untuk ${item.namaBarang}:`, item.keterangan);
    if (newKet !== null) {
      onUpdate(item.id, { keterangan: newKet });
    }
  };

  return (
    <div className="space-y-4">
      {/* Desktop Table View */}
      <div className="hidden md:block overflow-hidden bg-white rounded-xl shadow-sm border border-slate-200">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider w-12 text-center">No</th>
              <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Barang</th>
              <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Ruang</th>
              <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Jumlah</th>
              <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Kondisi</th>
              <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item, index) => (
              <tr key={item.id} className="hover:bg-blue-50/30 transition-colors">
                <td className="px-4 py-4 text-sm text-slate-400 font-mono text-center">{index + 1}</td>
                <td className="px-4 py-4">
                  <div className="font-semibold text-slate-800">{item.namaBarang}</div>
                  <div className="text-xs text-black bg-white inline-block px-1 rounded truncate max-w-[200px]" title={item.keterangan}>
                    {item.keterangan || <span className="italic text-slate-300">Tanpa keterangan</span>}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-[10px] font-bold uppercase border border-blue-100">
                    {item.ruangKelas}
                  </span>
                </td>
                <td className="px-4 py-4 text-sm font-black text-black text-center bg-white/50">{item.jumlah}</td>
                <td className="px-4 py-4">
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase border ${getKondisiStyle(item.kondisi)}`}>
                    {item.kondisi}
                  </span>
                </td>
                <td className="px-4 py-4 text-right">
                  <div className="flex justify-end space-x-1">
                    <button 
                      onClick={() => handleEditJumlah(item)}
                      className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit Jumlah"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button 
                      onClick={() => { if(confirm('Hapus item ini?')) onDelete(item.id); }}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Hapus"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-3">
        {items.map((item, index) => (
          <div key={item.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-start mb-2">
              <div>
                <span className="text-[10px] font-mono text-slate-400">#{index + 1}</span>
                <h3 className="font-bold text-slate-800 text-lg">{item.namaBarang}</h3>
              </div>
              <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase border ${getKondisiStyle(item.kondisi)}`}>
                {item.kondisi}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 mb-3">
              <div className="bg-slate-50 p-2 rounded-lg">
                <p className="text-[10px] text-slate-400 uppercase font-bold">Ruang</p>
                <p className="text-sm font-semibold text-blue-700">{item.ruangKelas}</p>
              </div>
              <div className="bg-white p-2 rounded-lg border border-slate-200">
                <p className="text-[10px] text-slate-400 uppercase font-bold">Jumlah</p>
                <p className="text-sm font-black text-black">{item.jumlah}</p>
              </div>
            </div>
            {item.keterangan && (
              <div className="mb-4 text-xs text-black bg-white p-2 rounded border border-slate-200">
                <span className="font-bold text-slate-500 mr-1 italic">Keterangan:</span> {item.keterangan}
              </div>
            )}
            <div className="flex space-x-2 pt-3 border-t border-slate-100">
              <button 
                onClick={() => handleEditJumlah(item)}
                className="flex-1 flex items-center justify-center space-x-1 py-2 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <span>Edit Jumlah</span>
              </button>
              <button 
                onClick={() => handleEditKeterangan(item)}
                className="flex-1 flex items-center justify-center space-x-1 py-2 bg-slate-100 text-slate-700 rounded-lg text-xs font-bold"
              >
                <span>Edit Ket.</span>
              </button>
              <button 
                onClick={() => { if(confirm('Hapus item ini?')) onDelete(item.id); }}
                className="w-10 flex items-center justify-center py-2 bg-red-50 text-red-600 rounded-lg"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default InventoryTable;
