import { apiClient } from '../utils/apiClient.js';
import { mockCategories } from './mock/data.js';

let cachedCategories = [...mockCategories];
let cachedHomeData = null;

const formatProduct = (p) => ({
  id: p._id,
  title: p.title,
  price: p.price,
  location: p.location ? `${p.location.city}, ${p.location.country}` : 'Pakistan',
  postedAt: p.createdAt,
  categoryId: p.mainCategory, // Assuming UI uses mainCategory as categoryId
  mainCategory: p.mainCategory,
  subCategory: p.subCategory,
  condition: p.condition,
  images: p.images && p.images.length > 0 
    ? p.images.map(img => img.url || img) 
    : ['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80'],
  description: p.description,
  seller: p.seller ? {
    id: p.seller._id,
    name: p.contactName || p.seller.name,
    phone: p.contactPhone || p.seller.phone,
    avatar: p.seller.avatar?.url || p.seller.avatar || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=70',
    memberSince: p.seller.createdAt ? new Date(p.seller.createdAt).getFullYear().toString() : '2023',
  } : null,
  listingType: p.listingType,
  isPremium: p.isPremium,
  isFeatured: p.isFeatured,
  premiumStatus: p.premiumStatus,
  views: p.views || 0,
  contactName: p.contactName,
  contactPhone: p.contactPhone,
});

export const catalogService = {
  getCachedHome() {
    return cachedHomeData;
  },

  async getHome() {
    const fetchPromise = (async () => {
      const [trendingRes, allProductsRes, slidersRes] = await Promise.all([
        apiClient.get('/product/products/trending'),
        apiClient.get('/product/products'),
        apiClient.get('/sliders')
      ]);

      const trendingProducts = (trendingRes.products || []).map(formatProduct);
      const allProducts = (allProductsRes.products || []).map(formatProduct);

      // Assign a temporary random value to each product for stable shuffling of equal-view products
      const randomizedProducts = allProducts.map(p => ({
        ...p,
        _rand: Math.random()
      }));

      // Sort: most views above, less views below. If views are equal, shuffle them randomly!
      randomizedProducts.sort((a, b) => {
        const diff = (b.views || 0) - (a.views || 0);
        if (diff !== 0) return diff;
        return a._rand - b._rand;
      });

      const sliders = (slidersRes.sliders || []).map(s => ({
        id: s._id,
        title: s.title,
        subtitle: s.subtitle,
        image: s.image?.url
      }));

      // Dynamically refresh categories in the cache on home request
      try {
        const res = await apiClient.get('/product/categories');
        if (res && res.success && res.categories) {
          cachedCategories = res.categories.map(c => ({
            id: c.categoryId,
            label: c.name,
            icon: c.icon || 'tag',
            productCount: c.productCount || 0
          }));
        }
      } catch (err) {
        console.error("Failed to load categories in getHome", err);
      }

      const result = {
        hero: sliders.length > 0 ? sliders : [
          {
            id: 'h1',
            title: 'Buy. Sell. Donate.',
            subtitle: 'A greener marketplace with real impact.',
            image: 'https://images.unsplash.com/photo-1520962917968-5f5d1d5c82bb?auto=format&fit=crop&w=1600&q=70',
          },
        ],
        categories: cachedCategories,
        featured: trendingProducts,
        latest: randomizedProducts,
      };

      cachedHomeData = result;
      return result;
    })();

    // If cache is already primed, return it instantly and refresh in the background
    if (cachedHomeData) {
      fetchPromise.catch(err => console.error("Background home refresh failed", err));
      return cachedHomeData;
    }

    return fetchPromise;
  },

  async search(query, filters = {}) {
    let path = '/product/products';
    const params = new URLSearchParams();
    
    if (query) params.append('keyword', query);
    if (filters.categoryId) params.append('mainCategory', filters.categoryId);
    if (filters.minPrice) params.append('minPrice', filters.minPrice);
    if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
    if (filters.location) params.append('city', filters.location);
    if (filters.sort) params.append('sort', filters.sort);
    
    const queryString = params.toString();
    if (queryString) {
      path = `/product/products/filter?${queryString}`;
    }

    const res = await apiClient.get(path);
    return (res.products || []).map(formatProduct);
  },

  async getProductById(id) {
    const res = await apiClient.get(`/product/products/${id}`);
    return res.product ? formatProduct(res.product) : null;
  },

  async fetchCategories() {
    try {
      const res = await apiClient.get('/product/categories');
      if (res && res.success && res.categories) {
        cachedCategories = res.categories.map(c => ({
          id: c.categoryId,
          label: c.name,
          icon: c.icon || 'tag',
          productCount: c.productCount || 0
        }));
      }
    } catch (err) {
      console.error("Failed to fetch dynamic categories", err);
    }
    return cachedCategories;
  },

  getCategories() {
    return cachedCategories;
  },

  async getDonations() {
    // In backend, donations are listingType: "donate"
    const res = await apiClient.get('/product/products/filter?listingType=donate');
    return (res.products || []).map(formatProduct);
  },

  async getDonationById(id) {
    const res = await apiClient.get(`/product/products/${id}`);
    return res.product ? formatProduct(res.product) : null;
  },
  
  async createProduct(productData) {
    return await apiClient.post('/product/products', productData);
  },

  async deleteProduct(id) {
    return await apiClient.delete(`/product/products/${id}`);
  },

  async updateProduct(id, data) {
    return await apiClient.patch(`/product/products/${id}`, data);
  },
  async getBanners() {
    const res = await apiClient.get('/sliders?type=banner');
    return (res.sliders || []).map(s => ({
      id: s._id,
      title: s.title,
      subtitle: s.subtitle,
      image: s.image?.url
    }));
  },
  formatProduct: formatProduct
};
