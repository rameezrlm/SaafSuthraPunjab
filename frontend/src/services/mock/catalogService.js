import { sleep } from '../../utils/sleep.js';
import { mockCategories, mockDonations, mockProducts, mockUsers } from './data.js';

function includesInsensitive(hay, needle) {
  return String(hay || '').toLowerCase().includes(String(needle || '').toLowerCase());
}

export const mockCatalogService = {
  async getHome() {
    await sleep(500);
    return {
      hero: [
        {
          id: 'h1',
          title: 'Buy. Sell. Donate.',
          subtitle: 'A greener marketplace with real impact.',
          image:
            'https://images.unsplash.com/photo-1520962917968-5f5d1d5c82bb?auto=format&fit=crop&w=1600&q=70',
        },
        {
          id: 'h2',
          title: 'Circular economy, made simple.',
          subtitle: 'Reduce waste. Reuse products. Support NGOs.',
          image:
            'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1600&q=70',
        },
        {
          id: 'h3',
          title: 'Smart bins, smarter cities.',
          subtitle: 'Track waste levels and keep communities clean.',
          image:
            'https://images.unsplash.com/photo-1528323273322-d81458248d40?auto=format&fit=crop&w=1600&q=70',
        },
      ],
      categories: mockCategories,
      featured: mockProducts.slice(0, 2),
      latest: mockProducts,
    };
  },

  async search(query, filters = {}) {
    await sleep(550);
    let items = [...mockProducts];

    // Text search: match title, description, tags, location
    if (query && query.trim()) {
      const q = query.trim().toLowerCase();
      items = items.filter((p) =>
        includesInsensitive(p.title, q) ||
        includesInsensitive(p.description, q) ||
        includesInsensitive(p.location, q) ||
        (Array.isArray(p.tags) && p.tags.some((t) => includesInsensitive(t, q)))
      );
    }

    // Category filter
    if (filters.categoryId) {
      items = items.filter((p) => p.categoryId === filters.categoryId);
    }

    // Location filter
    if (filters.location && filters.location.trim()) {
      items = items.filter((p) => includesInsensitive(p.location, filters.location));
    }

    // Price filters — only apply when the value is a non-empty, valid number
    const min = filters.minPrice !== '' && filters.minPrice != null ? Number(filters.minPrice) : null;
    const max = filters.maxPrice !== '' && filters.maxPrice != null ? Number(filters.maxPrice) : null;
    if (min !== null && !isNaN(min)) items = items.filter((p) => p.price >= min);
    if (max !== null && !isNaN(max)) items = items.filter((p) => p.price <= max);

    // Sort
    if (filters.sort === 'price_asc') items.sort((a, b) => a.price - b.price);
    else if (filters.sort === 'price_desc') items.sort((a, b) => b.price - a.price);
    else items.sort((a, b) => new Date(b.postedAt) - new Date(a.postedAt));

    return items;
  },

  async getProductById(id) {
    await sleep(450);
    return mockProducts.find((p) => p.id === id) || null;
  },

  getCategories() {
    return mockCategories;
  },

  async getDonations() {
    await sleep(520);
    return mockDonations;
  },

  async getDonationById(id) {
    await sleep(420);
    return mockDonations.find((d) => d.id === id) || null;
  },

  async getUsers() {
    await sleep(500);
    return mockUsers;
  },

  async getListingsForModeration() {
    await sleep(650);
    return mockProducts.map((p) => ({ ...p, status: 'pending' }));
  },

  async getDonationsForModeration() {
    await sleep(650);
    return mockDonations.map((d) => ({ ...d, status: 'pending' }));
  },
};

