import React from 'react';

const TriageTab = ({ active, onClick, icon: Icon, label, count, color }) => {
  const colors = {
    indigo: active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'bg-white text-slate-600 hover:bg-slate-50',
    emerald: active ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-100' : 'bg-white text-slate-600 hover:bg-slate-50',
    amber: active ? 'bg-amber-500 text-white shadow-lg shadow-amber-100' : 'bg-white text-slate-600 hover:bg-slate-50',
    rose: active ? 'bg-rose-500 text-white shadow-lg shadow-rose-100' : 'bg-white text-slate-600 hover:bg-slate-50'
  };

  const iconColors = {
    indigo: 'text-indigo-500',
    emerald: 'text-emerald-500',
    amber: 'text-amber-500',
    rose: 'text-rose-500'
  };

  return (
    <button
      onClick={onClick}
      className={`p-4 rounded-2xl border border-slate-200 transition-all flex flex-col gap-2 text-left ${colors[color]}`}
    >
      <div className="flex justify-between items-center">
        <Icon size={20} className={active ? 'text-white' : (iconColors[color] || 'text-slate-500')} />
        <span className={`text-lg font-bold ${active ? 'text-white' : 'text-slate-800'}`}>{count}</span>
      </div>
      <span className="text-[11px] font-bold uppercase tracking-wider">{label}</span>
    </button>
  );
};

export default TriageTab;