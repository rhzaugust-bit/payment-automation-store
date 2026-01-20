import { NextRequest, NextResponse } from 'next/server';
import { courses } from '@/lib/courses';
import { createCharge, getCharge, listCharges, toPayment, updateChargeStatus } from '@/lib/pix-store';
import { PaymentStatus } from '@/types/payment';

function withCors(response: NextResponse) {
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET,POST,PATCH,OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type');
  return response;
}

export async function OPTIONS() {
  return withCors(NextResponse.json({ ok: true }));
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const course = courses.find((item) => item.slug === body.courseSlug);
    if (!course) {
      return withCors(NextResponse.json({ error: 'COURSE_NOT_FOUND' }, { status: 404 }));
    }

    const charge = createCharge(course.id, course.title, course.price);
    const payment = toPayment(charge);

    return withCors(NextResponse.json(payment, { status: 201 }));
  } catch (error) {
    console.error('POST /payments/api/pix error', error);
    return withCors(NextResponse.json({ error: 'PIX_CREATION_FAILED' }, { status: 500 }));
  }
}

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get('id');
  if (!id) {
    return withCors(NextResponse.json({ error: 'MISSING_ID' }, { status: 400 }));
  }

  const charge = getCharge(id);
  if (!charge) {
    return withCors(NextResponse.json({ error: 'PAYMENT_NOT_FOUND' }, { status: 404 }));
  }

  return withCors(NextResponse.json(toPayment(charge)));
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status } = body as { id?: string; status?: PaymentStatus };

    if (!id || !status) {
      return withCors(NextResponse.json({ error: 'INVALID_BODY' }, { status: 400 }));
    }

    const updated = updateChargeStatus(id, status);
    if (!updated) {
      return withCors(NextResponse.json({ error: 'PAYMENT_NOT_FOUND' }, { status: 404 }));
    }

    return withCors(NextResponse.json(toPayment(updated)));
  } catch (error) {
    console.error('PATCH /payments/api/pix error', error);
    return withCors(NextResponse.json({ error: 'UPDATE_FAILED' }, { status: 500 }));
  }
}
