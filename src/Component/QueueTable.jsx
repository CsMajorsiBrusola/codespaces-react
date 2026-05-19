import React from 'react';

const QueueTable = ({ requests, onVerify, compact }) => (
  <div className="overflow-x-auto h-full min-h-full">
    <table className="w-full text-left border-collapse h-full">
      <thead className="bg-slate-50 border-b border-slate-100">
        <tr className="text-slate-400 text-[11px] uppercase tracking-wider font-bold">
          <th className="pl-8 pr-4 py-4">Request ID</th>
          <th className="px-4 py-4">Applicant</th>
          <th className="px-4 py-4">Document Type</th>
          <th className="px-4 py-4 text-center">Triage</th>
          {!compact && <th className="px-4 py-4">Submitted</th>}
          <th className="px-4 py-4">Confidence Score</th>
          <th className="pl-4 pr-8 py-4 text-right">Action</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {requests.length === 0 ? (
          <tr>
            <td colSpan="7" className="text-center py-12 text-slate-400">
              No verification requests found
            </td>
          </tr>
        ) : (
          requests.map((req) => (
            <tr key={req.id} className="hover:bg-slate-50/80 transition-colors">
              <td className="pl-8 pr-4 py-4 font-mono text-xs text-indigo-600 font-bold">{req.id}</td>
              <td className="px-4 py-4 font-semibold text-slate-800">{req.name}</td>
              <td className="px-4 py-4">
                <span className="text-slate-600 text-xs font-medium">{req.type}</span>
              </td>
              <td className="px-4 py-4 text-center">
                <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-tighter ${
                  req.category === 'Express' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                  req.category === 'Review' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' :
                  'bg-rose-50 text-rose-600 border border-rose-100'
                }`}>
                  {req.category}
                </span>
              </td>
              {!compact && <td className="px-4 py-4 text-slate-500 text-xs">
                {new Date(req.date).toLocaleDateString()}
              </td>}
              <td className="px-4 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-20 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${req.confidence > 80 ? 'bg-emerald-500' : req.confidence > 50 ? 'bg-amber-500' : 'bg-rose-500'}`}
                      style={{ width: `${req.confidence}%` }}
                    ></div>
                  </div>
                  <span className={`text-xs font-bold ${req.confidence > 80 ? 'text-emerald-600' : req.confidence > 50 ? 'text-amber-600' : 'text-rose-600'}`}>
                    {req.confidence}%
                  </span>
                </div>
              </td>
              <td className="pl-4 pr-8 py-4 text-right">
                <button
                  onClick={() => onVerify(req)}
                  className="bg-indigo-600 text-white px-5 py-1.5 rounded-lg text-xs font-bold hover:bg-indigo-700 shadow-sm transition-all whitespace-nowrap"
                >
                  Inspect
                </button>
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
);

export default QueueTable;