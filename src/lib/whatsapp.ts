export const WHATSAPP_PHONE = '51997199225';

export function whatsappUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
}

export function productOrderMessage(product: {
  name: string;
  price: number;
}): string {
  return `Hola, me interesa el siguiente artículo del catálogo:

*${product.name}*
Precio: S/ ${product.price.toFixed(2)}

¿Podrían confirmarme disponibilidad, tamaños y coordinar la entrega?`;
}

export const generalInquiryMessage =
  'Hola, vi su catálogo de artículos religiosos y me gustaría hacer una consulta sobre un pedido.';
