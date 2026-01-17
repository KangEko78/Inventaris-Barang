
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-blue-800 text-white shadow-lg">
      <div className="container mx-auto px-4 py-6 flex flex-col md:flex-row items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="bg-white p-2 rounded-full hidden md:block">
             <svg className="w-10 h-10 text-blue-800" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3zM5.89 12.55L12 15.89l6.11-3.34c.66-.36.89-1.19.53-1.85a1.51 1.51 0 00-2.07-.53L12 12.61l-4.57-2.5a1.51 1.51 0 00-2.07.53 1.51 1.51 0 00.53 1.91z" />
             </svg>
          </div>
          <div className="text-center md:text-left">
            <h1 className="text-2xl font-bold tracking-tight">Inventaris BARANG</h1>
            <p className="text-blue-100 text-sm font-medium">SMP NEGERI 2 KALIBARU</p>
          </div>
        </div>
        <div className="mt-4 md:mt-0 text-sm text-blue-100 bg-blue-900/50 px-4 py-2 rounded-lg">
          Sistem Informasi Sarana & Prasarana
        </div>
      </div>
    </header>
  );
};

export default Header;
