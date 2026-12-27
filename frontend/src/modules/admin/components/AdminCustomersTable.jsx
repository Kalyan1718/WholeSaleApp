import React, { useState } from 'react';
import { Users, Search, Building2, Phone, Mail } from 'lucide-react';
import Pagination from '../../../components/common/Pagination';

export default function AdminCustomersTable({ customers = [], loading = false }) {
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filtered = customers.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (c.name || '').toLowerCase().includes(q) ||
      (c.customerCode || '').toLowerCase().includes(q) ||
      (c.mobile || '').toLowerCase().includes(q) ||
      (c.gstNumber || '').toLowerCase().includes(q) ||
      (c.email || '').toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedCustomers = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col overflow-hidden max-h-[calc(100dvh-84px)]">
      <div className="p-4 sm:p-5 pb-3 border-b border-slate-100 shrink-0 bg-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Verified B2B Customers
          </h3>
          <p className="text-xs text-slate-500">
            Registered wholesale outlets, GST details, and credit terms
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search name, mobile, GST..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-center text-xs text-slate-400 font-semibold animate-pulse">
          Loading B2B customers from API...
        </div>
      ) : filtered.length === 0 ? (
        <div className="m-4 sm:m-5 p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
          <Users className="w-8 h-8 text-slate-300 mx-auto mb-1.5" />
          <p className="text-xs font-bold text-slate-600">
            {search ? `No customers matching "${search}"` : 'No B2B customers found'}
          </p>
        </div>
      ) : (
        <div className="flex-1 min-h-0 overflow-auto thin-scrollbar px-4 sm:px-5 pb-4">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="sticky top-0 z-10 bg-slate-50 shadow-[0_1px_0_0_#e2e8f0]">
              <tr className="text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-3 bg-slate-50">Business / Outlet</th>
                <th className="py-2.5 px-3 bg-slate-50">Contact</th>
                <th className="py-2.5 px-3 bg-slate-50">GST &amp; Group</th>
                <th className="py-2.5 px-3 bg-slate-50">Credit Terms</th>
                <th className="py-2.5 px-3 bg-slate-50">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedCustomers.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-slate-900">{c.name || `Customer #${c.id}`}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{c.customerCode || `CUST-${c.id}`}</div>
                      </div>
                    </div>
                  </td>

                  <td className="py-3 px-3">
                    <div className="flex items-center gap-1 text-slate-700 font-semibold">
                      <Phone className="w-3 h-3 text-slate-400" />
                      <span>{c.mobile || '—'}</span>
                    </div>
                    {c.email && (
                      <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-0.5">
                        <Mail className="w-3 h-3" />
                        <span>{c.email}</span>
                      </div>
                    )}
                  </td>

                  <td className="py-3 px-3">
                    <div className="font-mono text-slate-800 font-semibold">{c.gstNumber || 'Unregistered'}</div>
                    <div className="text-[10px] text-slate-500">{c.customerGroupName || 'Standard B2B'}</div>
                  </td>

                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-900">
                      ₹{Number(c.creditLimit || 0).toLocaleString('en-IN')}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {c.creditDays ? `${c.creditDays} days credit` : 'Cash / Immediate'}
                    </div>
                  </td>

                  <td className="py-3 px-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      (c.status || '').toLowerCase() === 'active'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}>
                      {c.status || 'Active'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <Pagination
          totalItems={filtered.length}
          currentPage={safePage}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
        />
      )}
    </div>
  );
}
