export const mockCategories = [
  { id: 'cat_electronics', label: 'Electronics', icon: 'cpu' },
  { id: 'cat_furniture', label: 'Furniture', icon: 'sofa' },
  { id: 'cat_vehicles', label: 'Vehicles', icon: 'car' },
  { id: 'cat_fashion', label: 'Fashion', icon: 'shirt' },
  { id: 'cat_books', label: 'Books', icon: 'book' },
  { id: 'cat_services', label: 'Services', icon: 'briefcase' },
  { id: 'cat_home', label: 'Home & Kitchen', icon: 'home' },
  { id: 'cat_sports', label: 'Sports', icon: 'dumbbell' },
  { id: 'cat_mobiles', label: 'Mobiles & Accessories', icon: 'smartphone' },
  { id: 'cat_clothes', label: 'Clothes & Shoes', icon: 'shirt' },
];

const now = Date.now();
const hours = (h) => new Date(now - h * 60 * 60 * 1000).toISOString();

const generateMobile = (i) => ({
  id: `p_mob_${i}`,
  title: ['iPhone 13 Pro', 'Samsung S22 Ultra', 'AirPods Pro 2', 'Apple Watch S8', 'Wireless Charger'][i % 5] + ` - Excellent Condition`,
  price: 25000 + i * 5000,
  location: ['Lahore', 'Karachi', 'Islamabad'][i % 3],
  coords: [[31.5204, 74.3587], [24.8607, 67.0011], [33.6844, 73.0479]][i % 3],
  postedAt: hours(i),
  categoryId: 'cat_mobiles',
  condition: 'Used - Good',
  images: [
    ['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80',
     'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=600&q=80',
     'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
     'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=600&q=80',
     'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=600&q=80'][i % 5]
  ],
  description: 'Great condition, slightly used.',
  seller: { id: 's_1', name: 'Ahmad', memberSince: '2021', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=70', lastSeen: 'Active today' }
});

const generateClothes = (i) => ({
  id: `p_clo_${i}`,
  title: ['Nike Air Max', 'Denim Jacket', 'Vintage Polo', 'Adidas Joggers', 'Winter Coat'][i % 5] + ` (Size L)`,
  price: 3000 + i * 500,
  location: ['Lahore', 'Karachi', 'Islamabad'][i % 3],
  coords: [[31.5204, 74.3587], [24.8607, 67.0011], [33.6844, 73.0479]][i % 3],
  postedAt: hours(i + 2),
  categoryId: 'cat_clothes',
  condition: 'Like New',
  images: [
    ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
     'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80',
     'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=600&q=80',
     'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=600&q=80',
     'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80'][i % 5]
  ],
  description: 'Barely worn, looking to sell quickly.',
  seller: { id: 's_2', name: 'Hira', memberSince: '2020', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&q=70', lastSeen: 'Active today' }
});

export const mockProducts = [
  ...Array.from({length: 10}).map((_, i) => generateMobile(i)),
  ...Array.from({length: 10}).map((_, i) => generateClothes(i)),
  {
    id: 'p_1046399676',
    title: 'Amazon Kindle Paperwhite (Gen 10) – Like New',
    price: 31999,
    location: 'Gulberg, Lahore',
    coords: [31.5117, 74.3353],
    postedAt: hours(6),
    categoryId: 'cat_electronics',
    condition: 'Used - Like New',
    images: [
      'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=70',
      'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1200&q=70',
      'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1200&q=70',
    ],
    description:
      'Genuine Kindle Paperwhite with crisp display, warm light, and excellent battery life. Includes protective case. Perfect for daily reading and study.',
    seller: {
      id: 's_1',
      name: 'Ahmad',
      memberSince: '2021',
      avatar:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=70',
      lastSeen: 'Active today',
    },
    tags: ['Kindle', 'E-reader', 'Paperwhite'],
  },
  {
    id: 'p_2002',
    title: 'Solid Wood Study Table (Minimal – Eco Finish)',
    price: 18500,
    location: 'Johar Town, Lahore',
    coords: [31.4697, 74.2728],
    postedAt: hours(22),
    categoryId: 'cat_furniture',
    condition: 'Used - Good',
    images: [
      'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=1200&q=70',
      'https://images.unsplash.com/photo-1505693314120-0d443867891c?auto=format&fit=crop&w=1200&q=70',
    ],
    description:
      'Sturdy wooden study table with cable management and smooth edges. Recently polished. Ideal for work-from-home setups.',
    seller: {
      id: 's_2',
      name: 'Hira',
      memberSince: '2020',
      avatar:
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=256&q=70',
      lastSeen: 'Active 2 hours ago',
    },
    tags: ['Desk', 'Wood', 'Workspace'],
  },
  {
    id: 'p_3003',
    title: 'Bicycle – City Ride (Refurbished)',
    price: 14999,
    location: 'DHA, Karachi',
    coords: [24.8198, 67.0494],
    postedAt: hours(30),
    categoryId: 'cat_sports',
    condition: 'Refurbished',
    images: [
      'https://images.unsplash.com/photo-1508975553364-2fda1b6c4c87?auto=format&fit=crop&w=1200&q=70',
      'https://images.unsplash.com/photo-1520975958229-2ee5b214199c?auto=format&fit=crop&w=1200&q=70',
    ],
    description:
      'Refurbished city bicycle with upgraded brakes and tires. Smooth ride, perfect for short commutes and weekend fitness.',
    seller: {
      id: 's_3',
      name: 'Saad',
      memberSince: '2022',
      avatar:
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=256&q=70',
      lastSeen: 'Active yesterday',
    },
    tags: ['Bike', 'Fitness', 'Commute'],
  },
];

export const mockDonations = [
  {
    id: 'd_1',
    title: 'Gently used winter jackets (bundle)',
    location: 'Model Town, Lahore',
    coords: [31.4805, 74.3239],
    postedAt: hours(10),
    images: [
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=70',
      'https://images.unsplash.com/photo-1456885284447-7dd4bb8720bf?auto=format&fit=crop&w=1200&q=70',
    ],
    donor: { name: 'Ayesha', phone: '+92 3xx xxx xxxx' },
    pickupNotes: 'Pickup after 6pm weekdays. Prefer NGO pickup vehicle.',
    description: 'Clean, warm jackets. Sizes mixed. Suitable for community distribution.',
  },
  {
    id: 'd_2',
    title: 'Books for school (Science & English)',
    location: 'PECHS, Karachi',
    coords: [24.8698, 67.0681],
    postedAt: hours(44),
    images: [
      'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1200&q=70',
    ],
    donor: { name: 'Bilal', phone: '+92 3xx xxx xxxx' },
    pickupNotes: 'Weekend pickup preferred.',
    description: 'Textbooks and story books. Good condition. Great for school libraries.',
  },
];

export const mockUsers = [
  { id: 'u_1', name: 'Ahmad', role: 'user', status: 'active', email: 'ahmad@example.com' },
  { id: 'u_2', name: 'Hira', role: 'user', status: 'active', email: 'hira@example.com' },
  { id: 'u_3', name: 'GreenHope NGO', role: 'ngo', status: 'active', email: 'ngo@greenhope.org' },
  { id: 'u_4', name: 'Relife Admin', role: 'admin', status: 'active', email: 'admin@relife.pk' },
];

export const mockSmartBins = [
  {
    id: 'bin_001',
    location: 'Liberty Market, Lahore',
    coords: [31.5117, 74.3353],
    fillLevel: 72,
    status: 'warning',
    lastUpdated: hours(2),
    sections: { plastic: 84, paper: 55, metal: 61, other: 48 },
    history: [
      { t: hours(24), v: 44 },
      { t: hours(18), v: 56 },
      { t: hours(12), v: 63 },
      { t: hours(6), v: 68 },
      { t: hours(2), v: 72 },
    ],
    logs: [
      { id: 'l1', at: hours(3), text: 'Sensor ping OK. Fill trend rising.' },
      { id: 'l2', at: hours(2), text: 'Plastic section nearing capacity.' },
    ],
  },
  {
    id: 'bin_002',
    location: 'Sea View, Karachi',
    coords: [24.7954, 67.0494],
    fillLevel: 28,
    status: 'ok',
    lastUpdated: hours(1),
    sections: { plastic: 22, paper: 31, metal: 18, other: 39 },
    history: [
      { t: hours(24), v: 18 },
      { t: hours(12), v: 24 },
      { t: hours(1), v: 28 },
    ],
    logs: [{ id: 'l1', at: hours(1), text: 'Collection completed. All sections stable.' }],
  },
];

