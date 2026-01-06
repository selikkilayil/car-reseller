import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'
import { requireAuth, Permissions } from '@/lib/auth'

export async function POST(req: NextRequest) {
  // Only admins can cleanup data
  const auth = await requireAuth(req, Permissions.canManageUsers)
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const body = await req.json()
    const { type, ids } = body

    if (!type || !ids || !Array.isArray(ids)) {
      return NextResponse.json(
        { error: 'Invalid request. Provide type and ids array' },
        { status: 400 }
      )
    }

    let deletedCount = 0

    switch (type) {
      case 'orphanedTransactions':
      case 'transactionsWithDeletedCars':
      case 'transactionsWithDeletedRepairs':
      case 'transactionsWithDeletedExpenses':
      case 'transactionsWithInvalidBanks':
      case 'transactionsWithMissingPaymentInfo':
        // Delete transactions
        const result = await prisma.transaction.deleteMany({
          where: { id: { in: ids } },
        })
        deletedCount = result.count
        break

      default:
        return NextResponse.json(
          { error: `Unknown cleanup type: ${type}` },
          { status: 400 }
        )
    }

    return NextResponse.json({
      success: true,
      deletedCount,
      message: `Successfully deleted ${deletedCount} item(s)`,
    })
  } catch (error) {
    console.error('Cleanup error:', error)
    return NextResponse.json(
      { error: 'Failed to cleanup data' },
      { status: 500 }
    )
  }
}
