// Cliente API minimalista para consumir el backend Laravel
// Se ejecuta en build time (SSG), no se envía al cliente

const API_URL = import.meta.env.PUBLIC_API_URL || 'http://localhost:8000/api';
const CDN_URL = import.meta.env.PUBLIC_CDN_URL || '';

export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  price: number;
  image_path: string | null;
  category: Category | null;
  in_stock: boolean;
}

interface Paginated<T> {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    total: number;
  };
}

async function fetchAPI<T>(endpoint: string): Promise<T> {
  const res = await fetch(`${API_URL}${endpoint}`, {
    headers: { 'Accept': 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`API error ${res.status}: ${endpoint}`);
  }
  return res.json();
}

export async function getProducts(params?: {
  page?: number;
  per_page?: number;
  category?: string;
  search?: string;
  sort?: string;
}): Promise<Product[]> {
  try {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.per_page) query.set('per_page', String(params.per_page));
    if (params?.category) query.set('category', params.category);
    if (params?.search) query.set('search', params.search);
    if (params?.sort) query.set('sort', params.sort);

    const qs = query.toString();
    const res = await fetchAPI<Paginated<Product>>(`/products${qs ? `?${qs}` : '?per_page=100'}`);
    return res.data;
  } catch (e) {
    console.error('Error fetching products:', e);
    return [];
  }
}

export async function getProduct(slug: string): Promise<Product | null> {
  try {
    const res = await fetchAPI<{ data: Product }>(`/products/${slug}`);
    return res.data;
  } catch (e) {
    return null;
  }
}

export async function getCategories(): Promise<Category[]> {
  try {
    const res = await fetchAPI<{ data: Category[] }>('/categories');
    return res.data;
  } catch (e) {
    return [];
  }
}

export function imageUrl(path: string | null): string {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `${CDN_URL}/${path}`.replace(/([^:]\/)\/+/g, '$1');
}

export function formatPrice(price: number): string {
  return `S/ ${price.toFixed(2)}`;
}
