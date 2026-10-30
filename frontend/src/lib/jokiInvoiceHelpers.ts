const TRIPAY_HOSTS = new Set(['tripay.co.id', 'payment.tripay.co.id']);

export function isAllowedTripayUrl(value: string | null | undefined): boolean {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && TRIPAY_HOSTS.has(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function shouldPollInvoice(statusPembayaran: string | undefined, statusPembelian: string | undefined): boolean {
  if (getInvoiceTerminalMessage(statusPembelian, statusPembayaran)) return false;
  // Polling jika: pembayaran belum lunas ATAU status pengerjaan Pending/Proses
  return statusPembayaran !== 'Paid' || statusPembelian === 'Pending' || statusPembelian === 'Proses';
}

export function getInvoiceTerminalMessage(statusPembelian: string | undefined, statusPembayaran: string | undefined): string | null {
  if (
    statusPembelian === 'Canceled' ||
    statusPembelian === 'Cancelled' ||
    statusPembayaran === 'Canceled' ||
    statusPembayaran === 'Cancelled'
  ) {
    return 'Pesanan dibatalkan';
  }
  if (statusPembelian === 'Gagal' || statusPembelian === 'Failed' || statusPembayaran === 'Failed') {
    return 'Pesanan gagal';
  }
  return null;
}
