import { prisma } from '@/lib/prisma'
import { repairSchema } from '@/lib/validations'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  const body = await req.json()
  const data = repairSchema.parse(body)
  
  const { paymentMethod, bankAccountId, ...repairData } = data
  
  // Create repair
  const repair = await prisma.repair.create({
    data: repairData,
    include: { repairType: true },
  })
  
  // Update car status to IN_REPAIR if not already
  await prisma.car.update({
    where: { id: data.carId },
    data: { status: 'IN_REPAIR' },
  })
  
  // Record transaction
  await prisma.transaction.create({
    data: {
      amount: data.cost,
      type: 'PAID',
      paymentMethod,
      purpose: 'REPAIR',
      description: `Repair: ${repair.repairType.name}`,
      bankAccountId: paymentMethod === 'BANK' ? bankAccountId : null,
      carId: data.carId,
      repairId: repair.id,
    },
  })
  
  return NextResponse.json(repair)
}
