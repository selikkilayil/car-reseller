import { prisma } from '@/lib/prisma'
import { expenseSchema } from '@/lib/validations'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  const body = await req.json()
  const data = expenseSchema.parse(body)
  
  const { paymentMethod, bankAccountId, ...expenseData } = data
  
  // Create expense
  const expense = await prisma.expense.create({ data: expenseData })
  
  // Record transaction
  await prisma.transaction.create({
    data: {
      amount: data.amount,
      type: 'PAID',
      paymentMethod,
      purpose: 'EXPENSE',
      description: `${data.category} expense: ${data.type}`,
      bankAccountId: paymentMethod === 'BANK' ? bankAccountId : null,
      carId: data.carId,
      expenseId: expense.id,
    },
  })
  
  return NextResponse.json(expense)
}
