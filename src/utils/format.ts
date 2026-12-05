import type { CartItem, Product, ProductColor } from '../types';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildSingleProductWhatsAppUrl(
  whatsappNumber: string,
  product: Product,
  size: string,
  color: ProductColor,
  quantity: number
): string {
  const cleanNum = whatsappNumber.replace(/\D/g, '');
  const total = product.sellingPrice * quantity;
  const message = [
    `*VED FASHION — Boutique Order Request*`,
    ``,
    `*Product:* ${product.name}`,
    `*Category:* ${product.category} (${product.gender})`,
    `*Size:* ${size}`,
    `*Color:* ${color.name}`,
    `*Quantity:* ${quantity}`,
    `*Unit Price:* ${formatINR(product.sellingPrice)} (MRP ${formatINR(product.originalPrice)}, ${product.discountPercent}% OFF)`,
    `*Total Amount:* ${formatINR(total)}`,
    ``,
    `Please confirm availability and delivery details.`,
  ].join('\n');

  return `https://wa.me/${cleanNum}?text=${encodeURIComponent(message)}`;
}

export function buildCartWhatsAppUrl(
  whatsappNumber: string,
  items: Array<{ item: CartItem; product: Product }>,
  customer?: { name?: string; phone?: string }
): string {
  const cleanNum = whatsappNumber.replace(/\D/g, '');
  let total = 0;
  let totalSavings = 0;

  const lines = items.map(({ item, product }, idx) => {
    const lineTotal = product.sellingPrice * item.quantity;
    const lineSavings = Math.max(0, product.originalPrice - product.sellingPrice) * item.quantity;
    total += lineTotal;
    totalSavings += lineSavings;
    return `${idx + 1}. *${product.name}* | Size: ${item.size} | Color: ${item.color.name} | Qty: ${item.quantity} — ${formatINR(lineTotal)}`;
  });

  const customerLines =
    customer?.name || customer?.phone
      ? [
          ``,
          `*Customer Details:*`,
          ...(customer.name ? [`Name: ${customer.name}`] : []),
          ...(customer.phone ? [`Mobile: ${customer.phone}`] : []),
        ]
      : [];

  const message = [
    `*VED FASHION — Shopping Bag Order*`,
    ``,
    ...lines,
    ...customerLines,
    ``,
    `*Total Savings:* ${formatINR(totalSavings)}`,
    `*Order Total:* ${formatINR(total)}`,
    ``,
    `Please share payment & dispatch details.`,
  ].join('\n');

  return `https://wa.me/${cleanNum}?text=${encodeURIComponent(message)}`;
}
