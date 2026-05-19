import React from 'react';

const NavItem = ({ icon: Icon, label, active, open, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
      active ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-100'
    }`}
  >
    <Icon size={20} className="shrink-0" />
    {open && <span className="font-medium text-sm truncate">{label}</span>}
  </button>
);

export default NavItem;