
import { Kondisi, RuangKelas } from './types';

export const PRE_FILLED_BARANG = [
  'Bangku Siswa',
  'Kursi Siswa',
  'Jam',
  'Gambar Presiden',
  'Gambar Garuda',
  'Rak Al-Qur’an',
  'Gantungan Sapu',
  'Sapu',
  'Alat Pel',
  'SulaK',
  'Mading',
  'Papan Tulis',
  'Meja Guru',
  'Kursi Guru',
  'Lemari Arsip',
  'Komputer',
  'Printer',
  'AC',
  'Kipas Angin'
];

export const RUANG_KELAS_LIST: RuangKelas[] = [
  'VII A', 'VII B', 'VII C', 'VII D',
  'VIII A', 'VIII B', 'VIII C', 'VIII D',
  'IX A', 'IX B', 'IX C', 'IX D'
];

export const RUANG_FASILITAS_LIST: RuangKelas[] = [
  'Laboratorium', 'Perpustakaan', 'Kantor Guru', 'Ruang Tata Usaha', 'Gudang'
];

export const RUANG_OPSI: RuangKelas[] = [
  ...RUANG_KELAS_LIST,
  ...RUANG_FASILITAS_LIST
];

export const KONDISI_OPSI: Kondisi[] = [
  Kondisi.Baik,
  Kondisi.RusakRingan,
  Kondisi.RusakBerat
];
