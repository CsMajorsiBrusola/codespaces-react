import React, { useState } from 'react';
import {
  ZoomIn,
  RotateCcw,
  MousePointer2
} from 'lucide-react';

const WorkdeskView = ({ doc, onBack, onApprove, onFlagFraud, onFieldUpdate }) => {
  const [fields, setFields] = useState({
    firstName: doc?.fields?.firstName || doc?.name?.split(' ')[0]?.toUpperCase() || '',
    lastName: doc?.fields?.lastName || doc?.name?.split(' ')[1]?.toUpperCase() || '',
    docNumber: doc?.fields?.docNumber || '',
    expiry: doc?.fields?.expiry || '',
    dob: doc?.fields?.dob || ''
  });

  const fieldConfidences = doc?.fieldConfidences || {
    firstName: 94,
    lastName: 99,
    docNumber: doc?.confidence || 72,
    expiry: 91,
    dob: 88
  };

  const handleFieldChange = (fieldName, value) => {
    const updated = { ...fields, [fieldName]: value };
    setFields(updated);
    if (onFieldUpdate) {
      onFieldUpdate(doc.id, fieldName, value);
    }
  };

  const handleApproveClick = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/requests/${doc.id}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          fields,
          timestamp: new Date().toISOString()
        })
      });

      if (!response.ok) throw new Error('Failed to approve verification');
      const result = await response.json();
      console.log('Approval successful:', result);
      if (onApprove) onApprove(doc.id, fields);
      onBack();
    } catch (err) {
      console.error('Error approving verification:', err);
      alert('Failed to approve verification. Please try again.');
    }
  };

  const handleFlagClick = async () => {
    if (!confirm('Are you sure you want to flag this document as fraudulent?')) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/requests/${doc.id}/flag`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          reason: 'fraud',
          fields,
          timestamp: new Date().toISOString(),
          notes: 'Flagged by verification officer'
        })
      });

      if (!response.ok) throw new Error('Failed to flag document');
      const result = await response.json();
      console.log('Flag successful:', result);
      if (onFlagFraud) onFlagFraud(doc.id);
      onBack();
    } catch (err) {
      console.error('Error flagging document:', err);
      alert('Failed to flag document. Please try again.');
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-100">
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 p-6 relative flex flex-col">
          <div className="bg-slate-200 w-full h-full rounded-2xl border-2 border-dashed border-slate-300 relative flex items-center justify-center overflow-hidden">
            {doc?.imageUrl ? (
              <img src={doc.imageUrl} alt="Document preview" className="max-w-full max-h-full object-contain" />
            ) : (
              <div className="w-[500px] h-[310px] bg-white rounded-xl shadow-2xl relative overflow-hidden border border-slate-300 p-8 scale-110">
                <div className="flex justify-between border-b pb-2 mb-4">
                  <div className="font-bold text-[10px] text-slate-400 uppercase tracking-tighter">Verification Canvas / {doc?.type}</div>
                  <div className="font-bold text-[10px] text-slate-400">ID: {doc?.id}</div>
                </div>
                <div className="flex gap-6">
                  <div className="w-28 h-36 bg-slate-100 rounded border border-slate-200 relative">
                    <div className="absolute inset-0 border-2 border-emerald-400 opacity-30 bg-emerald-400/5"></div>
                  </div>
                  <div className="flex-1 space-y-4">
                    <OCRFieldHighlight label="SURNAME" value={fields.lastName} confidence={fieldConfidences.lastName} />
                    <OCRFieldHighlight label="GIVEN NAMES" value={fields.firstName} confidence={fieldConfidences.firstName} />
                    <OCRFieldHighlight label="DOC NUMBER" value={fields.docNumber} confidence={fieldConfidences.docNumber} warn={fieldConfidences.docNumber < 80} />
                  </div>
                </div>
              </div>
            )}

            <div className="absolute bottom-6 bg-white border border-slate-200 px-4 py-2 rounded-full shadow-lg flex items-center gap-6">
              <button className="p-1 hover:text-indigo-600"><ZoomIn size={18} /></button>
              <button className="p-1 hover:text-indigo-600"><RotateCcw size={18} /></button>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-tighter">Confidence Inspect Mode</span>
            </div>
          </div>
        </div>

        <div className="w-[420px] bg-white border-l border-slate-200 flex flex-col shadow-xl">
          <div className="p-6 overflow-y-auto flex-1">
            <div className="flex items-center gap-2 text-indigo-600 mb-6">
              <MousePointer2 size={18} />
              <h4 className="font-bold text-slate-800 uppercase tracking-wide text-xs">Confidence Audit</h4>
            </div>

            <div className="space-y-5">
              <VerificationInput
                label="First Name"
                value={fields.firstName}
                confidence={fieldConfidences.firstName}
                onChange={(v) => handleFieldChange('firstName', v)}
              />
              <VerificationInput
                label="Last Name"
                value={fields.lastName}
                confidence={fieldConfidences.lastName}
                onChange={(v) => handleFieldChange('lastName', v)}
              />
              <VerificationInput
                label="Document Number"
                value={fields.docNumber}
                confidence={fieldConfidences.docNumber}
                warn={fieldConfidences.docNumber < 80}
                onChange={(v) => handleFieldChange('docNumber', v)}
              />
              <VerificationInput
                label="Date of Birth"
                value={fields.dob}
                confidence={fieldConfidences.dob}
                onChange={(v) => handleFieldChange('dob', v)}
              />
              {fields.expiry && (
                <VerificationInput
                  label="Expiry Date"
                  value={fields.expiry}
                  confidence={fieldConfidences.expiry}
                  onChange={(v) => handleFieldChange('expiry', v)}
                />
              )}
            </div>

            <div className={`mt-8 p-4 rounded-xl border ${doc?.category === 'Investigate' ? 'bg-rose-50 border-rose-100' : 'bg-indigo-50 border-indigo-100'}`}>
              <h5 className={`text-[10px] font-bold uppercase mb-2 ${doc?.category === 'Investigate' ? 'text-rose-400' : 'text-indigo-400'}`}>
                Triage Insight
              </h5>
              <p className={`text-xs leading-relaxed ${doc?.category === 'Investigate' ? 'text-rose-900' : 'text-indigo-900'}`}>
                {doc?.category === 'Investigate'
                  ? 'SYSTEM ALERT: Multiple anomalies detected. Supervisor review required.'
                  : 'High confidence match. Verify visual string before approval.'}
              </p>
            </div>
          </div>

          <div className="p-6 border-t border-slate-100 bg-slate-50/30 space-y-3">
            <div className="flex gap-2">
              <button onClick={onBack} className="flex-1 bg-white border border-slate-200 text-slate-700 py-3 rounded-xl font-bold hover:bg-slate-50 transition-all text-xs">Cancel</button>
              <button onClick={handleFlagClick} className="flex-1 bg-white border border-rose-200 text-rose-600 py-3 rounded-xl font-bold hover:bg-rose-600 hover:text-white transition-all text-xs">Flag Fraud</button>
            </div>
            <button onClick={handleApproveClick} className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all text-sm flex items-center justify-center gap-2">
              Approve Verification
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const OCRFieldHighlight = ({ label, value, confidence, warn }) => (
  <div className={`p-1.5 rounded border border-transparent ${warn ? 'bg-rose-50' : 'bg-slate-50'}`}>
    <div className="text-[7px] font-bold text-slate-400 uppercase tracking-tighter">{label}</div>
    <div className="text-[11px] font-bold text-slate-800">{value}</div>
    <div className={`text-[7px] mt-1 inline-block px-1 rounded-sm text-white font-bold ${warn ? 'bg-rose-500' : 'bg-emerald-500'}`}>
      {confidence}% CONF
    </div>
  </div>
);

const VerificationInput = ({ label, value, confidence, warn, onChange }) => (
  <div className="group">
    <div className="flex justify-between items-center mb-1.5">
      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</label>
      <div className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${warn ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'}`}>
        {confidence}% Confidence
      </div>
    </div>
    <div className="relative">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full bg-white border ${warn ? 'border-rose-300 ring-2 ring-rose-50' : 'border-slate-200 group-hover:border-slate-300'} rounded-xl px-4 py-2.5 text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500`}
      />
    </div>
  </div>
);

export default WorkdeskView;