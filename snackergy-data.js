// Snackergy Product Data
const SNACKERGY_PRODUCTS = [
  {
    id: 'protein-crunch-chocolate',
    name: 'Protein Crunch — Dark Chocolate',
    shortName: 'Dark Chocolate',
    category: 'protein-bars',
    price: 249,
    originalPrice: 299,
    currency: 'INR',
    description: 'Rich 70% dark chocolate meets crunchy almonds and 20g plant protein. No added sugar, no compromise.',
    longDescription: 'Our signature bar. 70% dark chocolate, roasted almonds, pea protein isolate, and a touch of Himalayan pink salt. 20g protein, 3g net carbs, 5g fiber. Sweetened only with dates and monk fruit.',
    image: 'images/protein-dark-chocolate.avif',
    images: [
      'images/protein-dark-chocolate.avif',
      'images/protein-dark-chocolate-2.avif',
      'images/protein-dark-chocolate-3.avif'
    ],
    badges: ['Bestseller', 'Vegan', 'Keto-Friendly'],
    nutrition: {
      protein: '20g',
      carbs: '18g',
      netCarbs: '3g',
      fiber: '5g',
      sugar: '2g',
      fat: '12g',
      calories: '220'
    },
    ingredients: ['Pea protein isolate', '70% dark chocolate', 'Roasted almonds', 'Dates', 'Chicory root fiber', 'Cocoa butter', 'Monk fruit extract', 'Himalayan pink salt', 'Natural vanilla'],
    allergens: ['Almonds', 'May contain traces of peanuts, tree nuts'],
    dietary: ['Vegan', 'Gluten-Free', 'Keto-Friendly', 'No Added Sugar', 'Soy-Free'],
    stock: 47,
    featured: true,
    rating: 4.8,
    reviews: 324
  },
  {
    id: 'protein-crunch-peanut-butter',
    name: 'Protein Crunch — Peanut Butter',
    shortName: 'Peanut Butter',
    category: 'protein-bars',
    price: 249,
    originalPrice: 299,
    currency: 'INR',
    description: 'Creamy peanut butter, crunchy peanuts, 20g protein. The classic flavor, reimagined for your macros.',
    longDescription: 'Real peanut butter (not flavoring), dry-roasted peanuts, whey protein isolate, and a drizzle of dark chocolate. 20g protein, 4g net carbs. Tastes like a peanut butter cup — fuels like a performance bar.',
    image: 'images/protein-peanut-butter.avif',
    images: [
      'images/protein-peanut-butter.avif',
      'images/protein-peanut-butter-2.avif'
    ],
    badges: ['High Protein', 'Vegetarian'],
    nutrition: {
      protein: '20g',
      carbs: '19g',
      netCarbs: '4g',
      fiber: '5g',
      sugar: '3g',
      fat: '14g',
      calories: '240'
    },
    ingredients: ['Whey protein isolate', 'Peanut butter (peanuts, salt)', 'Dry-roasted peanuts', 'Dates', 'Chicory root fiber', 'Dark chocolate (cocoa mass, cocoa butter)', 'Monk fruit extract', 'Sea salt'],
    allergens: ['Peanuts', 'Milk (whey)', 'May contain tree nuts'],
    dietary: ['Vegetarian', 'Gluten-Free', 'No Added Sugar'],
    stock: 38,
    featured: true,
    rating: 4.7,
    reviews: 289
  },
  {
    id: 'energy-boost-berry',
    name: 'Energy Boost — Mixed Berry',
    shortName: 'Mixed Berry',
    category: 'energy-bars',
    price: 199,
    originalPrice: 249,
    currency: 'INR',
    description: 'Real strawberries, blueberries, raspberries + 10g plant protein. Natural energy from fruit, not caffeine.',
    longDescription: 'Freeze-dried berries, oat flour, almond butter, pea protein, and chia seeds. 10g protein, 8g fiber. No caffeine, no crash — just clean, sustained energy from whole food ingredients.',
    image: 'images/energy-berry.avif',
    images: [
      'images/energy-berry.avif',
      'images/energy-berry-2.avif'
    ],
    badges: ['Natural Energy', 'Vegan', 'High Fiber'],
    nutrition: {
      protein: '10g',
      carbs: '28g',
      netCarbs: '20g',
      fiber: '8g',
      sugar: '12g',
      fat: '8g',
      calories: '210'
    },
    ingredients: ['Oat flour', 'Freeze-dried strawberries', 'Freeze-dried blueberries', 'Freeze-dried raspberries', 'Almond butter', 'Pea protein', 'Dates', 'Chia seeds', 'Chicory root fiber', 'Lemon zest'],
    allergens: ['Almonds', 'Oats (gluten-free)', 'May contain traces of peanuts, tree nuts'],
    dietary: ['Vegan', 'Gluten-Free', 'Dairy-Free', 'No Caffeine', 'Non-GMO'],
    stock: 52,
    featured: true,
    rating: 4.6,
    reviews: 156
  },
  {
    id: 'energy-boost-citrus',
    name: 'Energy Boost — Citrus Ginger',
    shortName: 'Citrus Ginger',
    category: 'energy-bars',
    price: 199,
    originalPrice: 249,
    currency: 'INR',
    description: 'Zesty orange, lemon, and warming ginger. 10g protein, electrolytes, zero caffeine. Refreshingly different.',
    longDescription: 'Orange peel, lemon zest, crystallized ginger, cashew butter, pumpkin seed protein, and coconut water powder for natural electrolytes. 10g protein, 300mg potassium. Bright, bold, and balancing.',
    image: 'images/energy-citrus.avif',
    images: [
      'images/energy-citrus.avif'
    ],
    badges: ['Electrolytes', 'Vegan', 'Refreshing'],
    nutrition: {
      protein: '10g',
      carbs: '26g',
      netCarbs: '18g',
      fiber: '8g',
      sugar: '10g',
      fat: '9g',
      calories: '205'
    },
    ingredients: ['Oat flour', 'Cashew butter', 'Pumpkin seed protein', 'Orange peel', 'Lemon zest', 'Crystallized ginger', 'Dates', 'Coconut water powder', 'Chicory root fiber', 'Chia seeds'],
    allergens: ['Cashews', 'Oats (gluten-free)', 'May contain traces of peanuts, tree nuts'],
    dietary: ['Vegan', 'Gluten-Free', 'Dairy-Free', 'No Caffeine', 'Electrolyte-Rich'],
    stock: 41,
    featured: false,
    rating: 4.5,
    reviews: 98
  },
  {
    id: 'protein-crunch-cookies-cream',
    name: 'Protein Crunch — Cookies & Cream',
    shortName: 'Cookies & Cream',
    category: 'protein-bars',
    price: 249,
    originalPrice: 299,
    currency: 'INR',
    description: 'Crunchy cocoa cookies, white chocolate chips, 20g protein. Tastes like dessert, performs like fuel.',
    longDescription: 'Cocoa cookie pieces, white chocolate (cocoa butter, monk fruit), whey protein isolate, and almond flour. 20g protein, 4g net carbs. The indulgent flavor you crave with the macros you need.',
    image: 'images/protein-cookies-cream.avif',
    images: [
      'images/protein-cookies-cream.avif',
      'images/protein-cookies-cream-2.avif'
    ],
    badges: ['New', 'High Protein', 'Vegetarian'],
    nutrition: {
      protein: '20g',
      carbs: '20g',
      netCarbs: '4g',
      fiber: '6g',
      sugar: '3g',
      fat: '13g',
      calories: '235'
    },
    ingredients: ['Whey protein isolate', 'Almond flour', 'Cocoa cookie pieces (almond flour, cocoa, monk fruit)', 'White chocolate chips (cocoa butter, monk fruit, sunflower lecithin)', 'Dates', 'Chicory root fiber', 'Cocoa butter', 'Natural vanilla'],
    allergens: ['Milk (whey)', 'Almonds', 'May contain traces of peanuts, tree nuts'],
    dietary: ['Vegetarian', 'Gluten-Free', 'No Added Sugar', 'Soy-Free'],
    stock: 29,
    featured: true,
    rating: 4.9,
    reviews: 67
  },
  {
    id: 'variety-pack-8',
    name: 'Variety Pack — 8 Bars',
    shortName: 'Variety 8-Pack',
    category: 'bundles',
    price: 1599,
    originalPrice: 1992,
    currency: 'INR',
    description: 'Try all 4 flavors. 2 of each: Dark Chocolate, Peanut Butter, Mixed Berry, Citrus Ginger. Save 20%.',
    longDescription: 'The best way to discover your favorite. 2 bars of each flavor — 4 Protein Crunch, 4 Energy Boost. Perfect for the week ahead, travel, or gifting. Free shipping included.',
    image: 'images/variety-pack.avif',
    images: [
      'images/variety-pack.avif',
      'images/variety-pack-open.avif'
    ],
    badges: ['Best Value', 'Free Shipping', 'Gift Ready'],
    nutrition: {},
    ingredients: [],
    allergens: ['Almonds', 'Peanuts', 'Cashews', 'Milk (whey in 2 flavors)', 'Oats'],
    dietary: ['Gluten-Free Options', 'Vegan Options Available'],
    stock: 15,
    featured: true,
    rating: 4.8,
    reviews: 203
  },
  {
    id: 'subscription-monthly',
    name: 'Monthly Subscription — 12 Bars',
    shortName: 'Monthly Box',
    category: 'subscription',
    price: 1999,
    originalPrice: 2988,
    currency: 'INR',
    description: '12 bars delivered monthly. Pause or cancel anytime. Save 33% + free shipping forever.',
    longDescription: 'Your favorites, on autopilot. Choose your mix or let us surprise you. Modify, pause, or cancel anytime from your account. Free shipping on every box. Exclusive subscriber flavors.',
    image: 'images/subscription-box.avif',
    images: [
      'images/subscription-box.avif'
    ],
    badges: ['Best Savings', 'Free Shipping Forever', 'Cancel Anytime'],
    nutrition: {},
    ingredients: [],
    allergens: ['Varies by selection'],
    dietary: ['Customizable to your diet'],
    stock: 100,
    featured: true,
    rating: 4.9,
    reviews: 412
  }
];

