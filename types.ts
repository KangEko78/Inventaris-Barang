
export enum Kondisi {
  Baik = 'Baik',
  RusakRingan = 'Rusak Ringan',
  RusakBerat = 'Rusak Berat'
}

export type RuangKelas = 
  | 'VII A' | 'VII B' | 'VII C' | 'VII D'
  | 'VIII A' | 'VIII B' | 'VIII C' | 'VIII D'
  | 'IX A' | 'IX B' | 'IX C' | 'IX D'
  | 'Laboratorium' | 'Perpustakaan' | 'Kantor Guru' | 'Ruang Tata Usaha' | 'Gudang';

export interface InventoryItem {
  id: number; // Represents 'No' in requirements
  namaBarang: string;
  jumlah: number;
  kondisi: Kondisi;
  keterangan: string;
  ruangKelas: RuangKelas;
  tanggalUpdate: string;
}

export interface InventoryFilters {
  ruangKelas: RuangKelas | 'Semua';
  kondisi: Kondisi | 'Semua';
  search: string;
}
