import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'
import { requireAuth, Permissions } from '@/lib/auth'

export async function GET(req: NextRequest) {
  // Only admins can view data integrity
  const auth = await requireAuth(req, Permissions.canManageUsers)
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    // Get all transactions
    const allTransactions = await prisma.transaction.findMany({
      include: {
        car: true,
        repair: true,
        expense: true,
        bankAccount: true,
      },
    })

    // Check for orphaned transactions (transactions without related entities)
    const orphanedTransactions = allTransactions.filter(t => {
      // Transactions should have at least one relationship
      if (t.purpose === 'PURCHASE' || t.purpose === 'SALE' || t.purpose === 'BOOKING') {
        return !t.carId || !t.car
      }
      if (t.purpose === 'REPAIR') {
        return !t.repairId || !t.repair
      }
      if (t.purpose === 'EXPENSE') {
        return !t.expenseId || !t.expense
      }
      return false
    })

    // Check for transactions with deleted cars
    const transactionsWithDeletedCars = allTransactions.filter(t => 
      t.carId && !t.car
    )

    // Check for transactions with deleted repairs
    const transactionsWithDeletedRepairs = allTransactions.filter(t => 
      t.repairId && !t.repair
    )

    // Check for transactions with deleted expenses
    const transactionsWithDeletedExpenses = allTransactions.filter(t => 
      t.expenseId && !t.expense
    )

    // Check for transactions with invalid bank accounts
    const transactionsWithInvalidBanks = allTransactions.filter(t => 
      t.paymentMethod === 'BANK' && t.bankAccountId && !t.bankAccount
    )

    // Check for transactions with missing payment method info
    const transactionsWithMissingPaymentInfo = allTransactions.filter(t => 
      t.paymentMethod === 'BANK' && !t.bankAccountId
    )

    // Get all cars
    const allCars = await prisma.car.findMany({
      include: {
        transactions: true,
        repairs: true,
        expenses: true,
      },
    })

    // Check for cars without purchase transactions
    const carsWithoutPurchaseTransaction = allCars.filter(car => 
      !car.transactions.some(t => t.purpose === 'PURCHASE')
    )

    // Check for sold cars without sale transactions
    const soldCarsWithoutSaleTransaction = allCars.filter(car => 
      (car.status === 'SOLD' || car.status === 'DELIVERED') && 
      car.salePrice && 
      !car.transactions.some(t => t.purpose === 'SALE' || t.purpose === 'BOOKING')
    )

    // Get all repairs
    const allRepairs = await prisma.repair.findMany({
      include: {
        transactions: true,
      },
    })

    // Check for repairs without transactions
    const repairsWithoutTransactions = allRepairs.filter(repair => 
      repair.transactions.length === 0
    )

    // Get all expenses
    const allExpenses = await prisma.expense.findMany({
      include: {
        transactions: true,
      },
    })

    // Check for expenses without transactions
    const expensesWithoutTransactions = allExpenses.filter(expense => 
      expense.transactions.length === 0
    )

    // Calculate totals
    const totalTransactions = allTransactions.length
    const totalIssues = 
      orphanedTransactions.length +
      transactionsWithDeletedCars.length +
      transactionsWithDeletedRepairs.length +
      transactionsWithDeletedExpenses.length +
      transactionsWithInvalidBanks.length +
      transactionsWithMissingPaymentInfo.length +
      carsWithoutPurchaseTransaction.length +
      soldCarsWithoutSaleTransaction.length +
      repairsWithoutTransactions.length +
      expensesWithoutTransactions.length

    return NextResponse.json({
      summary: {
        totalTransactions,
        totalIssues,
        isHealthy: totalIssues === 0,
      },
      issues: {
        orphanedTransactions: {
          count: orphanedTransactions.length,
          items: orphanedTransactions.map(t => ({
            id: t.id,
            amount: t.amount,
            type: t.type,
            purpose: t.purpose,
            description: t.description,
            createdAt: t.createdAt,
            carId: t.carId,
            repairId: t.repairId,
            expenseId: t.expenseId,
          })),
        },
        transactionsWithDeletedCars: {
          count: transactionsWithDeletedCars.length,
          items: transactionsWithDeletedCars.map(t => ({
            id: t.id,
            amount: t.amount,
            type: t.type,
            purpose: t.purpose,
            description: t.description,
            carId: t.carId,
            createdAt: t.createdAt,
          })),
        },
        transactionsWithDeletedRepairs: {
          count: transactionsWithDeletedRepairs.length,
          items: transactionsWithDeletedRepairs.map(t => ({
            id: t.id,
            amount: t.amount,
            type: t.type,
            purpose: t.purpose,
            repairId: t.repairId,
            createdAt: t.createdAt,
          })),
        },
        transactionsWithDeletedExpenses: {
          count: transactionsWithDeletedExpenses.length,
          items: transactionsWithDeletedExpenses.map(t => ({
            id: t.id,
            amount: t.amount,
            type: t.type,
            purpose: t.purpose,
            expenseId: t.expenseId,
            createdAt: t.createdAt,
          })),
        },
        transactionsWithInvalidBanks: {
          count: transactionsWithInvalidBanks.length,
          items: transactionsWithInvalidBanks.map(t => ({
            id: t.id,
            amount: t.amount,
            bankAccountId: t.bankAccountId,
            createdAt: t.createdAt,
          })),
        },
        transactionsWithMissingPaymentInfo: {
          count: transactionsWithMissingPaymentInfo.length,
          items: transactionsWithMissingPaymentInfo.map(t => ({
            id: t.id,
            amount: t.amount,
            paymentMethod: t.paymentMethod,
            createdAt: t.createdAt,
          })),
        },
        carsWithoutPurchaseTransaction: {
          count: carsWithoutPurchaseTransaction.length,
          items: carsWithoutPurchaseTransaction.map(c => ({
            id: c.id,
            make: c.make,
            model: c.model,
            purchasePrice: c.purchasePrice,
            purchaseDate: c.purchaseDate,
          })),
        },
        soldCarsWithoutSaleTransaction: {
          count: soldCarsWithoutSaleTransaction.length,
          items: soldCarsWithoutSaleTransaction.map(c => ({
            id: c.id,
            make: c.make,
            model: c.model,
            salePrice: c.salePrice,
            saleDate: c.saleDate,
          })),
        },
        repairsWithoutTransactions: {
          count: repairsWithoutTransactions.length,
          items: repairsWithoutTransactions.map(r => ({
            id: r.id,
            carId: r.carId,
            cost: r.cost,
            createdAt: r.createdAt,
          })),
        },
        expensesWithoutTransactions: {
          count: expensesWithoutTransactions.length,
          items: expensesWithoutTransactions.map(e => ({
            id: e.id,
            carId: e.carId,
            amount: e.amount,
            type: e.type,
            createdAt: e.createdAt,
          })),
        },
      },
    })
  } catch (error) {
    console.error('Data integrity check error:', error)
    return NextResponse.json(
      { error: 'Failed to check data integrity' },
      { status: 500 }
    )
  }
}
