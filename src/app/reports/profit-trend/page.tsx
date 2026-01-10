'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, TrendingUp, TrendingDown, Calendar, Download, Filter } from 'lucide-react'

interface ProfitData {
  month: string
  year: number
  totalProfit: number
  carsSold: number
  averageProfit: number
  totalRevenue: number
  totalCosts: number
}

interface TrendData {
  period: string
  profit: number
  carsSold: number
  avgProfit: number
  revenue: number
  costs: number
  profitMargin: number
}

export default function ProfitTrendPage() {
  const [profitData, setProfitData] = useState<TrendData[]>([])
  const [loading, setLoading] = useState(true)
  const [timeframe, setTimeframe] = useState<'6months' | '12months' | '24months'>('12months')
  const [viewType, setViewType] = useState<'monthly' | 'quarterly'>('monthly')

  useEffect(() => {
    fetchProfitTrend()
  }, [timeframe, viewType])

  const fetchProfitTrend = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/reports/profit-trend?timeframe=${timeframe}&view=${viewType}`)
      const data = await response.json()
      setProfitData(data.trends || [])
    } catch (error) {
      console.error('Error fetching profit trend:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateTrend = (current: number, previous: number) => {
    if (previous === 0) return { percentage: 0, direction: 'neutral' as const }
    const percentage = ((current - previous) / Math.abs(previous)) * 100
    return {
      percentage: Math.abs(percentage),
      direction: percentage > 0 ? 'up' as const : percentage < 0 ? 'down' as const : 'neutral' as const
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`
  }

  const exportData = () => {
    const csvContent = [
      ['Period', 'Profit', 'Cars Sold', 'Average Profit', 'Revenue', 'Costs', 'Profit Margin'],
      ...profitData.map(item => [
        item.period,
        item.profit.toString(),
        item.carsSold.toString(),
        item.avgProfit.toString(),
        item.revenue.toString(),
        item.costs.toString(),
        item.profitMargin.toString()
      ])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `profit-trend-${timeframe}-${viewType}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const totalProfit = profitData.reduce((sum, item) => sum + item.profit, 0)
  const totalCarsSold = profitData.reduce((sum, item) => sum + item.carsSold, 0)
  const averageProfitMargin = profitData.length > 0 
    ? profitData.reduce((sum, item) => sum + item.profitMargin, 0) / profitData.length 
    : 0

  const latestPeriod = profitData[profitData.length - 1]
  const previousPeriod = profitData[profitData.length - 2]
  const profitTrend = latestPeriod && previousPeriod 
    ? calculateTrend(latestPeriod.profit, previousPeriod.profit)
    : { percentage: 0, direction: 'neutral' as const }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <Link 
            href="/reports" 
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Profit Trend Report</h1>
            <p className="text-slate-600">Track your business profitability over time</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-4 bg-white p-4 rounded-xl border border-slate-200">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-500" />
            <span className="text-sm font-medium text-slate-700">Filters:</span>
          </div>
          
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value as any)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="6months">Last 6 Months</option>
            <option value="12months">Last 12 Months</option>
            <option value="24months">Last 24 Months</option>
          </select>

          <select
            value={viewType}
            onChange={(e) => setViewType(e.target.value as any)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="monthly">Monthly View</option>
            <option value="quarterly">Quarterly View</option>
          </select>

          <button
            onClick={exportData}
            disabled={profitData.length === 0}
            className="ml-auto flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-slate-600">Total Profit</h3>
                <div className={`flex items-center gap-1 text-sm ${
                  profitTrend.direction === 'up' ? 'text-green-600' : 
                  profitTrend.direction === 'down' ? 'text-red-600' : 'text-slate-600'
                }`}>
                  {profitTrend.direction === 'up' && <TrendingUp className="w-4 h-4" />}
                  {profitTrend.direction === 'down' && <TrendingDown className="w-4 h-4" />}
                  {profitTrend.percentage > 0 && formatPercentage(profitTrend.percentage)}
                </div>
              </div>
              <p className="text-2xl font-bold text-slate-900">{formatCurrency(totalProfit)}</p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200">
              <h3 className="text-sm font-medium text-slate-600 mb-2">Cars Sold</h3>
              <p className="text-2xl font-bold text-slate-900">{totalCarsSold}</p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200">
              <h3 className="text-sm font-medium text-slate-600 mb-2">Avg Profit/Car</h3>
              <p className="text-2xl font-bold text-slate-900">
                {totalCarsSold > 0 ? formatCurrency(totalProfit / totalCarsSold) : formatCurrency(0)}
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200">
              <h3 className="text-sm font-medium text-slate-600 mb-2">Avg Profit Margin</h3>
              <p className="text-2xl font-bold text-slate-900">{formatPercentage(averageProfitMargin)}</p>
            </div>
          </div>

          {/* Trend Table */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-lg font-semibold text-slate-900">Profit Trend Analysis</h2>
            </div>
            
            {profitData.length === 0 ? (
              <div className="p-12 text-center">
                <Calendar className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-900 mb-2">No Data Available</h3>
                <p className="text-slate-600">No sales data found for the selected time period.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Period
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Profit
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Cars Sold
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Avg Profit
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Revenue
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Costs
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Margin
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {profitData.map((item, index) => {
                      const prevItem = profitData[index - 1]
                      const trend = prevItem ? calculateTrend(item.profit, prevItem.profit) : null
                      
                      return (
                        <tr key={item.period} className="hover:bg-slate-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                            {item.period}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {formatCurrency(item.profit)}
                              {trend && trend.percentage > 0 && (
                                <span className={`flex items-center text-xs ${
                                  trend.direction === 'up' ? 'text-green-600' : 'text-red-600'
                                }`}>
                                  {trend.direction === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                  {formatPercentage(trend.percentage)}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 text-right">
                            {item.carsSold}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 text-right">
                            {formatCurrency(item.avgProfit)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 text-right">
                            {formatCurrency(item.revenue)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 text-right">
                            {formatCurrency(item.costs)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 text-right">
                            <span className={`font-medium ${
                              item.profitMargin > 20 ? 'text-green-600' : 
                              item.profitMargin > 10 ? 'text-yellow-600' : 'text-red-600'
                            }`}>
                              {formatPercentage(item.profitMargin)}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}