'use client';

import React, { useEffect, useState } from 'react';
import { transactionService } from '@/services';
import { TransactionOut } from '@/types';
import { Card, Button, Badge, Skeleton, Alert } from '@/components/ui';
import { formatCurrency, formatDate, formatDateTime, safeArray } from '@/lib/utils';
import { ReceiptText, ArrowDownLeft, ArrowUpRight, RefreshCw, FileText, CheckCircle2 } from 'lucide-react';

export default function FarmerTransactionsPage() {
  const [transactions, setTransactions] = useState<TransactionOut[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await transactionService.getTransactions();
      if (res.data) {
        setTransactions(safeArray(res.data));
      }
    } catch (err) {
      setError('Unable to fetch transaction ledger.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const totalInflow = transactions
    .filter((t) => t.direction === 'inflow')
    .reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

  const totalOutflow = transactions
    .filter((t) => t.direction === 'outflow')
    .reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <ReceiptText className="w-7 h-7 text-emerald-600" />
            Financial Ledger & Payouts
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Official record of grain sale settlements, seed purchases, and invoice receipts.
          </p>
        </div>

        <Button
          variant="outline"
          size="md"
          onClick={fetchTransactions}
          isLoading={loading}
          leftIcon={<RefreshCw className="w-4 h-4" />}
        >
          Refresh Ledger
        </Button>
      </div>

      {error && <Alert variant="error" onDismiss={() => setError(null)}>{error}</Alert>}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Card className="p-6">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
            Total Payouts Received (Inflow)
          </span>
          <div className="text-3xl font-black text-emerald-700 mt-2 flex items-center gap-2">
            <ArrowDownLeft className="w-6 h-6 text-emerald-600" />
            {formatCurrency(totalInflow)}
          </div>
          <p className="text-xs text-slate-400 mt-1">Grain sales proceeds</p>
        </Card>

        <Card className="p-6">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
            Total Seed & Storage Purchases
          </span>
          <div className="text-3xl font-black text-slate-900 mt-2 flex items-center gap-2">
            <ArrowUpRight className="w-6 h-6 text-slate-400" />
            {formatCurrency(totalOutflow)}
          </div>
          <p className="text-xs text-slate-400 mt-1">Direct input payments</p>
        </Card>

        <Card className="p-6">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
            Net Farmer Balance
          </span>
          <div className="text-3xl font-black text-brand-700 mt-2">
            {formatCurrency(totalInflow - totalOutflow)}
          </div>
          <p className="text-xs text-slate-400 mt-1">Direct bank reconciled</p>
        </Card>
      </div>

      {/* Transactions Table */}
      {loading ? (
        <Card className="p-8 space-y-4">
          <Skeleton className="h-6 w-1/4" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </Card>
      ) : transactions.length === 0 ? (
        <Card className="p-12 text-center space-y-3">
          <ReceiptText className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-800">No Transactions Recorded Yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            When you purchase certified seeds or receive payment for delivered grain lots, receipts will appear here automatically.
          </p>
        </Card>
      ) : (
        <div className="overflow-hidden bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-4">Transaction / Invoice #</th>
                  <th className="px-6 py-4">Description & Type</th>
                  <th className="px-6 py-4">Date & Time</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((t) => {
                  const isInflow = t.direction === 'inflow';
                  return (
                    <tr key={t.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4">
                        <span className="font-bold text-xs text-slate-900 block">
                          {t.invoice_number || t.transaction_id || `#${t.id.slice(0, 8)}`}
                        </span>
                        <span className="text-[11px] text-slate-400">Ref: {t.reference_type}</span>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-800">
                        {t.description || `${t.reference_type} Transaction`}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500">
                        {formatDateTime(t.created_at)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`font-black text-base flex items-center gap-1 ${
                            isInflow ? 'text-emerald-700' : 'text-slate-900'
                          }`}
                        >
                          {isInflow ? '+' : '-'}
                          {formatCurrency(t.amount)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <Badge
                          variant={
                            t.status === 'completed' || t.status === 'paid'
                              ? 'success'
                              : t.status === 'failed'
                              ? 'error'
                              : 'warning'
                          }
                          size="sm"
                        >
                          {t.status}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
