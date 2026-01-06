import { prisma } from '@/lib/prisma'
import { saleSchema } from '@/lib/validations'
import { NextResponse } from 'next/server'

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await req.json()
  const data = saleSchema.parse({ ...body, carId: id })
  
  const { paymentMethod, bankAccountId, bankAmount, cashAmount, carId, ...saleData } = data
  
  // Get current car to check if it's booked
  const currentCar = await prisma.car.findUnique({ where: { id } })
  const bookingAmount = currentCar?.isBooked ? currentCar.bookingAmount || 0 : 0
  const remainingAmount = saleData.salePrice - bookingAmount
  
  // Update car with sale info
  const car = await prisma.car.update({
    where: { id },
    data: {
      ...saleData,
      saleDate: new Date(),
      status: 'SOLD',
    },
  })
  
  // Record incoming payment (remaining amount after booking)
  const paymentAmount = remainingAmount > 0 ? remainingAmount : saleData.salePrice
  const paymentDescription = bookingAmount > 0 
    ? `Sale of car (Remaining: ${remainingAmount}, Booking: ${bookingAmount})`
    : `Sale of car`
  
  if (paymentMethod === 'BANK' && bankAccountId) {
    await prisma.transaction.create({
      data: {
        amount: paymentAmount,
        type: 'RECEIVED',
        paymentMethod: 'BANK',
        purpose: 'SALE',
        description: paymentDescription,
        bankAccountId,
        carId: id,
      },
    })
  } else if (paymentMethod === 'CASH') {
    await prisma.transaction.create({
      data: {
        amount: paymentAmount,
        type: 'RECEIVED',
        paymentMethod: 'CASH',
        purpose: 'SALE',
        description: paymentDescription,
        carId: id,
      },
    })
  } else if (paymentMethod === 'MIXED' && bankAccountId && bankAmount && cashAmount) {
    await prisma.$transaction([
      prisma.transaction.create({
        data: {
          amount: bankAmount,
          type: 'RECEIVED',
          paymentMethod: 'BANK',
          purpose: 'SALE',
          description: `Sale of car (Bank)`,
          bankAccountId,
          carId: id,
        },
      }),
      prisma.transaction.create({
        data: {
          amount: cashAmount,
          type: 'RECEIVED',
          paymentMethod: 'CASH',
          purpose: 'SALE',
          description: `Sale of car (Cash)`,
          carId: id,
        },
      }),
    ])
  }
  
  return NextResponse.json(car)
}
