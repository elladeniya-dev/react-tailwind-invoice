import React from 'react';
import { invoiceData } from '../data/data';

export default function Invoice() {
  const d = (val) => val || '-';
  const formatNum = (num) => Number(num).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  
  const subtotal = invoiceData.items?.reduce((acc, item) => acc + ((item.qty || 0) * (item.rate || 0)), 0) || 0;
  const taxAmount = subtotal * (invoiceData.taxRate || 0);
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
              {d(invoiceData.developer?.name).charAt(0)}
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-slate-800 text-lg leading-tight">{d(invoiceData.developer?.name)}</span>
              <span className="text-slate-500 text-sm font-medium">{d(invoiceData.developer?.role)}</span>
            </div>
          </div>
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

        {/* Invoice Header */}
        <div className="flex flex-col md:flex-row print:flex-row justify-between items-start pb-6 mb-8 gap-6 md:gap-0 print:gap-0 print:pb-4 print:mb-6">
          {/* Sender Info (Left) */}
          <div className="text-left flex flex-col">
            <h2 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight print:text-2xl print:mb-2">{d(invoiceData.developer?.name)}</h2>
            <div className="space-y-1 text-sm text-slate-500 font-medium print:space-y-0.5 print:text-xs">
              <p>{d(invoiceData.developer?.email)}</p>
              <p>{d(invoiceData.developer?.phone)}</p>
              <p>{d(invoiceData.developer?.location)}</p>
            </div>
          </div>

          {/* Invoice Metadata (Right) */}
          <div className="text-left md:text-right print:text-right flex flex-col md:items-end print:items-end">
            <h1 className="text-5xl font-black tracking-tighter text-slate-900 mb-6 print:text-4xl print:mb-4">
              INVOICE
            </h1>
            <div className="grid grid-cols-[auto_auto] justify-end gap-x-6 gap-y-3 text-sm print:text-xs text-left">
              <span className="text-slate-400 font-bold uppercase tracking-wider print:text-[10px] text-right mt-0.5">Invoice No.</span>
              <span className="text-slate-900 font-bold text-right">{d(invoiceData.invoiceNumber)}</span>
              
              <span className="text-slate-400 font-bold uppercase tracking-wider print:text-[10px] text-right mt-0.5">Date Issued</span>
              <span className="text-slate-900 font-bold text-right">{d(invoiceData.issueDate)}</span>
              
              {invoiceData.dueDate && invoiceData.dueDate !== "" && (
                <>
                  <span className="text-slate-400 font-bold uppercase tracking-wider print:text-[10px] text-right mt-0.5">Due Date</span>
                  <span className="text-slate-900 font-bold text-right">{d(invoiceData.dueDate)}</span>
                </>
              )}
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
          <p className="text-lg font-bold text-slate-900 mb-1 print:text-sm">{d(invoiceData.client?.name)}</p>
          {invoiceData.client?.contact && invoiceData.client.contact !== "" && <p className="text-slate-600 text-sm font-medium mb-1 print:text-xs print:mb-0">{invoiceData.client.contact}</p>}
          {invoiceData.client?.address && invoiceData.client.address !== "" && <p className="text-slate-500 text-sm leading-relaxed max-w-xs print:text-xs print:leading-normal">{invoiceData.client.address}</p>}
          {invoiceData.client?.email && invoiceData.client.email !== "" && <p className="text-indigo-600 font-medium mt-1 text-sm print:text-xs print:mt-0.5">{invoiceData.client.email}</p>}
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
              {invoiceData.items?.map((item, index) => (
                <tr key={index} className="bg-white hover:bg-slate-50/80 transition-colors duration-200 group">
                  <td className="py-5 px-5 align-top print:py-2 print:px-3">
                    {item.title ? (
                      <div className="mb-3 print:mb-1">
                        <p className="font-bold text-slate-900 group-hover:text-indigo-700 transition-colors print:text-sm">{item.title}</p>
                      </div>
                    ) : null}
                    {item.features && item.features.length > 0 ? (
                      <ul className="space-y-2 print:space-y-0.5">
                        {item.features.map((feat, i) => (
                          <li key={i} className="flex items-start text-sm text-slate-600 leading-relaxed print:text-[11px] print:leading-snug">
                            <span className="text-slate-400 mr-2 font-bold shrink-0">•</span>
                            <span className="text-justify">{feat}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="font-semibold text-slate-800 group-hover:text-indigo-700 transition-colors whitespace-pre-wrap leading-relaxed print:text-[11px] print:leading-snug text-justify">{d(item.description)}</p>
                    )}
                  </td>
                  <td className="py-5 px-5 align-top print:py-2 print:px-3 text-center text-slate-600 font-medium print:text-xs">{item.qtyLabel || d(item.qty)}</td>
                  <td className="py-5 px-5 align-top print:py-2 print:px-3 text-right text-slate-600 font-medium print:text-xs">
                    {item.rateLabel || (item.rate !== undefined && item.rate !== null && item.rate !== "" ? `LKR ${formatNum(item.rate)}` : '-')}
                  </td>
                  <td className="py-5 px-5 align-top print:py-2 print:px-3 text-right font-bold text-slate-900 print:text-xs">
                    {item.amountLabel ? (
                      <span className="text-emerald-600 bg-emerald-50 px-2 py-1 rounded border border-emerald-100 print:bg-transparent print:border-none print:p-0 uppercase text-[10px] tracking-widest">{item.amountLabel}</span>
                    ) : item.qty && item.rate ? `LKR ${formatNum(Number(item.qty) * Number(item.rate))}` : '-'}
                  </td>
                </tr>
              )) || (
                <tr>
                  <td colSpan="4" className="py-4 px-5 text-center text-slate-400 font-medium print:py-2 print:text-xs">No items available</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Totals Section */}
        <div className="flex flex-col md:flex-row print:flex-row justify-between items-start gap-8 print:gap-3">
          <div className="w-full md:w-1/2 print:w-1/2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 print:mb-1.5 print:text-[10px]">Payment Instructions</h3>
            <div className="bg-gradient-to-br from-slate-50 to-slate-100/50 p-5 rounded-2xl border border-slate-200/50 shadow-inner relative overflow-hidden print:p-3 print:rounded-xl">
              <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-full blur-2xl opacity-50 pointer-events-none"></div>
              <div className="space-y-2 text-sm text-slate-600 relative z-10 print:space-y-1.5 print:text-xs">
                <div className="grid grid-cols-[100px_1fr] print:grid-cols-[70px_1fr] items-center gap-2"><span className="font-medium text-slate-500">Bank Name</span> <span className="font-semibold text-slate-800 bg-white px-3 py-1 rounded-lg border border-slate-100 print:py-0.5 print:px-2 print:bg-transparent print:border-none print:-ml-2">{d(invoiceData.payment?.bankName)}</span></div>
                <div className="grid grid-cols-[100px_1fr] print:grid-cols-[70px_1fr] items-center gap-2"><span className="font-medium text-slate-500">Account Name</span> <span className="font-semibold text-slate-800 bg-white px-3 py-1 rounded-lg border border-slate-100 print:py-0.5 print:px-2 print:bg-transparent print:border-none print:-ml-2">{d(invoiceData.payment?.accountName)}</span></div>
                <div className="grid grid-cols-[100px_1fr] print:grid-cols-[70px_1fr] items-center gap-2"><span className="font-medium text-slate-500">Account No</span> <span className="font-mono font-semibold text-slate-800 bg-white px-3 py-1 rounded-lg border border-slate-100 print:py-0.5 print:px-2 print:bg-transparent print:border-none print:-ml-2">{d(invoiceData.payment?.accountNo)}</span></div>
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
                {invoiceData.taxRate > 0 && (
                  <div className="flex justify-between items-center text-slate-300">
                    <span className="font-medium">Tax ({(invoiceData.taxRate * 100).toFixed(0)}%)</span>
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
