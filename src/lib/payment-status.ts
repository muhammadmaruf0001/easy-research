// One place that decides how a payment or enrollment payment status is named on screen.
// Stored codes stay unchanged in the database; only the labels change.
//   awaiting_verification / processing  -> Pending
//   paid                               -> Verified
//   failed                             -> Rejected
//   pending (no claim submitted yet)   -> Not submitted

const LABELS: Record<string, string> = {
  pending: 'Not submitted',
  awaiting_verification: 'Pending',
  processing: 'Pending',
  paid: 'Verified',
  failed: 'Rejected',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
};

export function paymentLabel(code: string): string {
  return LABELS[code] ?? code.replace(/_/g, ' ');
}

export function paymentBadgeClass(code: string): string {
  if (code === 'paid') return 'badge badge--ok';
  if (code === 'awaiting_verification' || code === 'processing') return 'badge badge--warn';
  if (code === 'failed') return 'badge badge--bad';
  if (code === 'cancelled' || code === 'refunded') return 'badge badge--muted';
  return 'badge';
}
