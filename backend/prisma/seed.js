const prisma = require('../src/prisma');

async function main() {
  console.log('🌱 Seeding database...');

  // 0. Clear existing data
  await prisma.wishlist.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  // 1. Create default user
  const bcrypt = require('bcryptjs');
  const hashedPassword = await bcrypt.hash('password123', 10);

  const user = await prisma.user.create({
    data: {
      id: 'default-user-id-001',
      name: 'John Doe',
      email: 'john@example.com',
      password: hashedPassword,
      phone: '9876543210',
      address: '123 E-Commerce St, Koramangala, Bangalore, Karnataka - 560034'
    }
  });
  console.log('✅ Default user created:', user.id);

  // 2. Create Categories
  const categoriesData = [
    { name: 'Mobiles', slug: 'mobiles', icon: '📱' },
    { name: 'Electronics', slug: 'electronics', icon: '💻' },
    { name: 'Fashion', slug: 'fashion', icon: '👕' },
    { name: 'Home & Furniture', slug: 'home-furniture', icon: '🏠' },
    { name: 'Appliances', slug: 'appliances', icon: '🔌' },
    { name: 'Books', slug: 'books', icon: '📚' }
  ];

  const categories = {};
  for (const cat of categoriesData) {
    const category = await prisma.category.create({ data: cat });
    categories[cat.slug] = category;
  }
  console.log('✅ Categories created:', Object.keys(categories).length);

  // 3. Products - using guaranteed-working image URLs
  const productsData = [
    // === MOBILES ===
    {
      categoryId: categories['mobiles'].id,
      title: 'APPLE iPhone 15 (Blue, 128 GB)',
      description: 'Dynamic Island bubbles up alerts and Live Activities. 48MP Main camera with 2x Telephoto. A16 Bionic chip for lightning-fast performance.',
      price: 72999,
      originalPrice: 79900,
      discount: 9,
      stock: 50,
      brand: 'Apple',
      rating: 4.6,
      ratingCount: 23456,
      image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400&h=400&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400&h=400&fit=crop',
        'https://images.unsplash.com/photo-1696446700704-4fe5d1032e59?w=400&h=400&fit=crop'
      ],
      highlights: ['128 GB ROM', '15.49 cm (6.1 inch) Super Retina XDR Display', '48MP + 12MP Dual Camera', 'A16 Bionic Chip'],
      specifications: JSON.stringify({
        General: { Brand: 'Apple', Model: 'iPhone 15', Color: 'Blue', SIM: 'Nano + eSIM' },
        Display: { Size: '6.1 inch', Type: 'Super Retina XDR', Resolution: '2556 x 1179 pixels' },
        Camera: { Rear: '48MP + 12MP', Front: '12MP TrueDepth' },
        Battery: { Capacity: '3349 mAh', Charging: '20W Fast Charging' }
      })
    },
    {
      categoryId: categories['mobiles'].id,
      title: 'SAMSUNG Galaxy S24 Ultra (Titanium Black, 256 GB)',
      description: 'Galaxy AI is here. Meet Galaxy S24 Ultra with a new titanium exterior, 6.8" flat display, and Galaxy AI features.',
      price: 129999,
      originalPrice: 134999,
      discount: 4,
      stock: 25,
      brand: 'Samsung',
      rating: 4.5,
      ratingCount: 15678,
      image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400&h=400&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400&h=400&fit=crop'
      ],
      highlights: ['12 GB RAM | 256 GB ROM', '17.27 cm (6.8 inch) Quad HD+ Display', '200MP + 50MP + 12MP + 10MP', 'Snapdragon 8 Gen 3'],
      specifications: JSON.stringify({
        General: { Brand: 'Samsung', Model: 'Galaxy S24 Ultra', Color: 'Titanium Black' },
        Display: { Size: '6.8 inch', Type: 'Dynamic AMOLED 2X', Resolution: '3120 x 1440 pixels' },
        Camera: { Rear: '200MP + 50MP + 12MP + 10MP', Front: '12MP' },
        Battery: { Capacity: '5000 mAh', Charging: '45W Fast Charging' }
      })
    },
    {
      categoryId: categories['mobiles'].id,
      title: 'OnePlus 12 (Flowy Emerald, 256 GB)',
      description: 'The OnePlus 12 features a stunning 2K 120Hz ProXDR Display, Snapdragon 8 Gen 3, and 50MP Hasselblad camera system.',
      price: 64999,
      originalPrice: 69999,
      discount: 7,
      stock: 40,
      brand: 'OnePlus',
      rating: 4.4,
      ratingCount: 9876,
      image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400&h=400&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400&h=400&fit=crop'
      ],
      highlights: ['12 GB RAM | 256 GB ROM', '17.02 cm (6.7 inch) 2K Display', '50MP + 64MP + 48MP Camera', 'Snapdragon 8 Gen 3'],
      specifications: JSON.stringify({
        General: { Brand: 'OnePlus', Model: 'OnePlus 12', Color: 'Flowy Emerald' },
        Display: { Size: '6.7 inch', Type: 'LTPO AMOLED', Resolution: '3168 x 1440 pixels' },
        Camera: { Rear: '50MP + 64MP + 48MP', Front: '32MP' },
        Battery: { Capacity: '5400 mAh', Charging: '100W SUPERVOOC' }
      })
    },
    {
      categoryId: categories['mobiles'].id,
      title: 'Redmi Note 13 Pro+ 5G (Fusion Purple, 256 GB)',
      description: 'Experience brilliance with 200MP camera, 120W HyperCharge, and stunning 1.5K AMOLED display.',
      price: 29999,
      originalPrice: 34999,
      discount: 14,
      stock: 100,
      brand: 'Redmi',
      rating: 4.3,
      ratingCount: 34567,
      image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=400&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=400&fit=crop'
      ],
      highlights: ['12 GB RAM | 256 GB ROM', '16.94 cm (6.67 inch) 1.5K Display', '200MP + 8MP + 2MP Camera', 'MediaTek Dimensity 7200 Ultra'],
      specifications: JSON.stringify({
        General: { Brand: 'Redmi', Model: 'Note 13 Pro+ 5G', Color: 'Fusion Purple' },
        Display: { Size: '6.67 inch', Type: '1.5K AMOLED', Resolution: '2712 x 1220 pixels' },
        Camera: { Rear: '200MP + 8MP + 2MP', Front: '16MP' },
        Battery: { Capacity: '5000 mAh', Charging: '120W HyperCharge' }
      })
    },

    // === ELECTRONICS ===
    {
      categoryId: categories['electronics'].id,
      title: 'APPLE MacBook Air M2 (8 GB/256 GB SSD/macOS)',
      description: 'Supercharged by M2 chip. Strikingly thin design with Liquid Retina display. Up to 18 hours battery life.',
      price: 99990,
      originalPrice: 114900,
      discount: 13,
      stock: 30,
      brand: 'Apple',
      rating: 4.7,
      ratingCount: 8765,
      image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=400&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=400&fit=crop'
      ],
      highlights: ['Apple M2 Chip', '8 GB Unified Memory', '256 GB SSD', '13.6 inch Liquid Retina Display'],
      specifications: JSON.stringify({
        General: { Brand: 'Apple', Model: 'MacBook Air M2', Color: 'Midnight' },
        Processor: { Type: 'Apple M2', Cores: '8-Core CPU, 8-Core GPU' },
        Memory: { RAM: '8 GB', Storage: '256 GB SSD' },
        Display: { Size: '13.6 inch', Type: 'Liquid Retina', Resolution: '2560 x 1664 pixels' }
      })
    },
    {
      categoryId: categories['electronics'].id,
      title: 'SONY WH-1000XM5 Wireless Noise Cancelling Headphones',
      description: 'Industry-leading noise cancellation with Auto NC Optimizer. Crystal clear hands-free calling with 4 beamforming microphones.',
      price: 26990,
      originalPrice: 34990,
      discount: 23,
      stock: 60,
      brand: 'Sony',
      rating: 4.5,
      ratingCount: 12345,
      image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=400&h=400&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=400&h=400&fit=crop'
      ],
      highlights: ['Industry Leading Noise Cancellation', '30 Hours Battery Life', 'Multipoint Connection', 'Touch Sensor Controls'],
      specifications: JSON.stringify({
        General: { Brand: 'Sony', Model: 'WH-1000XM5', Color: 'Black' },
        Audio: { Driver: '30mm', FrequencyResponse: '4Hz-40kHz' },
        Battery: { Life: '30 Hours', Charging: 'USB-C' },
        Connectivity: { Type: 'Bluetooth 5.2', Codec: 'LDAC, AAC, SBC' }
      })
    },
    {
      categoryId: categories['electronics'].id,
      title: 'SAMSUNG 55 inch Crystal 4K UHD Smart TV',
      description: 'Crystal Processor 4K with Dynamic Crystal Color. AirSlim Design. Smart TV with Tizen OS.',
      price: 44990,
      originalPrice: 64900,
      discount: 31,
      stock: 15,
      brand: 'Samsung',
      rating: 4.3,
      ratingCount: 5678,
      image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400&h=400&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400&h=400&fit=crop'
      ],
      highlights: ['138 cm (55 inch) Display', 'Crystal Processor 4K', '20W Output with Dolby Digital Plus', 'Tizen Smart TV'],
      specifications: JSON.stringify({
        General: { Brand: 'Samsung', Model: 'Crystal 4K', ScreenSize: '55 inches' },
        Display: { Type: 'LED', Resolution: '3840 x 2160 (4K UHD)', RefreshRate: '60Hz' },
        Audio: { Output: '20W', Technology: 'Dolby Digital Plus' },
        Smart: { OS: 'Tizen', WiFi: 'Yes', Bluetooth: 'Yes' }
      })
    },
    {
      categoryId: categories['electronics'].id,
      title: 'boAt Rockerz 450 Bluetooth Wireless Headphone',
      description: 'Immerse yourself in the world of music with boAt Rockerz 450. 40mm dynamic drivers deliver immersive HD sound.',
      price: 999,
      originalPrice: 2990,
      discount: 67,
      stock: 200,
      brand: 'boAt',
      rating: 4.1,
      ratingCount: 89012,
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop'
      ],
      highlights: ['40mm Dynamic Drivers', '15 Hours Playback', 'Padded Ear Cushions', 'Bluetooth v5.0'],
      specifications: JSON.stringify({
        General: { Brand: 'boAt', Model: 'Rockerz 450', Color: 'Luscious Black' },
        Audio: { Driver: '40mm', Type: 'Over-Ear' },
        Battery: { Life: '15 Hours', Charging: 'Micro USB' },
        Connectivity: { Type: 'Bluetooth 5.0', Range: '10m' }
      })
    },

    // === FASHION ===
    {
      categoryId: categories['fashion'].id,
      title: 'PUMA Sneakers For Men (White)',
      description: 'Comfortable and stylish casual sneakers from Puma. Perfect for everyday wear with cushioned insole.',
      price: 1999,
      originalPrice: 4999,
      discount: 60,
      stock: 100,
      brand: 'Puma',
      rating: 4.2,
      ratingCount: 45678,
      image: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=400&h=400&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=400&h=400&fit=crop'
      ],
      highlights: ['Synthetic Upper', 'Lace-Ups', 'Cushioned Insole', 'Rubber Outsole'],
      specifications: JSON.stringify({
        General: { Brand: 'Puma', Type: 'Sneakers', Color: 'White', IdealFor: 'Men' },
        Material: { Upper: 'Synthetic', Sole: 'Rubber' },
        Features: { Closure: 'Lace-Ups', Occasion: 'Casual' }
      })
    },
    {
      categoryId: categories['fashion'].id,
      title: 'Levi\'s Men Slim Fit Jeans (Blue)',
      description: 'Classic Levi\'s slim fit jeans with stretch. Mid-rise, 5-pocket styling for timeless appeal.',
      price: 1299,
      originalPrice: 2999,
      discount: 57,
      stock: 80,
      brand: 'Levi\'s',
      rating: 4.3,
      ratingCount: 23456,
      image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&h=400&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&h=400&fit=crop'
      ],
      highlights: ['Slim Fit', 'Mid Rise', 'Cotton Blend with Stretch', '5-Pocket Styling'],
      specifications: JSON.stringify({
        General: { Brand: 'Levi\'s', Type: 'Jeans', Color: 'Blue', IdealFor: 'Men' },
        Material: { Fabric: 'Cotton Blend', Fit: 'Slim' },
        Features: { Rise: 'Mid Rise', Pockets: '5' }
      })
    },
    {
      categoryId: categories['fashion'].id,
      title: 'Nike Air Max 270 React Running Shoes',
      description: 'Nike Air Max 270 React combines lifestyle Air Max cushioning with React foam for an extremely smooth ride.',
      price: 8995,
      originalPrice: 14995,
      discount: 40,
      stock: 35,
      brand: 'Nike',
      rating: 4.5,
      ratingCount: 6789,
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop'
      ],
      highlights: ['React Technology Foam', 'Air Max 270 Cushioning', 'Lightweight Mesh Upper', 'Rubber Outsole'],
      specifications: JSON.stringify({
        General: { Brand: 'Nike', Type: 'Running Shoes', Color: 'Black/White', IdealFor: 'Men' },
        Material: { Upper: 'Mesh', Sole: 'Rubber' },
        Technology: { Cushioning: 'Air Max 270 + React', Weight: 'Lightweight' }
      })
    },
    {
      categoryId: categories['fashion'].id,
      title: 'Allen Solly Men Checkered Casual Shirt',
      description: 'Stay stylish with this checkered casual shirt from Allen Solly. Regular fit with button-down collar.',
      price: 899,
      originalPrice: 1999,
      discount: 55,
      stock: 120,
      brand: 'Allen Solly',
      rating: 4.0,
      ratingCount: 11234,
      image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&h=400&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&h=400&fit=crop'
      ],
      highlights: ['Cotton Fabric', 'Regular Fit', 'Full Sleeve', 'Checkered Pattern'],
      specifications: JSON.stringify({
        General: { Brand: 'Allen Solly', Type: 'Casual Shirt', Pattern: 'Checkered', IdealFor: 'Men' },
        Material: { Fabric: '100% Cotton', Fit: 'Regular' },
        Features: { Sleeve: 'Full Sleeve', Collar: 'Button Down' }
      })
    },

    // === HOME & FURNITURE ===
    {
      categoryId: categories['home-furniture'].id,
      title: 'IKEA KALLAX Shelf Unit (White)',
      description: 'Versatile shelving unit that can be placed on the floor or mounted on the wall. Perfect for books, décor, or storage boxes.',
      price: 5990,
      originalPrice: 8990,
      discount: 33,
      stock: 20,
      brand: 'IKEA',
      rating: 4.4,
      ratingCount: 3456,
      image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=400&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=400&fit=crop'
      ],
      highlights: ['Engineered Wood', '4 Cube Storage', 'Wall Mountable', 'Easy Assembly'],
      specifications: JSON.stringify({
        General: { Brand: 'IKEA', Type: 'Shelf Unit', Color: 'White' },
        Dimensions: { Height: '147 cm', Width: '77 cm', Depth: '39 cm' },
        Material: { Primary: 'Engineered Wood', Finish: 'Laminated' }
      })
    },
    {
      categoryId: categories['home-furniture'].id,
      title: 'Wakefit Orthopaedic Memory Foam Mattress (Queen)',
      description: 'Medium firm mattress with memory foam layer for pressure relief. Orthopaedic support for spine alignment.',
      price: 8499,
      originalPrice: 16318,
      discount: 48,
      stock: 45,
      brand: 'Wakefit',
      rating: 4.3,
      ratingCount: 67890,
      image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=400&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=400&fit=crop'
      ],
      highlights: ['Memory Foam', 'Queen Size (72x60x6 inches)', 'Medium Firm', '10 Year Warranty'],
      specifications: JSON.stringify({
        General: { Brand: 'Wakefit', Type: 'Mattress', Size: 'Queen' },
        Material: { Primary: 'Memory Foam', Firmness: 'Medium Firm' },
        Dimensions: { Length: '72 inches', Width: '60 inches', Thickness: '6 inches' }
      })
    },
    {
      categoryId: categories['home-furniture'].id,
      title: 'Nilkamal Novella Series Chair (Set of 2)',
      description: 'Virgin polymer chairs with glossy finish. Stackable design for easy storage. Perfect for home or garden.',
      price: 1899,
      originalPrice: 3200,
      discount: 41,
      stock: 60,
      brand: 'Nilkamal',
      rating: 4.0,
      ratingCount: 15678,
      image: 'https://images.unsplash.com/photo-1503602642458-232111445657?w=400&h=400&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1503602642458-232111445657?w=400&h=400&fit=crop'
      ],
      highlights: ['Virgin Polymer', 'Glossy Finish', 'Stackable Design', 'Set of 2'],
      specifications: JSON.stringify({
        General: { Brand: 'Nilkamal', Type: 'Chair', Color: 'White' },
        Material: { Primary: 'Virgin Polymer', Finish: 'Glossy' },
        Features: { Stackable: 'Yes', SetContents: '2 Chairs' }
      })
    },

    // === APPLIANCES ===
    {
      categoryId: categories['appliances'].id,
      title: 'LG 8 kg 5 Star Inverter Fully-Automatic Front Load Washing Machine',
      description: 'AI Direct Drive technology identifies fabric and optimises wash motions. Steam wash for allergen-free cleaning.',
      price: 33990,
      originalPrice: 47990,
      discount: 29,
      stock: 10,
      brand: 'LG',
      rating: 4.4,
      ratingCount: 9876,
      image: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=400&h=400&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=400&h=400&fit=crop'
      ],
      highlights: ['8 kg Capacity', '5 Star Energy Rating', 'AI Direct Drive', 'Steam Wash'],
      specifications: JSON.stringify({
        General: { Brand: 'LG', Type: 'Front Load Washing Machine', Capacity: '8 kg' },
        Features: { Technology: 'AI Direct Drive', SteamWash: 'Yes', EnergyRating: '5 Star' },
        Dimensions: { Height: '85 cm', Width: '60 cm', Depth: '62 cm' }
      })
    },
    {
      categoryId: categories['appliances'].id,
      title: 'Havells Instanio Prime 3L Instant Water Heater',
      description: 'Color changing LED indicator. Heavy duty heating element with Feroglas coated tank for durability.',
      price: 3699,
      originalPrice: 5900,
      discount: 37,
      stock: 80,
      brand: 'Havells',
      rating: 4.2,
      ratingCount: 12345,
      image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&h=400&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&h=400&fit=crop'
      ],
      highlights: ['3 Litre Capacity', 'Color Changing LED', 'ISI Certified', '5 Star Rating'],
      specifications: JSON.stringify({
        General: { Brand: 'Havells', Type: 'Instant Water Heater', Capacity: '3 Litres' },
        Features: { Heating: '3000W Element', Safety: 'Thermal Cut-out, Pressure Release Valve' },
        Rating: { Energy: '5 Star', ISI: 'Certified' }
      })
    },
    {
      categoryId: categories['appliances'].id,
      title: 'Samsung 253L 3 Star Frost Free Double Door Refrigerator',
      description: 'Digital Inverter Technology for energy efficiency and less noise. Convertible 5-in-1 modes.',
      price: 24990,
      originalPrice: 31990,
      discount: 22,
      stock: 18,
      brand: 'Samsung',
      rating: 4.3,
      ratingCount: 15678,
      image: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=400&h=400&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=400&h=400&fit=crop'
      ],
      highlights: ['253 Litre Capacity', '3 Star Energy Rating', 'Digital Inverter Compressor', 'Convertible 5-in-1'],
      specifications: JSON.stringify({
        General: { Brand: 'Samsung', Type: 'Double Door Refrigerator', Capacity: '253 Litres' },
        Features: { Technology: 'Digital Inverter', Convertible: '5-in-1 Modes', Defrost: 'Frost Free' },
        Rating: { Energy: '3 Star' }
      })
    },

    // === BOOKS ===
    {
      categoryId: categories['books'].id,
      title: 'Atomic Habits by James Clear (Paperback)',
      description: 'An Easy & Proven Way to Build Good Habits & Break Bad Ones. #1 New York Times bestseller.',
      price: 325,
      originalPrice: 799,
      discount: 59,
      stock: 200,
      brand: 'Penguin',
      rating: 4.6,
      ratingCount: 123456,
      image: 'https://m.media-amazon.com/images/I/81ANaVZk5LL._SY466_.jpg',
      images: [
        'https://m.media-amazon.com/images/I/81ANaVZk5LL._SY466_.jpg'
      ],
      highlights: ['Paperback Edition', 'Author: James Clear', '320 Pages', 'Self-Help / Personal Development'],
      specifications: JSON.stringify({
        General: { Author: 'James Clear', Publisher: 'Penguin Random House', Genre: 'Self-Help' },
        Details: { Pages: '320', Language: 'English', ISBN: '978-0735211292', Format: 'Paperback' }
      })
    },
    {
      categoryId: categories['books'].id,
      title: 'The Psychology of Money by Morgan Housel',
      description: 'Timeless lessons on wealth, greed, and happiness. 19 short stories exploring the strange ways people think about money.',
      price: 299,
      originalPrice: 399,
      discount: 25,
      stock: 150,
      brand: 'Jaico',
      rating: 4.5,
      ratingCount: 78901,
      image: 'https://m.media-amazon.com/images/I/81Dky+tD+pL._SY466_.jpg',
      images: [
        'https://m.media-amazon.com/images/I/81Dky+tD+pL._SY466_.jpg'
      ],
      highlights: ['Paperback', 'Author: Morgan Housel', '252 Pages', 'Finance / Economics'],
      specifications: JSON.stringify({
        General: { Author: 'Morgan Housel', Publisher: 'Jaico Publishing', Genre: 'Finance' },
        Details: { Pages: '252', Language: 'English', ISBN: '978-9390166268', Format: 'Paperback' }
      })
    },
    {
      categoryId: categories['books'].id,
      title: 'Rich Dad Poor Dad by Robert T. Kiyosaki',
      description: 'What the Rich Teach Their Kids About Money That the Poor and Middle Class Do Not! 25th Anniversary Edition.',
      price: 249,
      originalPrice: 399,
      discount: 38,
      stock: 180,
      brand: 'Plata Publishing',
      rating: 4.5,
      ratingCount: 98765,
      image: 'https://m.media-amazon.com/images/I/81bsw6fnUiL._SY466_.jpg',
      images: [
        'https://m.media-amazon.com/images/I/81bsw6fnUiL._SY466_.jpg'
      ],
      highlights: ['Paperback', 'Author: Robert T. Kiyosaki', '336 Pages', 'Personal Finance'],
      specifications: JSON.stringify({
        General: { Author: 'Robert T. Kiyosaki', Publisher: 'Plata Publishing', Genre: 'Personal Finance' },
        Details: { Pages: '336', Language: 'English', ISBN: '978-1612681139', Format: 'Paperback' }
      })
    }
  ];

  for (const productData of productsData) {
    await prisma.product.create({ data: productData });
  }
  console.log('✅ Products created:', productsData.length);

  console.log('🎉 Database seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
