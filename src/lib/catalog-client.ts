import type { Product } from './api';
import { formatPrice } from './api';

const API_URL = import.meta.env.PUBLIC_API_URL || 'http://localhost:8000/api';
const WHATSAPP_PHONE = '51997199225';

export type CatalogSort = 'recommended' | 'price_asc' | 'price_desc' | 'name_asc';

export interface CatalogParams {
  page?: number;
  per_page?: number;
  search?: string;
  category?: string;
  categories?: string[];
  sort?: CatalogSort;
}

export interface CatalogMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface CatalogResult {
  data: Product[];
  meta: CatalogMeta;
}

export const FRONT_SORT_MAP: Record<string, CatalogSort> = {
  rec: 'recommended',
  asc: 'price_asc',
  desc: 'price_desc',
  name: 'name_asc',
};

function productOrderMessage(product: { name: string; price: number }): string {
  return `Hola, me interesa el siguiente artículo del catálogo:

*${product.name}*
Precio: S/ ${product.price.toFixed(2)}

¿Podrían confirmarme disponibilidad, tamaños y coordinar la entrega?`;
}

function whatsappUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function productPlaceholder(): string {
  return `<svg class="placeholder" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true">
    <path d="M12 3v18M7.5 8h9" />
    <ellipse cx="12" cy="21" rx="4" ry="1" />
  </svg>`;
}

function whatsappIcon(): string {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.435 9.884-9.881 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
  </svg>`;
}

export function renderProductCard(product: Product): string {
  const categorySlug = product.category?.slug ?? 'sin-categoria';
  const waLink = whatsappUrl(productOrderMessage(product));
  const thumb = product.image_path
    ? `<img src="${escapeHtml(product.image_path)}" alt="${escapeHtml(product.name)}" loading="lazy" decoding="async" width="400" height="400" />`
    : productPlaceholder();

  return `<a class="product" data-cat="${escapeHtml(categorySlug)}" data-price="${product.price}" href="${escapeHtml(waLink)}" target="_blank" rel="noopener noreferrer">
    <div class="thumb">
      ${thumb}
      <span class="quick" aria-hidden="true">${whatsappIcon()}</span>
    </div>
    <h3>${escapeHtml(product.name)}</h3>
    <span class="price">${escapeHtml(formatPrice(product.price))}</span>
  </a>`;
}

export async function fetchCatalog(params: CatalogParams = {}): Promise<CatalogResult> {
  const query = new URLSearchParams();

  if (params.page) query.set('page', String(params.page));
  if (params.per_page) query.set('per_page', String(params.per_page));
  if (params.search?.trim()) query.set('search', params.search.trim());
  if (params.category) query.set('category', params.category);
  if (params.categories?.length) query.set('categories', params.categories.join(','));
  if (params.sort) query.set('sort', params.sort);

  const res = await fetch(`${API_URL}/products?${query.toString()}`, {
    headers: { Accept: 'application/json' },
  });

  if (!res.ok) {
    throw new Error(`API error ${res.status}`);
  }

  const json = await res.json();

  return {
    data: json.data ?? [],
    meta: {
      current_page: json.meta?.current_page ?? 1,
      last_page: json.meta?.last_page ?? 1,
      per_page: json.meta?.per_page ?? 9,
      total: json.meta?.total ?? 0,
    },
  };
}
