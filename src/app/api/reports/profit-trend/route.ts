import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, Permissions } from '@/lib/auth'

export async function GET(req: NextRequest) {
  // Check if user has permission to view transactions (reports are similar to transactions)
  const auth = await requireAuth(req, Permissions.canViewTransactions)
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const { searchParams } = new URL(req.url)
    const timeframe = searchParams.get('timeframe') || '12months'
    const viewType = searchParams.get('view') || 'monthly'

    // Calculate date range
    const now = new Date()
    const monthsBack = timeframe === '6months' ? 6 : timeframe === '12months' ? 12 : 24
    const startDate = new Date(now.getFullYear(), now.getMonth() - monthsBack, 1)

    // Get all sold and delivered cars with their transactions
    const soldCars = await prisma.car.findMany({
      where: {
        status: { in: ['SOLD', 'DELIVERED'] },
        saleDate: {
          gte: startDate
        }
      },
      include: {
        transactions: true,
        repairs: {
          include: {
            transactions: true
          }
        },
        expenses: {
          include: {
            transactions: true
          }
        }
      }
    })

    // Group data by period
    const periodData = new Map<string, {
      profit: number
      revenue: number
      costs: number
      carsSold: number
    }>()

    soldCars.forEach(car => {
      if (!car.saleDate || !car.salePrice) return

      const saleDate = new Date(car.saleDate)
      let periodKey: string

      if (viewType === 'quarterly') {
        const quarter = Math.floor(saleDate.getMonth() / 3) + 1
        periodKey = `Q${quarter} ${saleDate.getFullYear()}`
      } else {
        const monthNames = [
          'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
          'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
        ]
        periodKey = `${monthNames[saleDate.getMonth()]} ${saleDate.getFullYear()}`
      }

      // Calculate total costs for this car
      let totalCosts = car.purchasePrice

      // Add repair costs
      car.repairs.forEach(repair => {
        totalCosts += repair.cost
      })

      // Add expense costs
      car.expenses.forEach(expense => {
        totalCosts += expense.amount
      })

      // Add brokerage if any
      if (car.brokerageAmount) {
        totalCosts += car.brokerageAmount
      }
      if (car.saleBrokerage) {
        totalCosts += car.saleBrokerage
      }

      const profit = car.salePrice - totalCosts
      const revenue = car.salePrice

      if (!periodData.has(periodKey)) {
        periodData.set(periodKey, {
          profit: 0,
          revenue: 0,
          costs: 0,
          carsSold: 0
        })
      }

      const period = periodData.get(periodKey)!
      period.profit += profit
      period.revenue += revenue
      period.costs += totalCosts
      period.carsSold += 1
    })

    // Convert to array and sort by date
    const trends = Array.from(periodData.entries()).map(([period, data]) => ({
      period,
      profit: data.profit,
      carsSold: data.carsSold,
      avgProfit: data.carsSold > 0 ? data.profit / data.carsSold : 0,
      revenue: data.revenue,
      costs: data.costs,
      profitMargin: data.revenue > 0 ? (data.profit / data.revenue) * 100 : 0
    }))

    // Sort by period (this is a simple sort, might need improvement for proper date sorting)
    trends.sort((a, b) => {
      // Extract year and month/quarter for proper sorting
      if (viewType === 'quarterly') {
        const [aQ, aYear] = a.period.split(' ')
        const [bQ, bYear] = b.period.split(' ')
        if (aYear !== bYear) return parseInt(aYear) - parseInt(bYear)
        return parseInt(aQ.replace('Q', '')) - parseInt(bQ.replace('Q', ''))
      } else {
        const monthNames = [
          'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
          'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
        ]
        const [aMonth, aYear] = a.period.split(' ')
        const [bMonth, bYear] = b.period.split(' ')
        if (aYear !== bYear) return parseInt(aYear) - parseInt(bYear)
        return monthNames.indexOf(aMonth) - monthNames.indexOf(bMonth)
      }
    })

    // Fill in missing periods with zero data
    const filledTrends = fillMissingPeriods(trends, startDate, now, viewType)

    return NextResponse.json({
      trends: filledTrends,
      summary: {
        totalProfit: trends.reduce((sum, t) => sum + t.profit, 0),
        totalCarsSold: trends.reduce((sum, t) => sum + t.carsSold, 0),
        totalRevenue: trends.reduce((sum, t) => sum + t.revenue, 0),
        totalCosts: trends.reduce((sum, t) => sum + t.costs, 0)
      }
    })

  } catch (error) {
    console.error('Error fetching profit trend:', error)
    return NextResponse.json(
      { error: 'Failed to fetch profit trend data' },
      { status: 500 }
    )
  }
}

function fillMissingPeriods(
  trends: any[], 
  startDate: Date, 
  endDate: Date, 
  viewType: string
) {
  const filled = []
  const trendMap = new Map(trends.map(t => [t.period, t]))
  
  const current = new Date(startDate)
  
  while (current <= endDate) {
    let periodKey: string
    
    if (viewType === 'quarterly') {
      const quarter = Math.floor(current.getMonth() / 3) + 1
      periodKey = `Q${quarter} ${current.getFullYear()}`
      current.setMonth(current.getMonth() + 3)
    } else {
      const monthNames = [
        'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
      ]
      periodKey = `${monthNames[current.getMonth()]} ${current.getFullYear()}`
      current.setMonth(current.getMonth() + 1)
    }
    
    if (trendMap.has(periodKey)) {
      filled.push(trendMap.get(periodKey))
    } else {
      filled.push({
        period: periodKey,
        profit: 0,
        carsSold: 0,
        avgProfit: 0,
        revenue: 0,
        costs: 0,
        profitMargin: 0
      })
    }
  }
  
  return filled
}