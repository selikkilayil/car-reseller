'use client'
import { useFetch } from '@/hooks/useData'
import { formatCurrency } from '@/lib/currency'
import { AlertTriangle, CheckCircle, XCircle, RefreshCw, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useState } from 'react'

interface IntegrityIssue {
  id: string
  [key: string]: any
}

interface IssueCategory {
  count: number
  items: IntegrityIssue[]
}

interface IntegrityData {
  summary: {
    totalTransactions: number
    totalIssues: number
    isHealthy: boolean
  }
  issues: {
    orphanedTransactions: IssueCategory
    transactionsWithDeletedCars: IssueCategory
    transactionsWithDeletedRepairs: IssueCategory
    transactionsWithDeletedExpenses: IssueCategory
    transactionsWithInvalidBanks: IssueCategory
    transactionsWithMissingPaymentInfo: IssueCategory
    carsWithoutPurchaseTransaction: IssueCategory
    soldCarsWithoutSaleTransaction: IssueCategory
    repairsWithoutTransactions: IssueCategory
    expensesWithoutTransactions: IssueCategory
  }
}

export default function DataIntegrityPage() {
  const { data, loading, refetch } = useFetch<IntegrityData>('/api/data-integrity')
  const { data: user } = useFetch<{ user: { role: string } }>('/api/auth/me')
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async (type: string, ids: string[]) => {
    if (!confirm(`Are you sure you want to delete ${ids.length} item(s)? This cannot be undone.`)) {
      return
    }

    setDeleting(true)
    try {
      const response = await fetch('/api/data-integrity/cleanup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, ids }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to delete')
      }

      const result = await response.json()
      alert(`Successfully deleted ${result.deletedCount} item(s)`)
      refetch()
    } catch (error) {
      alert(`Failed to delete: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setDeleting(false)
    }
  }

  // Check if user is admin
  if (user && user.user?.role !== 'ADMIN') {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <XCircle className="w-16 h-16 text-red-600 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
        <p className="text-gray-600">This page is only accessible to administrators.</p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
        <span className="ml-2 text-gray-600">Checking data integrity...</span>
      </div>
    )
  }

  const isHealthy = data?.summary.isHealthy

  return (
    <div>
      <div className="mb-6 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Data Integrity Check</h1>
          <p className="text-gray-600 mt-1">Verify transaction and data consistency</p>
        </div>
        <Button onClick={() => refetch()} variant="secondary">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Summary Card */}
      <div className={`rounded-lg border-2 p-6 mb-6 ${
        isHealthy 
          ? 'bg-green-50 border-green-200' 
          : 'bg-red-50 border-red-200'
      }`}>
        <div className="flex items-center gap-3 mb-4">
          {isHealthy ? (
            <CheckCircle className="w-8 h-8 text-green-600" />
          ) : (
            <XCircle className="w-8 h-8 text-red-600" />
          )}
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {isHealthy ? 'All Good!' : 'Issues Found'}
            </h2>
            <p className="text-sm text-gray-600">
              {data?.summary.totalTransactions} total transactions checked
            </p>
          </div>
        </div>
        {!isHealthy && (
          <div className="bg-white rounded-lg p-4 border border-red-200">
            <p className="text-red-900 font-semibold">
              {data?.summary.totalIssues} issue(s) detected
            </p>
            <p className="text-sm text-red-700 mt-1">
              Review the issues below and take corrective action
            </p>
          </div>
        )}
      </div>

      {/* Issues List */}
      <div className="space-y-4">
        {/* Orphaned Transactions */}
        <IssueSection
          title="Orphaned Transactions"
          description="Transactions not properly linked to cars, repairs, or expenses"
          count={data?.issues.orphanedTransactions.count || 0}
          severity="high"
          onDeleteAll={() => handleDelete('orphanedTransactions', data?.issues.orphanedTransactions.items.map(i => i.id) || [])}
          deleting={deleting}
        >
          {data?.issues.orphanedTransactions.items.map(item => (
            <div key={item.id} className="bg-white border border-red-200 rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">
                    {item.type} - {item.purpose}
                  </p>
                  <p className="text-sm text-gray-600">{item.description || 'No description'}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    ID: {item.id} | Created: {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-lg font-bold text-red-600">
                    {formatCurrency(item.amount)}
                  </p>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleDelete('orphanedTransactions', [item.id])}
                    disabled={deleting}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </IssueSection>

        {/* Transactions with Deleted Cars */}
        <IssueSection
          title="Transactions with Deleted Cars"
          description="Transactions linked to cars that no longer exist"
          count={data?.issues.transactionsWithDeletedCars.count || 0}
          severity="high"
          onDeleteAll={() => handleDelete('transactionsWithDeletedCars', data?.issues.transactionsWithDeletedCars.items.map(i => i.id) || [])}
          deleting={deleting}
        >
          {data?.issues.transactionsWithDeletedCars.items.map(item => (
            <div key={item.id} className="bg-white border border-red-200 rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">
                    {item.type} - {item.purpose}
                  </p>
                  <p className="text-sm text-gray-600">{item.description || 'No description'}</p>
                  <p className="text-xs text-red-600 mt-1">
                    Deleted Car ID: {item.carId}
                  </p>
                  <p className="text-xs text-gray-500">
                    Transaction ID: {item.id} | Created: {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-lg font-bold text-red-600">
                    {formatCurrency(item.amount)}
                  </p>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleDelete('transactionsWithDeletedCars', [item.id])}
                    disabled={deleting}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </IssueSection>

        {/* Transactions with Deleted Repairs */}
        <IssueSection
          title="Transactions with Deleted Repairs"
          description="Repair transactions linked to repairs that no longer exist"
          count={data?.issues.transactionsWithDeletedRepairs.count || 0}
          severity="medium"
          onDeleteAll={() => handleDelete('transactionsWithDeletedRepairs', data?.issues.transactionsWithDeletedRepairs.items.map(i => i.id) || [])}
          deleting={deleting}
        >
          {data?.issues.transactionsWithDeletedRepairs.items.map(item => (
            <div key={item.id} className="bg-white border border-orange-200 rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Repair Transaction</p>
                  <p className="text-xs text-orange-600 mt-1">
                    Deleted Repair ID: {item.repairId}
                  </p>
                  <p className="text-xs text-gray-500">
                    Transaction ID: {item.id}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-lg font-bold text-orange-600">
                    {formatCurrency(item.amount)}
                  </p>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleDelete('transactionsWithDeletedRepairs', [item.id])}
                    disabled={deleting}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </IssueSection>

        {/* Transactions with Deleted Expenses */}
        <IssueSection
          title="Transactions with Deleted Expenses"
          description="Expense transactions linked to expenses that no longer exist"
          count={data?.issues.transactionsWithDeletedExpenses.count || 0}
          severity="medium"
          onDeleteAll={() => handleDelete('transactionsWithDeletedExpenses', data?.issues.transactionsWithDeletedExpenses.items.map(i => i.id) || [])}
          deleting={deleting}
        >
          {data?.issues.transactionsWithDeletedExpenses.items.map(item => (
            <div key={item.id} className="bg-white border border-orange-200 rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Expense Transaction</p>
                  <p className="text-xs text-orange-600 mt-1">
                    Deleted Expense ID: {item.expenseId}
                  </p>
                  <p className="text-xs text-gray-500">
                    Transaction ID: {item.id}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-lg font-bold text-orange-600">
                    {formatCurrency(item.amount)}
                  </p>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleDelete('transactionsWithDeletedExpenses', [item.id])}
                    disabled={deleting}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </IssueSection>

        {/* Transactions with Invalid Banks */}
        <IssueSection
          title="Transactions with Invalid Bank Accounts"
          description="Bank transactions linked to bank accounts that no longer exist"
          count={data?.issues.transactionsWithInvalidBanks.count || 0}
          severity="medium"
          onDeleteAll={() => handleDelete('transactionsWithInvalidBanks', data?.issues.transactionsWithInvalidBanks.items.map(i => i.id) || [])}
          deleting={deleting}
        >
          {data?.issues.transactionsWithInvalidBanks.items.map(item => (
            <div key={item.id} className="bg-white border border-orange-200 rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">Bank Transaction</p>
                  <p className="text-xs text-orange-600 mt-1">
                    Invalid Bank ID: {item.bankAccountId}
                  </p>
                  <p className="text-xs text-gray-500">
                    Transaction ID: {item.id}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-lg font-bold text-orange-600">
                    {formatCurrency(item.amount)}
                  </p>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleDelete('transactionsWithInvalidBanks', [item.id])}
                    disabled={deleting}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </IssueSection>

        {/* Transactions with Missing Payment Info */}
        <IssueSection
          title="Bank Transactions Missing Account Info"
          description="Transactions marked as BANK but no bank account specified"
          count={data?.issues.transactionsWithMissingPaymentInfo.count || 0}
          severity="low"
          onDeleteAll={() => handleDelete('transactionsWithMissingPaymentInfo', data?.issues.transactionsWithMissingPaymentInfo.items.map(i => i.id) || [])}
          deleting={deleting}
        >
          {data?.issues.transactionsWithMissingPaymentInfo.items.map(item => (
            <div key={item.id} className="bg-white border border-yellow-200 rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">
                    Payment Method: {item.paymentMethod}
                  </p>
                  <p className="text-xs text-yellow-600 mt-1">
                    No bank account specified
                  </p>
                  <p className="text-xs text-gray-500">
                    Transaction ID: {item.id}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-lg font-bold text-yellow-600">
                    {formatCurrency(item.amount)}
                  </p>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleDelete('transactionsWithMissingPaymentInfo', [item.id])}
                    disabled={deleting}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </IssueSection>

        {/* Cars without Purchase Transaction */}
        <IssueSection
          title="Cars Without Purchase Transaction"
          description="Cars that don't have a corresponding purchase transaction"
          count={data?.issues.carsWithoutPurchaseTransaction.count || 0}
          severity="high"
        >
          {data?.issues.carsWithoutPurchaseTransaction.items.map(item => (
            <Link 
              key={item.id} 
              href={`/cars/${item.id}`}
              className="block bg-white border border-red-200 rounded-lg p-4 hover:bg-red-50 transition-colors"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium text-gray-900">
                    {item.make} {item.model}
                  </p>
                  <p className="text-sm text-gray-600">
                    Purchase Date: {new Date(item.purchaseDate).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Car ID: {item.id}
                  </p>
                </div>
                <p className="text-lg font-bold text-red-600">
                  {formatCurrency(item.purchasePrice)}
                </p>
              </div>
            </Link>
          ))}
        </IssueSection>

        {/* Sold Cars without Sale Transaction */}
        <IssueSection
          title="Sold Cars Without Sale Transaction"
          description="Cars marked as sold but no sale transaction recorded"
          count={data?.issues.soldCarsWithoutSaleTransaction.count || 0}
          severity="high"
        >
          {data?.issues.soldCarsWithoutSaleTransaction.items.map(item => (
            <Link 
              key={item.id} 
              href={`/cars/${item.id}`}
              className="block bg-white border border-red-200 rounded-lg p-4 hover:bg-red-50 transition-colors"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium text-gray-900">
                    {item.make} {item.model}
                  </p>
                  <p className="text-sm text-gray-600">
                    Sale Date: {item.saleDate ? new Date(item.saleDate).toLocaleDateString() : 'N/A'}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Car ID: {item.id}
                  </p>
                </div>
                <p className="text-lg font-bold text-red-600">
                  {formatCurrency(item.salePrice)}
                </p>
              </div>
            </Link>
          ))}
        </IssueSection>

        {/* Repairs without Transactions */}
        <IssueSection
          title="Repairs Without Transactions"
          description="Repairs that don't have payment transactions"
          count={data?.issues.repairsWithoutTransactions.count || 0}
          severity="medium"
        >
          {data?.issues.repairsWithoutTransactions.items.map(item => (
            <div key={item.id} className="bg-white border border-orange-200 rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium text-gray-900">Repair</p>
                  <p className="text-sm text-gray-600">
                    Created: {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Repair ID: {item.id} | Car ID: {item.carId}
                  </p>
                </div>
                <p className="text-lg font-bold text-orange-600">
                  {formatCurrency(item.cost)}
                </p>
              </div>
            </div>
          ))}
        </IssueSection>

        {/* Expenses without Transactions */}
        <IssueSection
          title="Expenses Without Transactions"
          description="Expenses that don't have payment transactions"
          count={data?.issues.expensesWithoutTransactions.count || 0}
          severity="medium"
        >
          {data?.issues.expensesWithoutTransactions.items.map(item => (
            <div key={item.id} className="bg-white border border-orange-200 rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium text-gray-900">
                    {item.type} Expense
                  </p>
                  <p className="text-sm text-gray-600">
                    Created: {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Expense ID: {item.id} | Car ID: {item.carId}
                  </p>
                </div>
                <p className="text-lg font-bold text-orange-600">
                  {formatCurrency(item.amount)}
                </p>
              </div>
            </div>
          ))}
        </IssueSection>
      </div>
    </div>
  )
}

function IssueSection({ 
  title, 
  description, 
  count, 
  severity,
  onDeleteAll,
  deleting,
  children 
}: { 
  title: string
  description: string
  count: number
  severity: 'high' | 'medium' | 'low'
  onDeleteAll?: () => void
  deleting?: boolean
  children: React.ReactNode
}) {
  const severityColors = {
    high: 'border-red-300 bg-red-50',
    medium: 'border-orange-300 bg-orange-50',
    low: 'border-yellow-300 bg-yellow-50',
  }

  const iconColors = {
    high: 'text-red-600',
    medium: 'text-orange-600',
    low: 'text-yellow-600',
  }

  if (count === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <div>
            <h3 className="font-semibold text-gray-900">{title}</h3>
            <p className="text-sm text-gray-600">{description}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`border-2 rounded-lg p-4 ${severityColors[severity]}`}>
      <div className="flex items-start gap-3 mb-4">
        <AlertTriangle className={`w-6 h-6 ${iconColors[severity]} flex-shrink-0 mt-1`} />
        <div className="flex-1">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-semibold text-gray-900">{title}</h3>
              <p className="text-sm text-gray-700 mt-1">{description}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-sm font-semibold whitespace-nowrap ${
                severity === 'high' ? 'bg-red-200 text-red-800' :
                severity === 'medium' ? 'bg-orange-200 text-orange-800' :
                'bg-yellow-200 text-yellow-800'
              }`}>
                {count} issue{count !== 1 ? 's' : ''}
              </span>
              {onDeleteAll && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={onDeleteAll}
                  disabled={deleting}
                  className="whitespace-nowrap"
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Delete All
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="space-y-2">
        {children}
      </div>
    </div>
  )
}