// Categories for filtering
const CATEGORIES = [
  { id: 'all', name: 'All', icon: 'grid' },
  { id: 'protein-bars', name: 'Protein Bars', icon: 'dumbbell' },
  { id: 'energy-bars', name: 'Energy Bars', icon: 'bolt' },
  { id: 'bundles', name: 'Bundles', icon: 'package' },
  { id: 'subscription', name: 'Subscribe', icon: 'repeat' }
];

// Brand content
const BRAND_CONTENT = {
  hero: {
    eyebrow: 'Fuel your flow',
    headline: 'Real food.<br>Real energy.',
    subheadline: 'Protein bars and energy bars made from ingredients you can pronounce. No artificial anything. Ever.',
    ctaText: 'Shop the collection',
    ctaLink: '#collection',
    secondaryCtaText: 'How it works',
    secondaryCtaLink: '#about'
  },
  ticker: {
    items: [
      '20g protein per bar ✦',
      'Zero artificial ingredients ✦',
      'Gluten-free & vegan options ✦',
      'Free shipping on subscriptions ✦',
      'Made in India ✦'
    ]
  },
  about: {
    eyebrow: 'Our promise',
    headline: 'Ingredients<br>that work.',
    description: 'We started Snackergy because every "healthy" bar we found was either full of artificial junk or tasted like cardboard. So we made our own.',
    features: [
      {
        icon: 'leaf',
        title: 'Real ingredients',
        desc: 'Whole foods you recognize. Dates, nuts, real fruit, quality protein. Nothing made in a lab.'
      },
      {
        icon: 'shield',
        title: 'No compromises',
        desc: 'No artificial sweeteners, no sugar alcohols, no fillers, no seed oils. Clean label, always.'
      },
      {
        icon: 'truck',
        title: 'Made fresh in India',
        desc: 'Small batches, quality controlled, delivered to your door. Freshness you can taste.'
      },
      {
        icon: 'recycle',
        title: 'Planet conscious',
        desc: 'Compostable wrappers, plastic-free shipping, carbon-neutral delivery. Better for you, better for earth.'
      }
    ],
    ctaText: 'See our ingredients',
    ctaLink: '#ingredients'
  },
  newsletter: {
    eyebrow: 'Join the club',
    headline: 'Energy in<br>your inbox.',
    description: 'New flavors, subscriber exclusives, nutrition tips, and 10% off your first order. No spam, just good stuff.',
    placeholder: 'your@email.com',
    buttonText: 'Subscribe'
  },
  footer: {
    brand: 'Snackergy',
    tagline: 'Real food. Real energy.',
    copyright: '© 2025 Snackergy. Made with intention in India.',
    links: {
      shop: ['All Bars', 'Protein Bars', 'Energy Bars', 'Bundles', 'Subscribe & Save'],
      company: ['Our Story', 'Ingredients', 'Nutrition', 'Sustainability', 'Careers'],
      support: ['Contact Us', 'FAQs', 'Shipping & Returns', 'Track Order', 'Wholesale'],
      legal: ['Privacy Policy', 'Terms of Service', 'Cookie Policy']
    },
    social: [
      { platform: 'instagram', url: 'https://instagram.com/snackergy', label: 'Instagram' },
      { platform: 'twitter', url: 'https://twitter.com/snackergy', label: 'Twitter' },
      { platform: 'youtube', url: 'https://youtube.com/@snackergy', label: 'YouTube' }
    ]
  }
};

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SNACKERGY_PRODUCTS, CATEGORIES, BRAND_CONTENT };
}