import React from 'react';
import { Heart } from 'lucide-react';

export default function Sidebar() {
  const menuItems = [
    { label: 'Marriage', active: true },
    { label: 'Dowry', active: false },
    { label: 'Divorce (Talaq)', active: false },
    { label: 'Divorce (Khula)', active: false },
    { label: 'Hindu Marriage Laws', active: false },
    { label: 'Christian Marriage Laws', active: false },
    { label: 'Sikh Marriage Laws', active: false },
  ];

  return (
    <aside className="fixed top-0 left-0 mt-16 w-64 border-r border-primary min-h-screen p-4 hidden lg:block bg-black">
      <div className="mb-6">
        <button className="w-full flex items-center space-x-2 px-4 py-2 rounded border border-primary text-primary">
          <Heart className="w-5 h-5" />
          <span>Marriage and Divorce</span>
        </button>
      </div>

      <nav className="space-y-2">
        {menuItems.map((item, index) => (
          <a
            key={index}
            href="#"
            className={`font-hedvig block px-4 py-2 rounded transition-colors ${
              item.active
                ? 'bg-primary text-white font-medium'
                : 'text-primary hover:bg-blackSecondary'
            }`}
          >
            {item.label}
          </a>
        ))}
      </nav>
    </aside>
  );
}