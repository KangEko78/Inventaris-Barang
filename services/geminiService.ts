
import { GoogleGenAI } from "@google/genai";
import { InventoryItem } from "../types";

const API_KEY = process.env.API_KEY || "";

export const analyzeInventoryStatus = async (items: InventoryItem[], context: string) => {
  if (!API_KEY) return "Sistem AI tidak tersedia karena API Key belum dikonfigurasi.";

  try {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    const prompt = `
      Anda adalah asisten manajemen inventaris sekolah SMPN 2 Kalibaru.
      Berdasarkan data berikut:
      ${JSON.stringify(items.map(i => ({ 
        Nama: i.namaBarang, 
        Jumlah: i.jumlah, 
        Kondisi: i.kondisi, 
        Ruang: i.ruangKelas 
      })))}

      Tugas: 
      Berikan ringkasan singkat dalam Bahasa Indonesia mengenai kondisi barang di ${context}. 
      Sebutkan barang apa saja yang perlu perhatian segera (Rusak Berat). 
      Gunakan nada profesional namun mudah dimengerti.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    return response.text || "Gagal mendapatkan analisis AI.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Terjadi kesalahan saat menghubungi asisten AI.";
  }
};
