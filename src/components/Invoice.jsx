import React, { useState, useEffect, useRef } from 'react';
import { invoiceData as defaultData } from '../data/data';

const EditableText = ({ value, onChange, className, placeholder = "" }) => {
  return (
    <input
      type="text"
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      className={`bg-transparent border border-transparent hover:border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded px-1 -mx-1 outline-none transition-colors w-full print:border-transparent print:p-0 print:m-0 print:ring-0 print:bg-transparent ${className}`}
      placeholder={placeholder}
    />
  );
};

const EditableTextarea = ({ value, onChange, className, placeholder = "" }) => {
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [value]);

  return (
    <textarea
      ref={textareaRef}
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      className={`bg-transparent border border-transparent hover:border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded px-1 -mx-1 outline-none transition-colors w-full resize-none overflow-hidden print:border-transparent print:p-0 print:m-0 print:ring-0 print:bg-transparent ${className}`}
      placeholder={placeholder}
      rows={1}
    />
  );
};

export default function Invoice() {
  const [data, setData] = useState(() => {
    const saved = localStorage.getItem('invoiceData');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return defaultData;
      }
    }
    return defaultData;
  });

  useEffect(() => {
    localStorage.setItem('invoiceData', JSON.stringify(data));
  }, [data]);

  const resetData = () => {
    if (window.confirm("Are you sure you want to reset to default? All unsaved changes will be lost.")) {
      setData(defaultData);
      localStorage.removeItem('invoiceData');
    }
  };

  const updateData = (field, value) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const updateNested = (parent, field, value) => {
    setData(prev => ({
      ...prev,
      [parent]: { ...prev[parent], [field]: value }
    }));
  };

  const updateItem = (index, field, value) => {
    const newItems = [...data.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setData(prev => ({ ...prev, items: newItems }));
  };

  const addItem = () => {
    setData(prev => ({
      ...prev,
      items: [...prev.items, { title: "", description: "", qty: 1, rate: 0, features: [] }]
    }));
  };

  const removeItem = (index) => {
    const newItems = data.items.filter((_, i) => i !== index);
    setData(prev => ({ ...prev, items: newItems }));
  };

  const addFeature = (itemIndex) => {
    const newItems = [...data.items];
    if (!newItems[itemIndex].features) newItems[itemIndex].features = [];
    newItems[itemIndex].features.push("");
    setData(prev => ({ ...prev, items: newItems }));
  };

  const updateFeature = (itemIndex, featIndex, value) => {
    const newItems = [...data.items];
    newItems[itemIndex].features[featIndex] = value;
    setData(prev => ({ ...prev, items: newItems }));
  };

  const removeFeature = (itemIndex, featIndex) => {
    const newItems = [...data.items];
    newItems[itemIndex].features.splice(featIndex, 1);
    setData(prev => ({ ...prev, items: newItems }));
  };

  const formatNum = (num) => Number(num).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  
  const subtotal = data.items?.reduce((acc, item) => acc + (Number(item.qty || 0) * Number(item.rate || 0)), 0) || 0;
  const taxAmount = subtotal * (data.taxRate || 0);
  const total = subtotal + taxAmount;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans relative overflow-hidden flex justify-center py-10 px-4 sm:px-6 lg:px-8 print:bg-slate-50 print:py-0 print:px-0">
      
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-indigo-400 rounded-full mix-blend-multiply filter blur-[100px] opacity-40 animate-blob"></div>
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-400 rounded-full mix-blend-multiply filter blur-[100px] opacity-40 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-[-20%] left-[20%] w-[500px] h-[500px] bg-pink-400 rounded-full mix-blend-multiply filter blur-[100px] opacity-40 animate-blob animation-delay-4000"></div>
      </div>

      {/* Invoice Container */}
      <div className="w-full max-w-4xl bg-white/70 backdrop-blur-xl border border-white/60 shadow-2xl shadow-indigo-900/5 rounded-3xl z-10 p-8 sm:p-12 relative transition-all duration-500 hover:shadow-indigo-900/10 hover:bg-white/80 print:shadow-none print:bg-white/90 print:p-4 print:m-0">
        
        {/* Header Actions */}
        <div className="flex justify-between items-center mb-8 print:hidden">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30 text-white font-bold text-2xl tracking-tighter">
              {(data.developer?.name || '-').charAt(0)}
            </div>
            <div className="flex flex-col w-64">
              <EditableText 
                value={data.developer?.name} 
                onChange={(v) => updateNested('developer', 'name', v)}
                className="font-bold text-slate-800 text-lg leading-tight"
              />
              <EditableText 
                value={data.developer?.role} 
                onChange={(v) => updateNested('developer', 'role', v)}
                className="text-slate-500 text-sm font-medium"
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={resetData} 
              className="px-4 py-2 text-sm font-medium text-slate-500 hover:text-red-600 transition-colors bg-white hover:bg-red-50 border border-slate-200 hover:border-red-200 rounded-full"
            >
              Reset to Default
            </button>
            <button 
              onClick={() => window.print()} 
              className="group relative inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold tracking-wide text-white transition-all duration-300 ease-out bg-slate-900 border border-slate-800 rounded-full hover:bg-slate-800 hover:scale-[1.02] active:scale-95 shadow-xl shadow-slate-900/20 hover:shadow-slate-900/30 overflow-hidden"
            >
              <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-4 h-4 transition-transform group-hover:-translate-y-0.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              Save as PDF
            </button>
          </div>
        </div>

        {/* Invoice Header */}
        <div className="flex flex-col md:flex-row print:flex-row justify-between items-start pb-6 mb-8 gap-6 md:gap-0 print:gap-0 print:pb-4 print:mb-6">
          {/* Sender Info (Left) */}
          <div className="text-left flex flex-col w-full md:w-1/2">
            <EditableText 
              value={data.developer?.name} 
              onChange={(v) => updateNested('developer', 'name', v)}
              className="text-3xl font-bold text-slate-900 mb-3 tracking-tight print:text-2xl print:mb-2"
            />
            <div className="space-y-1 text-sm text-slate-500 font-medium print:space-y-0.5 print:text-xs">
              <EditableText 
                value={data.developer?.email} 
                onChange={(v) => updateNested('developer', 'email', v)}
              />
              <EditableText 
                value={data.developer?.phone} 
                onChange={(v) => updateNested('developer', 'phone', v)}
              />
              <EditableTextarea 
                value={data.developer?.location} 
                onChange={(v) => updateNested('developer', 'location', v)}
              />
            </div>
          </div>

          {/* Invoice Metadata (Right) */}
          <div className="text-left md:text-right print:text-right flex flex-col md:items-end print:items-end w-full md:w-1/2">
            <h1 className="text-5xl font-black tracking-tighter text-slate-900 mb-6 print:text-4xl print:mb-4">
              INVOICE
            </h1>
            <div className="grid grid-cols-[auto_auto] justify-end gap-x-6 gap-y-3 text-sm print:text-xs text-left w-full max-w-[280px]">
              <span className="text-slate-400 font-bold uppercase tracking-wider print:text-[10px] text-right mt-1.5">Invoice No.</span>
              <EditableText 
                value={data.invoiceNumber} 
                onChange={(v) => updateData('invoiceNumber', v)}
                className="text-slate-900 font-bold text-right"
              />
              
              <span className="text-slate-400 font-bold uppercase tracking-wider print:text-[10px] text-right mt-1.5">Date Issued</span>
              <EditableText 
                value={data.issueDate} 
                onChange={(v) => updateData('issueDate', v)}
                className="text-slate-900 font-bold text-right"
              />
              
              <span className="text-slate-400 font-bold uppercase tracking-wider print:text-[10px] text-right mt-1.5">Due Date</span>
              <EditableText 
                value={data.dueDate} 
                onChange={(v) => updateData('dueDate', v)}
                className="text-slate-900 font-bold text-right"
              />
            </div>
          </div>
        </div>

        {/* Client Info */}
        <div className="mb-8 bg-white/50 p-6 rounded-3xl border border-slate-100 shadow-sm print:mb-6 print:p-4">
          <div className="flex items-center gap-2 mb-3 print:mb-1.5">
            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center print:w-6 print:h-6">
              <svg className="w-4 h-4 text-slate-500 print:w-3 print:h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
            </div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest print:text-[10px]">Billed To</h3>
          </div>
          <EditableText 
            value={data.client?.name} 
            onChange={(v) => updateNested('client', 'name', v)}
            className="text-lg font-bold text-slate-900 mb-1 print:text-sm"
            placeholder="Client Name"
          />
          <EditableText 
            value={data.client?.contact} 
            onChange={(v) => updateNested('client', 'contact', v)}
            className="text-slate-600 text-sm font-medium mb-1 print:text-xs print:mb-0"
            placeholder="Client Contact/Domain"
          />
          <EditableTextarea 
            value={data.client?.address} 
            onChange={(v) => updateNested('client', 'address', v)}
            className="text-slate-500 text-sm leading-relaxed max-w-sm print:text-xs print:leading-normal"
            placeholder="Client Address"
          />
          <EditableText 
            value={data.client?.email} 
            onChange={(v) => updateNested('client', 'email', v)}
            className="text-indigo-600 font-medium mt-1 text-sm print:text-xs print:mt-0.5"
            placeholder="Client Email"
          />
        </div>

        {/* Line Items Table */}
        <div className="mb-8 overflow-hidden rounded-3xl border border-slate-200/60 shadow-sm print:mb-3">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200/60">
                <th className="py-4 px-5 print:py-1.5 print:px-3 w-[55%] text-xs font-bold text-slate-500 uppercase tracking-widest print:text-[10px]">Description</th>
                <th className="py-4 px-5 print:py-1.5 print:px-3 w-[15%] text-xs font-bold text-slate-500 uppercase tracking-widest text-center print:text-[10px]">Qty / Hrs</th>
                <th className="py-4 px-5 print:py-1.5 print:px-3 w-[15%] text-xs font-bold text-slate-500 uppercase tracking-widest text-right print:text-[10px]">Rate</th>
                <th className="py-4 px-5 print:py-1.5 print:px-3 w-[15%] text-xs font-bold text-slate-500 uppercase tracking-widest text-right print:text-[10px]">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.items?.map((item, index) => (
                <tr key={index} className="bg-white hover:bg-slate-50/80 transition-colors duration-200 group relative">
                  <td className="py-5 px-5 align-top print:py-2 print:px-3">
                    <div className="mb-3 print:mb-1">
                      <EditableText 
                        value={item.title} 
                        onChange={(v) => updateItem(index, 'title', v)}
                        className="font-bold text-slate-900 group-hover:text-indigo-700 transition-colors print:text-sm"
                        placeholder="Item Title"
                      />
                    </div>
                    {item.features !== undefined ? (
                      <ul className="space-y-2 print:space-y-0.5">
                        {item.features?.map((feat, i) => (
                          <li key={i} className="flex items-start text-sm text-slate-600 leading-relaxed print:text-[11px] print:leading-snug group/feat relative">
                            <span className="text-slate-400 mr-2 font-bold shrink-0 mt-0.5">•</span>
                            <EditableTextarea 
                              value={feat} 
                              onChange={(v) => updateFeature(index, i, v)}
                              className="text-justify"
                            />
                            <button onClick={() => removeFeature(index, i)} className="opacity-0 group-hover/feat:opacity-100 print:hidden ml-2 text-red-400 hover:text-red-600 p-1 shrink-0 transition-opacity">
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                            </button>
                          </li>
                        ))}
                        <li className="print:hidden">
                           <button onClick={() => addFeature(index)} className="text-indigo-500 hover:text-indigo-700 text-xs font-semibold flex items-center gap-1 mt-2 p-1 rounded hover:bg-indigo-50 transition-colors">
                             <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg>
                             Add Feature
                           </button>
                        </li>
                      </ul>
                    ) : (
                      <EditableTextarea 
                        value={item.description} 
                        onChange={(v) => updateItem(index, 'description', v)}
                        className="font-semibold text-slate-800 group-hover:text-indigo-700 transition-colors leading-relaxed print:text-[11px] print:leading-snug text-justify"
                        placeholder="Item Description"
                      />
                    )}
                  </td>
                  <td className="py-5 px-5 align-top print:py-2 print:px-3 text-center">
                    {item.qtyLabel !== undefined ? (
                      <EditableText 
                        value={item.qtyLabel} 
                        onChange={(v) => updateItem(index, 'qtyLabel', v)}
                        className="text-center text-slate-600 font-medium print:text-xs"
                      />
                    ) : (
                      <input
                        type="number"
                        value={item.qty}
                        onChange={(e) => updateItem(index, 'qty', e.target.value)}
                        className="w-16 bg-transparent border border-transparent hover:border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded px-1 outline-none transition-colors text-center text-slate-600 font-medium print:border-transparent print:p-0 print:m-0 print:ring-0 print:bg-transparent print:text-xs"
                      />
                    )}
                  </td>
                  <td className="py-5 px-5 align-top print:py-2 print:px-3 text-right">
                    {item.rateLabel !== undefined ? (
                      <EditableText 
                        value={item.rateLabel} 
                        onChange={(v) => updateItem(index, 'rateLabel', v)}
                        className="text-right text-slate-600 font-medium print:text-xs"
                      />
                    ) : (
                      <div className="flex items-center justify-end text-slate-600 font-medium print:text-xs">
                        <span className="mr-1">LKR</span>
                        <input
                          type="number"
                          value={item.rate}
                          onChange={(e) => updateItem(index, 'rate', e.target.value)}
                          className="w-24 bg-transparent border border-transparent hover:border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded px-1 outline-none transition-colors text-right print:border-transparent print:p-0 print:m-0 print:ring-0 print:bg-transparent"
                        />
                      </div>
                    )}
                  </td>
                  <td className="py-5 px-5 align-top print:py-2 print:px-3 text-right font-bold text-slate-900 print:text-xs">
                    {item.amountLabel !== undefined ? (
                      <EditableText 
                        value={item.amountLabel} 
                        onChange={(v) => updateItem(index, 'amountLabel', v)}
                        className="text-emerald-600 bg-emerald-50 px-2 py-1 rounded border border-emerald-100 print:bg-transparent print:border-none print:p-0 uppercase text-[10px] tracking-widest text-right"
                      />
                    ) : (
                      `LKR ${formatNum(Number(item.qty) * Number(item.rate))}`
                    )}
                    
                    {/* Delete Item Button */}
                    <button onClick={() => removeItem(index)} className="absolute top-4 -right-10 opacity-0 group-hover:opacity-100 group-hover:right-4 print:hidden text-red-400 hover:text-red-600 bg-red-50 hover:bg-red-100 p-2 rounded-full transition-all duration-300">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          <div className="bg-slate-50 border-t border-slate-200/60 p-3 print:hidden flex justify-center">
             <button onClick={addItem} className="text-indigo-600 hover:text-indigo-800 font-semibold text-sm flex items-center gap-2 px-4 py-2 rounded-full hover:bg-indigo-100 transition-colors">
               <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg>
               Add New Line Item
             </button>
          </div>
        </div>

        {/* Totals Section */}
        <div className="flex flex-col md:flex-row print:flex-row justify-between items-start gap-8 print:gap-3">
          <div className="w-full md:w-1/2 print:w-1/2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 print:mb-1.5 print:text-[10px]">Payment Instructions</h3>
            <div className="bg-gradient-to-br from-slate-50 to-slate-100/50 p-5 rounded-2xl border border-slate-200/50 shadow-inner relative overflow-hidden print:p-3 print:rounded-xl">
              <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-full blur-2xl opacity-50 pointer-events-none"></div>
              <div className="space-y-2 text-sm text-slate-600 relative z-10 print:space-y-1.5 print:text-xs">
                <div className="grid grid-cols-[100px_1fr] print:grid-cols-[70px_1fr] items-center gap-2"><span className="font-medium text-slate-500">Bank Name</span> <EditableText value={data.payment?.bankName} onChange={(v) => updateNested('payment', 'bankName', v)} className="font-semibold text-slate-800 bg-white px-3 py-1 rounded-lg border border-slate-100 print:py-0.5 print:px-2 print:bg-transparent print:border-none print:-ml-2" /></div>
                <div className="grid grid-cols-[100px_1fr] print:grid-cols-[70px_1fr] items-center gap-2"><span className="font-medium text-slate-500">Account Name</span> <EditableText value={data.payment?.accountName} onChange={(v) => updateNested('payment', 'accountName', v)} className="font-semibold text-slate-800 bg-white px-3 py-1 rounded-lg border border-slate-100 print:py-0.5 print:px-2 print:bg-transparent print:border-none print:-ml-2" /></div>
                <div className="grid grid-cols-[100px_1fr] print:grid-cols-[70px_1fr] items-center gap-2"><span className="font-medium text-slate-500">Account No</span> <EditableText value={data.payment?.accountNo} onChange={(v) => updateNested('payment', 'accountNo', v)} className="font-mono font-semibold text-slate-800 bg-white px-3 py-1 rounded-lg border border-slate-100 print:py-0.5 print:px-2 print:bg-transparent print:border-none print:-ml-2" /></div>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4 text-indigo-600 print:mt-2">
              <svg className="w-5 h-5 print:w-4 print:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              <p className="text-sm font-semibold italic print:text-xs">Thank you for your business!</p>
            </div>
          </div>
          
          <div className="w-full md:w-5/12 print:w-5/12">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 print:mb-1.5 print:text-[10px] invisible" aria-hidden="true">Totals</h3>
            <div className="bg-slate-900 rounded-3xl p-6 shadow-xl shadow-slate-900/20 text-white relative overflow-hidden group print:p-4 print:rounded-xl">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="space-y-3 relative z-10 print:space-y-1.5 print:text-sm">
                <div className="flex justify-between items-center text-slate-300">
                  <span className="font-medium">Subtotal</span>
                  <span className="font-semibold text-white">LKR {formatNum(subtotal)}</span>
                </div>
                {data.taxRate > 0 && (
                  <div className="flex justify-between items-center text-slate-300">
                    <span className="font-medium">Tax ({(data.taxRate * 100).toFixed(0)}%)</span>
                    <span className="font-semibold text-white">LKR {formatNum(taxAmount)}</span>
                  </div>
                )}
                <div className="pt-4 border-t border-slate-700/50 flex justify-between items-end mt-2 print:pt-2 print:mt-1">
                  <span className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1 print:text-[10px] print:mb-0">Total Due</span>
                  <span className="text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-300 print:text-xl">LKR {formatNum(total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      <style jsx="true">{`
        @keyframes shimmer {
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
    </div>
  );
}
