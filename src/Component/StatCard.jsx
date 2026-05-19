import React from 'react';

const StatCard = ({ label, value, icon: Icon, color }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm transition-transform hover:scale-[1.02]">
    <div className={`p-2 w-fit rounded-lg bg-slate-50 ${color} mb-4`}>
      <Icon size={24} />
    </div>
    <p className="text-2xl font-bold text-slate-800">{value}</p>
    <p className="text-sm text-slate-500 font-medium">{label}</p>
  </div>
);

export default StatCard;