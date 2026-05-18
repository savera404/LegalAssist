"use client";

import { useState } from "react";
import { Menu } from "lucide-react";

const menuItems = [
  "Marriage",
  "Dowry",
  "Divorce (Talaq)",
  "Divorce (Khula)",
  "Hindu Marriage Laws",
  "Christian Marriage Laws",
  "Sikh Marriage Laws",
];

export default function Sidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile toggle button */}
      <button
        className="md:hidden flex items-center gap-2 bg-amber-600 text-white px-4 py-2 rounded-md mb-4"
        onClick={() => setOpen(!open)}
      >
        <Menu size={20} />
        <span>{open ? "Close Menu" : "Menu"}</span>
      </button>

      {/* Sidebar */}
      <aside
        className={`${
          open ? "block" : "hidden"
        } md:block bg-gray-900 border border-gray-700 text-white rounded-xl md:w-64 w-full p-4 md:p-6`}
      >
        <h2 className="text-lg font-semibold mb-4 text-amber-400">
          Marriage and Divorce
        </h2>

        <ul className="space-y-2">
          {menuItems.map((item, index) => (
            <li
              key={index}
              className={`cursor-pointer px-3 py-2 rounded-md hover:bg-amber-600 hover:text-white transition-colors ${
                index === 0 ? "bg-amber-600" : "bg-gray-800"
              }`}
            >
              {item}
            </li>
          ))}
        </ul>
      </aside>
    </>
  );
}
