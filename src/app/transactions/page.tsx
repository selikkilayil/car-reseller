'use client'
import { useFetch } from '@/hooks/useData'
import { formatCurrency } from '@/lib/currency'
import { ArrowDownRight, ArrowUpRight, Filter } from 'lucide-react'
import { useState } from 'react'
import Link from 'next/link'

interface Transaction {
  id: string
  amount: number
  type: string
  paymentMethod: string
  purpose: string
  description: string | null
  createdAt: string
  carId: string | null
  car?: {
    make: string
    model: string
  }
  bankAccount?: {
    name: string
  }
}

export default function TransactionsPage() {
  const { data: transactions, loading } = useFetch<Transaction[]>('/api/transactions')
  const [filterType, setFilterType] = useState<string>('ALL')
  const [filterPayment, setFilterPayment] = useState<string>('ALL')
  const [filterPurpose, setFilterPurpose] = useState<string>('ALL')

  if (loading) return <div className="text-center py-12">Loading...</div>

  const filtered = transactions?.filter(t => {
    if (filterType !== 'ALL' && t.type !== filterType) return false
    if (filterPayment !== 'ALL' && t.paymentMethod !== filterPayment) return false
    if (filterPurpose !== 'ALL' && t.purpose !== filterPurpose) return false
    return true
  }) || []

  const totalPaid = filtered.filter(t => t.type === 'PAID').reduce((sum, t) => sum + t.amount, 0)
  const totalReceived = filtered.filter(t => t.type === 'RECEIVED').reduce((sum, t) => sum + t.amount, 0)

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Transactions</h1>
        <p className="text-gray-600 mt-1">Complete record of all payments and receipts</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-5">
          <div className="flex items-center gap-2 mb-2">
            <ArrowDownRight className="w-5 h-5 text-red-600" />
            <h3 className="text-sm font-medium text-red-900">Total Paid</h3>
          </div>
          <p className="text-2xl font-bold text-red-600">{formatCurrency(totalPaid)}</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-5">
          <div className="flex items-center gap-2 mb-2">
            <ArrowUpRight className="w-5 h-5 text-green-600" />
            <h3 className="text-sm font-medium text-green-900">Total Received</h3>
          </div>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(totalReceived)}</p>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-5">
          <div className="flex items-center gap-2 mb-2">
            <Filter className="w-5 h-5 text-blue-600" />
            <h3 className="text-sm font-medium text-blue-900">Net Flow</h3>
          </div>
          <p className={`text-2xl font-bold ${totalReceived - totalPaid >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {formatCurrency(totalReceived - totalPaid)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Filter className="w-4 h-4 text-gray-600" />
          <h3 className="font-semibold text-gray-900">Filters</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
            <select 
              value={filterType} 
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="ALL">All Types</option>
              <option value="PAID">Paid</option>
              <option value="RECEIVED">Received</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
            <select 
              value={filterPayment} 
              onChange={(e) => setFilterPayment(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="ALL">All Methods</option>
              <option value="BANK">Bank</option>
              <option value="CASH">Cash</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Purpose</label>
            <select 
              value={filterPurpose} 
              onChange={(e) => setFilterPurpose(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="ALL">All Purposes</option>
              <option value="PURCHASE">Purchase</option>
              <option value="REPAIR">Repair</option>
              <option value="EXPENSE">Expense</option>
              <option value="SALE">Sale</option>
              <option value="BOOKING">Booking</option>
            </select>
          </div>
        </div>
      </div>

      {/* Transactions List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Purpose</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payment</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(transaction => (
                <tr key={transaction.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {new Date(transaction.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                      transaction.type === 'PAID' 
                        ? 'bg-red-100 text-red-700' 
                        : 'bg-green-100 text-green-700'
                    }`}>
                      {transaction.type === 'PAID' ? <ArrowDownRight className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                      {transaction.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900">{transaction.purpose}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {transaction.car ? (
                      <Link href={`/cars/${transaction.carId}`} className="text-blue-600 hover:underline">
                        {transaction.car.make} {transaction.car.model}
                      </Link>
                    ) : (
                      transaction.description || '-'
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                      transaction.paymentMethod === 'BANK' 
                        ? 'bg-blue-100 text-blue-700' 
                        : 'bg-green-100 text-green-700'
                    }`}>
                      {transaction.paymentMethod === 'BANK' 
                        ? transaction.bankAccount?.name || 'Bank' 
                        : 'Cash'}
                    </span>
                  </td>
                  <td className={`px-4 py-3 text-sm font-semibold text-right ${
                    transaction.type === 'PAID' ? 'text-red-600' : 'text-green-600'
                  }`}>
                    {transaction.type === 'PAID' ? '-' : '+'}{formatCurrency(transaction.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No transactions found
          </div>
        )}
      </div>
    </div>
  )
}
