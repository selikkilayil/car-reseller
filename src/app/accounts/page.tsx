'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useFetch, postData } from '@/hooks/useData'
import { bankAccountSchema, BankAccountInput } from '@/lib/validations'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { Plus, CreditCard } from 'lucide-react'

interface BankAccount {
  id: string
  name: string
  bankName: string
  accountNo: string
}

export default function AccountsPage() {
  const { data: banks, loading, refetch } = useFetch<BankAccount[]>('/api/bank-accounts')
  const [showForm, setShowForm] = useState(false)

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<BankAccountInput>({
    resolver: zodResolver(bankAccountSchema) as any,
    defaultValues: {
      name: '',
      bankName: '',
      accountNo: '',
    },
  })

  const onSubmit = async (data: BankAccountInput) => {
    try {
      await postData('/api/bank-accounts', data)
      reset()
      setShowForm(false)
      refetch()
    } catch (error) {
      alert(`Failed to add bank account: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  return (
    <div className="text-gray-900">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Payment Accounts</h1>
        <Button onClick={() => setShowForm(true)} className="w-full sm:w-auto">
          <Plus className="w-4 h-4 mr-2" /> Add Bank Account
        </Button>
      </div>

      <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <div className="flex items-start gap-3">
          <CreditCard className="w-5 h-5 text-blue-600 mt-0.5" />
          <div>
            <h3 className="font-semibold text-blue-900 mb-1">Payment Categories</h3>
            <p className="text-sm text-blue-800">
              Bank accounts and cash are used to categorize transactions. Check your actual bank statements for real balances.
            </p>
          </div>
        </div>
      </div>

      <h2 className="text-lg sm:text-xl font-semibold mb-4">Bank Accounts</h2>
      
      {loading ? (
        <div className="text-center py-8 text-gray-900">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg shadow p-4 border-2 border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">₹</span>
              </div>
              <h3 className="font-semibold text-base">Cash</h3>
            </div>
            <p className="text-xs text-gray-600">Physical cash payments</p>
            <p className="text-sm text-gray-500 mt-2">Use this for all cash transactions</p>
          </div>
          
          {banks?.map(account => (
            <div key={account.id} className="bg-white rounded-lg shadow p-4 border border-gray-200 hover:border-blue-300 transition-colors">
              <div className="flex items-center gap-2 mb-2">
                <CreditCard className="w-5 h-5 text-blue-600" />
                <h3 className="font-semibold text-sm sm:text-base">{account.name}</h3>
              </div>
              <p className="text-xs sm:text-sm text-gray-600">{account.bankName}</p>
              <p className="text-xs text-gray-400">****{account.accountNo.slice(-4)}</p>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Add Bank Account">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Account Name" {...register('name')} error={errors.name?.message} />
          <Input label="Bank Name" {...register('bankName')} error={errors.bankName?.message} />
          <Input label="Account Number" {...register('accountNo')} error={errors.accountNo?.message} />
          <div className="flex flex-col sm:flex-row justify-end gap-2 pt-4">
            <Button type="button" variant="secondary" onClick={() => setShowForm(false)} className="w-full sm:w-auto">Cancel</Button>
            <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
              {isSubmitting ? 'Saving...' : 'Add Account'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
