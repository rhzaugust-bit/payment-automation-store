export type PaymentStatus = 'pending' | 'confirmed' | 'failed' | 'expired';

export interface PixDetails {
  txid: string;
  qrCodeSvg: string;
  copiaECola: string;
  expiresAt: string;
}

export interface Payment {
  id: string;
  courseId: string;
  courseTitle: string;
  amount: number;
  method: 'pix';
  status: PaymentStatus;
  pix: PixDetails;
  createdAt: string;
  updatedAt: string;
}
