import React, { useState, useEffect, useRef } from "react";
import { invoiceData as defaultData } from "../data/data";

const EditableText = ({ value, onChange, className, placeholder = "" }) => {
  return (
    <input
      type="text"
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      className={`bg-transparent border border-transparent hover:border-slate-300 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 rounded px-1 -mx-1 outline-none transition-colors w-full print:border-transparent print:ring-0 print:px-0 print:mx-0 ${className}`}
      placeholder={placeholder}
    />
  );
};

const EditableTextarea = ({ value, onChange, className, placeholder = "" }) => {
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height =
        textareaRef.current.scrollHeight + "px";
    }
  }, [value]);

  return (
    <textarea
      ref={textareaRef}
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      className={`bg-transparent border border-transparent hover:border-slate-300 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 rounded px-1 -mx-1 outline-none transition-colors w-full resize-none overflow-hidden print:border-transparent print:ring-0 print:px-0 print:mx-0 ${className}`}
      placeholder={placeholder}
      rows={1}
    />
  );
};

export default function Invoice() {
  const [data, setData] = useState(() => {
    const saved = localStorage.getItem("invoiceData");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Migrate: convert old single-object payment to array
        if (parsed.payment && !Array.isArray(parsed.payment)) {
          parsed.payment = [parsed.payment];
        }
        // Merge: if defaultData has more accounts than saved, append the extras
        if (
          Array.isArray(parsed.payment) &&
          Array.isArray(defaultData.payment) &&
          parsed.payment.length < defaultData.payment.length
        ) {
          parsed.payment = [
            ...parsed.payment,
            ...defaultData.payment.slice(parsed.payment.length),
          ];
        }
        return parsed;
      } catch (e) {
        return defaultData;
      }
    }
    return defaultData;
  });

  useEffect(() => {
    localStorage.setItem("invoiceData", JSON.stringify(data));
  }, [data]);

  const resetData = () => {
    if (
      window.confirm(
        "Are you sure you want to reset to default? All unsaved changes will be lost."
      )
    ) {
      setData(defaultData);
      localStorage.removeItem("invoiceData");
    }
  };

  const updateData = (field, value) => {
    setData((prev) => ({ ...prev, [field]: value }));
  };

  const updateNested = (parent, field, value) => {
    setData((prev) => ({
      ...prev,
      [parent]: { ...prev[parent], [field]: value },
    }));
  };

  const updatePaymentAccount = (index, field, value) => {
    setData((prev) => {
      const accounts = Array.isArray(prev.payment) ? [...prev.payment] : [prev.payment];
      accounts[index] = { ...accounts[index], [field]: value };
      return { ...prev, payment: accounts };
    });
  };

  const updateItem = (index, field, value) => {
    const newItems = [...data.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setData((prev) => ({ ...prev, items: newItems }));
  };

  const addItem = () => {
    setData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        { title: "", description: "", qty: 1, rate: 0, features: [] },
      ],
    }));
  };

  const removeItem = (index) => {
    const newItems = data.items.filter((_, i) => i !== index);
    setData((prev) => ({ ...prev, items: newItems }));
  };

  const addFeature = (itemIndex) => {
    const newItems = [...data.items];
    if (!newItems[itemIndex].features) newItems[itemIndex].features = [];
    newItems[itemIndex].features.push("");
    setData((prev) => ({ ...prev, items: newItems }));
  };

  const updateFeature = (itemIndex, featIndex, value) => {
    const newItems = [...data.items];
    newItems[itemIndex].features[featIndex] = value;
    setData((prev) => ({ ...prev, items: newItems }));
  };

  const removeFeature = (itemIndex, featIndex) => {
    const newItems = [...data.items];
    newItems[itemIndex].features.splice(featIndex, 1);
    setData((prev) => ({ ...prev, items: newItems }));
  };

  const formatNum = (num) =>
    Number(num).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const subtotal =
    data.items?.reduce(
      (acc, item) => acc + Number(item.qty || 0) * Number(item.rate || 0),
      0
    ) || 0;
  const taxAmount = subtotal * (data.taxRate || 0);
  const total = subtotal + taxAmount;

  return (
    <>
      {/* ── Ambient Background (screen only) ── */}
      <div className="fixed inset-0 bg-[#f0f2f7] print:hidden z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-indigo-300 rounded-full mix-blend-multiply filter blur-[130px] opacity-30 animate-blob" />
        <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-purple-300 rounded-full mix-blend-multiply filter blur-[130px] opacity-30 animate-blob animation-delay-2000" />
        <div className="absolute bottom-[-20%] left-[25%] w-[600px] h-[600px] bg-sky-300 rounded-full mix-blend-multiply filter blur-[130px] opacity-25 animate-blob animation-delay-4000" />
      </div>

      {/* ── Page Shell ── */}
      <div className="relative z-10 flex flex-col items-center min-h-screen py-10 print:py-0 print:block">

        {/* ── Toolbar (hidden on print) ── */}
        <div className="w-[794px] flex items-center justify-between mb-5 px-1 print:hidden">
          {/* Branding pill */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg text-white font-bold text-xl">
              {(data.developer?.name || "?").charAt(0)}
            </div>
            <div>
              <EditableText
                value={data.developer?.name}
                onChange={(v) => updateNested("developer", "name", v)}
                className="font-bold text-slate-800 text-base leading-tight"
              />
              <EditableText
                value={data.developer?.role}
                onChange={(v) => updateNested("developer", "role", v)}
                className="text-slate-500 text-xs"
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={resetData}
              className="px-4 py-2 text-xs font-medium text-slate-500 hover:text-red-600 bg-white hover:bg-red-50 border border-slate-200 hover:border-red-200 rounded-full transition-colors"
            >
              Reset
            </button>
            <button
              onClick={() => window.print()}
              className="group flex items-center gap-2 px-5 py-2.5 text-xs font-semibold tracking-wide text-white bg-slate-900 rounded-full hover:bg-slate-700 shadow-lg shadow-slate-900/20 transition-all hover:scale-[1.02] active:scale-95"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-3.5 h-3.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              Save as PDF
            </button>
          </div>
        </div>

        {/* ── A4 Paper Canvas ── */}
        {/*
          794px ≈ 210mm at 96dpi.
          We do NOT use overflow-hidden so content stays visible on screen,
          but at print time the @page A4 rule clips naturally.
        */}
        <div
          id="invoice-page"
          className="w-[794px] bg-white shadow-2xl shadow-slate-900/15 print:shadow-none print:m-0 print:w-full print:max-h-[calc(297mm-1in)] print:overflow-hidden"
          style={{ fontFamily: "'Inter', 'Segoe UI', sans-serif" }}
        >
          {/* ════ INVOICE BODY ════ */}
          <div className="px-10 pt-8 pb-6">

            {/* ── Top stripe accent ── */}
            <div className="h-0.5 w-full bg-gradient-to-r from-indigo-600 via-purple-500 to-pink-500 mb-6" />

            {/* ── HEADER: Sender left · INVOICE badge right ── */}
            <div className="flex items-start justify-between mb-5">
              {/* Sender */}
              <div className="flex-1 pr-6">
                <EditableText
                  value={data.developer?.name}
                  onChange={(v) => updateNested("developer", "name", v)}
                  className="text-2xl font-black text-slate-900 tracking-tight mb-1 block"
                />
                <div className="space-y-0.5 mt-1">
                  <EditableText
                    value={data.developer?.email}
                    onChange={(v) => updateNested("developer", "email", v)}
                    className="text-[11px] text-slate-500"
                  />
                  <EditableText
                    value={data.developer?.phone}
                    onChange={(v) => updateNested("developer", "phone", v)}
                    className="text-[11px] text-slate-500"
                  />
                  <EditableText
                    value={data.developer?.location}
                    onChange={(v) => updateNested("developer", "location", v)}
                    className="text-[11px] text-slate-500"
                  />
                </div>
              </div>

              {/* Invoice label + meta */}
              <div className="text-right flex-shrink-0">
                <h1 className="text-5xl font-black tracking-tighter text-slate-900 mb-4">
                  INVOICE
                </h1>
                <div className="grid grid-cols-[auto_auto] gap-x-5 gap-y-1.5 text-right">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest text-right pt-0.5">Invoice No.</span>
                  <EditableText
                    value={data.invoiceNumber}
                    onChange={(v) => updateData("invoiceNumber", v)}
                    className="text-[11px] font-bold text-slate-800 text-right"
                  />
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest text-right pt-0.5">Date Issued</span>
                  <EditableText
                    value={data.issueDate}
                    onChange={(v) => updateData("issueDate", v)}
                    className="text-[11px] font-bold text-slate-800 text-right"
                  />
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest text-right pt-0.5">Due Date</span>
                  <EditableText
                    value={data.dueDate}
                    onChange={(v) => updateData("dueDate", v)}
                    className="text-[11px] text-slate-500 text-right"
                    placeholder="—"
                  />
                </div>
              </div>
            </div>

            {/* ── Thin divider ── */}
            <div className="border-t border-slate-100 mb-4" />

            {/* ── BILLED TO ── */}
            <div className="mb-4">
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2">Billed To</p>
              <EditableText
                value={data.client?.name}
                onChange={(v) => updateNested("client", "name", v)}
                className="text-[13px] font-bold text-slate-900 mb-0.5"
                placeholder="Client Name"
              />
              <EditableText
                value={data.client?.contact}
                onChange={(v) => updateNested("client", "contact", v)}
                className="text-[11px] text-slate-500 font-medium mb-0.5"
                placeholder="Client website / contact"
              />
              <EditableTextarea
                value={data.client?.address}
                onChange={(v) => updateNested("client", "address", v)}
                className="text-[11px] text-slate-400 leading-snug max-w-xs"
                placeholder="Client address"
              />
              <EditableText
                value={data.client?.email}
                onChange={(v) => updateNested("client", "email", v)}
                className="text-[11px] text-indigo-600 font-medium"
                placeholder="Client email"
              />
            </div>

            {/* ── LINE ITEMS TABLE ── */}
            <div className="mb-4 rounded-xl overflow-hidden border border-slate-200">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="py-2 px-4 text-[9px] font-bold uppercase tracking-widest w-[52%]">Description</th>
                    <th className="py-2 px-3 text-[9px] font-bold uppercase tracking-widest text-center w-[12%]">Qty</th>
                    <th className="py-2 px-3 text-[9px] font-bold uppercase tracking-widest text-right w-[18%]">Rate</th>
                    <th className="py-2 px-4 text-[9px] font-bold uppercase tracking-widest text-right w-[18%]">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items?.map((item, index) => (
                    <tr
                      key={index}
                      className={`group border-b border-slate-100 last:border-b-0 ${index % 2 === 0 ? "bg-white" : "bg-slate-50/60"}`}
                    >
                      {/* ── Description ── */}
                      <td className="py-2 px-4 align-top">
                        {/* Title row with inline delete button */}
                        <div className="flex items-start gap-2">
                          <div className="flex-1 min-w-0 mb-1">
                            <EditableText
                              value={item.title}
                              onChange={(v) => updateItem(index, "title", v)}
                              className="text-[11px] font-bold text-slate-800"
                              placeholder="Item title"
                            />
                          </div>
                          {/* Delete button — only visible on row hover, sits next to title */}
                          <button
                            onClick={() => removeItem(index)}
                            className="print:hidden shrink-0 opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 hover:bg-red-50 p-0.5 rounded transition-all mt-0.5"
                          >
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>

                        {/* Bullets / description */}
                        {item.features !== undefined ? (
                          <ul className="space-y-0.5 mt-0.5">
                            {item.features?.map((feat, i) => (
                              <li key={i} className="flex items-start gap-1.5 text-[10px] text-slate-500 leading-snug group/feat">
                                <span className="text-indigo-400 font-bold mt-0.5 shrink-0">›</span>
                                <EditableTextarea
                                  value={feat}
                                  onChange={(v) => updateFeature(index, i, v)}
                                  className="flex-1 leading-snug"
                                />
                                <button
                                  onClick={() => removeFeature(index, i)}
                                  className="opacity-0 group-hover/feat:opacity-100 print:hidden text-red-400 hover:text-red-600 p-0.5 shrink-0 transition-opacity"
                                >
                                  <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                  </svg>
                                </button>
                              </li>
                            ))}
                            <li className="print:hidden mt-1">
                              <button
                                onClick={() => addFeature(index)}
                                className="text-indigo-400 hover:text-indigo-600 text-[9px] font-semibold flex items-center gap-1 hover:bg-indigo-50 px-1 py-0.5 rounded transition-colors"
                              >
                                <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                </svg>
                                Add bullet
                              </button>
                            </li>
                          </ul>
                        ) : (
                          <EditableTextarea
                            value={item.description}
                            onChange={(v) => updateItem(index, "description", v)}
                            className="text-[10px] text-slate-500 leading-snug"
                            placeholder="Description"
                          />
                        )}
                      </td>

                      {/* ── Qty ── */}
                      <td className="py-2 px-3 align-top text-center">
                        {item.qtyLabel !== undefined ? (
                          <span className="text-[11px] text-slate-500">{item.qtyLabel}</span>
                        ) : (
                          <input
                            type="number"
                            value={item.qty}
                            onChange={(e) => updateItem(index, "qty", e.target.value)}
                            className="w-full bg-transparent border border-transparent hover:border-slate-300 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 rounded px-1 outline-none transition-colors text-center text-[11px] text-slate-700 font-medium print:border-transparent print:ring-0"
                          />
                        )}
                      </td>

                      {/* ── Rate ── */}
                      <td className="py-2 px-3 align-top text-right">
                        {item.rateLabel !== undefined ? (
                          <span className="text-[11px] text-slate-500">{item.rateLabel}</span>
                        ) : (
                          <input
                            type="number"
                            value={item.rate}
                            onChange={(e) => updateItem(index, "rate", e.target.value)}
                            className="w-full bg-transparent border border-transparent hover:border-slate-300 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 rounded px-1 outline-none transition-colors text-right text-[11px] text-slate-700 font-medium print:border-transparent print:ring-0"
                          />
                        )}
                      </td>

                      {/* ── Amount ── */}
                      <td className="py-2 px-4 align-top text-right">
                        {item.amountLabel !== undefined ? (
                          <span className={`inline-block text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${
                            item.amountLabel === "PAID" ? "bg-emerald-100 text-emerald-700"
                            : item.amountLabel === "FREE" ? "bg-sky-100 text-sky-700"
                            : "bg-slate-100 text-slate-500"
                          }`}>
                            {item.amountLabel}
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold text-slate-900 whitespace-nowrap">
                            LKR {formatNum(Number(item.qty) * Number(item.rate))}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Add item row */}
              <div className="print:hidden bg-slate-50 border-t border-slate-200 flex justify-center py-2">
                <button
                  onClick={addItem}
                  className="flex items-center gap-1.5 text-indigo-500 hover:text-indigo-700 text-[10px] font-semibold px-3 py-1.5 rounded-full hover:bg-indigo-50 transition-colors"
                >
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                  Add Line Item
                </button>
              </div>
            </div>

            {/* ── TOTALS + PAYMENT ── */}
            <div className="flex items-stretch gap-5">

              {/* Payment Instructions */}
              <div className="flex-1 flex flex-col">
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2">Payment Instructions</p>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex-1 flex gap-0">
                  {(Array.isArray(data.payment) ? data.payment : [data.payment]).map((acct, idx, arr) => (
                    <div key={idx} className={`flex-1 ${idx > 0 ? "pl-4 border-l border-slate-200" : ""} ${idx < arr.length - 1 ? "pr-4" : ""}`}>
                      {arr.length > 1 && (
                        <p className="text-[8px] font-bold text-indigo-400 uppercase tracking-widest mb-1.5">
                          Account {idx + 1}
                        </p>
                      )}
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide w-16 shrink-0">Bank</span>
                          <EditableText
                            value={acct?.bankName}
                            onChange={(v) => updatePaymentAccount(idx, "bankName", v)}
                            className="text-[11px] font-semibold text-slate-800"
                          />
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide w-16 shrink-0">Account</span>
                          <EditableText
                            value={acct?.accountName}
                            onChange={(v) => updatePaymentAccount(idx, "accountName", v)}
                            className="text-[11px] font-semibold text-slate-800"
                          />
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide w-16 shrink-0">Acc. No.</span>
                          <EditableText
                            value={acct?.accountNo}
                            onChange={(v) => updatePaymentAccount(idx, "accountNo", v)}
                            className="text-[11px] font-mono font-semibold text-slate-800 tracking-wide"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-[9px] text-slate-400 italic mt-2.5 flex items-center gap-1.5">
                  <svg className="w-3 h-3 text-indigo-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                  Thank you for your business!
                </p>
              </div>

              {/* Totals Box */}
              <div className="w-52 flex-shrink-0 flex flex-col">
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2 invisible" aria-hidden>Space</p>
                <div className="bg-slate-900 rounded-xl p-5 text-white flex-1 flex flex-col justify-between">
                  {/* Subtotal row */}
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-slate-400">Subtotal</span>
                    <span className="font-semibold text-white">LKR {formatNum(subtotal)}</span>
                  </div>
                  {data.taxRate > 0 && (
                    <div className="flex justify-between items-center text-[11px] mt-2">
                      <span className="text-slate-400">Tax ({(data.taxRate * 100).toFixed(0)}%)</span>
                      <span className="font-semibold text-white">LKR {formatNum(taxAmount)}</span>
                    </div>
                  )}
                  {/* Total Due */}
                  <div className="border-t border-slate-700 pt-3 mt-3">
                    <p className="text-[8px] font-bold uppercase tracking-widest text-slate-500 mb-2">Total Due</p>
                    <p className="text-right">
                      <span className="text-[10px] font-semibold text-slate-400">LKR </span>
                      <span className="text-[22px] font-black text-white leading-none tabular-nums">{formatNum(total)}</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* ── Bottom accent bar ── */}
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
              <p className="text-[9px] text-slate-400 uppercase tracking-widest font-semibold">
                {data.developer?.name} · {data.developer?.email}
              </p>
              <div className="h-0.5 w-12 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full" />
            </div>

          </div>
        </div>

        {/* Screen-only bottom spacer */}
        <div className="h-10 print:hidden" />
      </div>

      <style>{`
        @media print {
          @page {
            size: A4;
            /* margin: 0 removes the browser's margin area entirely,
               which is where Chrome/Edge print the page title, URL,
               date and page numbers. Our 0.5in spacing lives inside
               the #invoice-page padding instead. */
            margin: 0;
          }
          html, body {
            width: 100%;
            margin: 0;
            padding: 0;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          /* Wrap invoice content with 0.5in inset padding */
          #invoice-page {
            width: 100% !important;
            padding: 0.5in !important;
            box-sizing: border-box !important;
            max-height: 11.69in !important;
            overflow: hidden !important;
            box-shadow: none !important;
            page-break-after: avoid !important;
            page-break-inside: avoid !important;
          }
          /* Hide UI chrome */
          .print\\:hidden { display: none !important; }
        }
      `}</style>
    </>
  );
}
