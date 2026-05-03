import { NextResponse } from 'next/server'

export async function GET(request, { params }) {
  return NextResponse.json({
    message: 'The Political Review prototype API is alive.',
    path: params?.path || [],
  })
}
