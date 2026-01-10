'use client'
import Link from 'next/link'
import { BarChart3, TrendingUp, PieChart, FileText, Calendar, DollarSign } from 'lucide-react'

const reportItems = [
  {
    href: '/reports/profit-trend',
    title: 'Profit Trend Report',
    description: 'Track profit trends over time with monthly and quarterly analysis',
    icon: TrendingUp,
    color: 'bg-green-50 text-green-600 border-green-200'
  },
  {
    href: '/reports/expense-analysis',
    title: 'Expense Analysis',
    description: 'Breakdown of expenses by category and time period',
    icon: PieChart,
    color: 'bg-red-50 text-red-600 border-red-200',
    comingSoon: true
  },
  {
    href: '/reports/inventory-report',
    title: 'Inventory Report',
    description: 'Current inventory status, aging, and valuation',
    icon: BarChart3,
    color: 'bg-blue-50 text-blue-600 border-blue-200',
    comingSoon: true
  },
  {
    href: '/reports/monthly-summary',
    title: 'Monthly Summary',
    description: 'Comprehensive monthly business performance report',
    icon: Calendar,
    color: 'bg-purple-50 text-purple-600 border-purple-200',
    comingSoon: true
  },
  {
    href: '/reports/cash-flow',
    title: 'Cash Flow Report',
    description: 'Detailed cash flow analysis with payment method breakdown',
    icon: DollarSign,
    color: 'bg-orange-50 text-orange-600 border-orange-200',
    comingSoon: true
  },
  {
    href: '/reports/custom',
    title: 'Custom Reports',
    description: 'Create custom reports with flexible filters and date ranges',
    icon: FileText,
    color: 'bg-gray-50 text-gray-600 border-gray-200',
    comingSoon: true
  }
]

export default function ReportsPage() {
  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Reports & Analytics</h1>
        <p className="text-slate-600">
          Generate detailed reports and analyze your business performance
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reportItems.map((item) => (
          <div key={item.href} className="relative">
            {item.comingSoon ? (
              <div className="bg-white rounded-xl border border-slate-200 p-6 opacity-60 cursor-not-allowed">
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-lg border ${item.color}`}>
                    <item.icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full font-medium">
                    Coming Soon
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-slate-600 text-sm">{item.description}</p>
              </div>
            ) : (
              <Link href={item.href}>
                <div className="bg-white rounded-xl border border-slate-200 p-6 hover:border-blue-300 hover:shadow-lg transition-all duration-200 cursor-pointer group">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 rounded-lg border ${item.color} group-hover:scale-110 transition-transform duration-200`}>
                      <item.icon className="w-6 h-6" />
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-slate-600 text-sm">{item.description}</p>
                </div>
              </Link>
            )}
          </div>
        ))}
      </div>

      <div className="mt-12 bg-blue-50 rounded-xl p-6 border border-blue-200">
        <div className="flex items-start gap-4">
          <div className="p-2 bg-blue-100 rounded-lg">
            <BarChart3 className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-blue-900 mb-2">Need a Custom Report?</h3>
            <p className="text-blue-700 mb-4">
              Can't find the report you're looking for? We can help you create custom reports tailored to your specific business needs.
            </p>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
              Request Custom Report
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}