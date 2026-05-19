import React from 'react';
import { Clock, Zap, UserCheck, ShieldAlert } from 'lucide-react';
import StatCard from './StatCard';
import QueueTable from './QueueTable';

const DashboardContent = ({ requests, onVerify, stats, setView }) => (
  <div className="p-8 max-w-7xl mx-auto">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <StatCard label="Total Pending" value={stats.totalPending} icon={Clock} color="text-slate-500" />
      <StatCard label="Express Queue" value={stats.expressQueue} icon={Zap} color="text-emerald-500" />
      <StatCard label="Manual Review" value={stats.manualReview} icon={UserCheck} color="text-amber-500" />
      <StatCard label="Investigate/Flagged" value={stats.investigate} icon={ShieldAlert} color="text-rose-500" />
    </div>

    <div className="flex justify-between items-center mb-4">
      <h3 className="font-bold text-slate-100 text-lg">Latest Applications</h3>
      <button onClick={() => setView('queue')} className="text-indigo-400 text-sm font-semibold hover:underline">View All</button>
    </div>
    {requests.length === 0 ? (
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8 text-center text-slate-500">
        <p className="font-semibold text-slate-900 mb-2">No applications available</p>
      </div>
    ) : (
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <QueueTable requests={requests.slice(0, 5)} onVerify={onVerify} compact />
      </div>
    )}
  </div>
);

export default DashboardContent;