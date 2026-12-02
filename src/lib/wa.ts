// Helper tautan WhatsApp (wa.me) untuk order dan konfirmasi.

export function waNumber(): string {
  return process.env.NEXT_PUBLIC_WA_NUMBER ?? "6288971393462";
}

export function waLink(message: string): string {
  return `https://wa.me/${waNumber()}?text=${encodeURIComponent(message)}`;
}

export function orderWaMessage(order: {
  code: string;
  serviceName: string;
  title: string;
  quantity: number;
  unit: string;
  speedLabel: string;
  estimatedPrice: string;
  deadline: string;
  customerName: string;
}): string {
  return [
    "Halo MRBAH Joki, saya mau order joki tugas.",
    `Kode order: ${order.code}`,
    `Nama: ${order.customerName}`,
    `Jenis tugas: ${order.serviceName}`,
    `Judul tugas: ${order.title}`,
    `Jumlah: ${order.quantity} ${order.unit}`,
    `Kecepatan: ${order.speedLabel}`,
    `Deadline: ${order.deadline}`,
    `Estimasi dari web: ${order.estimatedPrice}`,
    "Detail tugasnya saya kirim setelah ini ya. Ditunggu konfirmasi harga finalnya, terima kasih.",
  ].join("\n");
}
