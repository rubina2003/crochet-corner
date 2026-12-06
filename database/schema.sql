CREATE DATABASE IF NOT EXISTS crochet_corner
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE crochet_corner;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(60) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  image VARCHAR(255) NOT NULL,
  featured_on_home TINYINT(1) NOT NULL DEFAULT 0,
  sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  price INT NOT NULL,
  price_unit VARCHAR(30) NULL,
  image VARCHAR(255) NOT NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_cat_name (category_id, name),
  CONSTRAINT fk_products_category FOREIGN KEY (category_id)
    REFERENCES categories(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cart_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_user_product (user_id, product_id),
  CONSTRAINT fk_cart_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_cart_product FOREIGN KEY (product_id)
    REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS wishlist_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_user_wishlist (user_id, product_id),
  CONSTRAINT fk_wishlist_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_wishlist_product FOREIGN KEY (product_id)
    REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  customer_name VARCHAR(120) NOT NULL,
  customer_email VARCHAR(190) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  shipping_address TEXT NOT NULL,
  total_amount INT NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NULL,
  product_name VARCHAR(150) NOT NULL,
  unit_price INT NOT NULL,
  quantity INT NOT NULL,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id)
    REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id)
    REFERENCES products(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS contact_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed 6 categories
INSERT IGNORE INTO categories (slug, name, description, image, featured_on_home, sort_order) VALUES
('accessories', 'Accessories', 'Unique, handmade accessories like bracelets, hair clips, and headbands. These pieces are perfect for expressing personal style and adding a handcrafted touch to any outfit.', '/images/clip1.webp', 1, 1),
('toys', 'Amigurumi Toys', 'Handmade crochet toys, each with a unique and adorable design. Soft, safe, and perfect for all ages, these amigurumi creations bring a sense of joy and nostalgia to any collection.', '/images/toy6.jpg', 1, 2),
('bags', 'Bags & Purses', 'Beautifully crocheted bags and purses that combine style and functionality. From casual totes to cute purses, each piece is designed to be durable and eye-catching.', '/images/bag3.jpg', 0, 3),
('hats', 'Hats & Beanies', 'Handcrafted crochet hats and beanies to keep you warm and stylish. Available in various colors and patterns, each piece combines comfort with unique, cozy designs that suit any season.', '/images/hat1.jpg', 0, 4),
('decors', 'Home Decors', 'Elegant crochet decor items to add warmth and charm to any room. From coasters to wall hangings, each piece is thoughtfully crafted to bring a cozy touch to your home.', '/images/decor2.webp', 0, 5),
('keychains', 'Keychains', 'Small, stylish keychains perfect for adding a touch of personality to your keys, bags, or backpacks. Each piece is crafted with care, making them both practical and charming accessories.', '/images/key1.avif', 1, 6);

-- Seed 48 products across all 6 categories
INSERT IGNORE INTO products (category_id, name, price, price_unit, image, is_featured)
SELECT c.id, p.name, p.price, p.price_unit, p.image, p.is_featured
FROM categories c
JOIN (
  -- Accessories (9)
  SELECT 'accessories' AS slug, 'Daisy Bracelet' AS name, 150 AS price, NULL AS price_unit, '/images/bracelet1.jpg' AS image, 0 AS is_featured
  UNION ALL SELECT 'accessories', 'Sunflower Bracelet', 150, NULL, '/images/bracelet2.jpg', 0
  UNION ALL SELECT 'accessories', 'Leaf Patterned Bracelet', 150, NULL, '/images/bracelet3.jpg', 0
  UNION ALL SELECT 'accessories', 'Pastel Hairclips (Set of 5)', 60, 'each', '/images/clip1.webp', 0
  UNION ALL SELECT 'accessories', 'Strawberry Hairclips', 80, 'each', '/images/clip2.webp', 0
  UNION ALL SELECT 'accessories', 'Cherry Hairclips', 80, 'each', '/images/clip3.jpg', 0
  UNION ALL SELECT 'accessories', 'Tulip Headband', 250, NULL, '/images/headband1.jpg', 0
  UNION ALL SELECT 'accessories', 'Fox Ear Headband', 200, NULL, '/images/headband2.jpg', 0
  UNION ALL SELECT 'accessories', 'Rose Deer Headband', 250, NULL, '/images/headband3.jpg', 0

  -- Amigurumi Toys (6)
  UNION ALL SELECT 'toys', 'Tiny Highland Cow', 1100, NULL, '/images/toy1.jpg', 0
  UNION ALL SELECT 'toys', 'Sorcerer Owl', 950, NULL, '/images/toy2.jpg', 0
  UNION ALL SELECT 'toys', 'Floppy-Eared Dog', 1100, NULL, '/images/toy3.jpg', 0
  UNION ALL SELECT 'toys', 'Bunny with Bow', 1100, NULL, '/images/toy4.jpg', 0
  UNION ALL SELECT 'toys', 'Little White Cat', 850, NULL, '/images/toy5.webp', 0
  UNION ALL SELECT 'toys', 'Little Peacock', 1200, NULL, '/images/toy6.jpg', 1

  -- Bags & Purses (6)
  UNION ALL SELECT 'bags', 'Strawberry Purse', 450, NULL, '/images/bag1.webp', 0
  UNION ALL SELECT 'bags', 'Rose Bag', 850, NULL, '/images/bag2.webp', 0
  UNION ALL SELECT 'bags', 'Tulip Tote Bag', 950, NULL, '/images/bag3.jpg', 1
  UNION ALL SELECT 'bags', 'Cherry Pink Pouch', 350, NULL, '/images/bag4.avif', 0
  UNION ALL SELECT 'bags', 'Orange Pouch', 450, NULL, '/images/bag5.avif', 0
  UNION ALL SELECT 'bags', 'Moon Tote Bag', 950, NULL, '/images/bag6.webp', 0

  -- Hats & Beanies (8)
  UNION ALL SELECT 'hats', 'Strawberry Hat', 750, NULL, '/images/hat1.jpg', 0
  UNION ALL SELECT 'hats', 'Cow Bucket Hat', 750, NULL, '/images/hat2.jpg', 0
  UNION ALL SELECT 'hats', 'Orange Bucket Hat', 750, NULL, '/images/hat3.jpg', 0
  UNION ALL SELECT 'hats', 'Bear Bucket Hat', 750, NULL, '/images/hat4.jpg', 0
  UNION ALL SELECT 'hats', 'Cute Ghost Bucket Hat', 750, NULL, '/images/hat5.jpg', 1
  UNION ALL SELECT 'hats', 'Pink Sprout Cat Beanie', 650, NULL, '/images/beanie1.jpg', 0
  UNION ALL SELECT 'hats', 'Strawberry Cat Beanie', 650, NULL, '/images/beanie2.jpg', 0
  UNION ALL SELECT 'hats', 'Fall Autumn Cat Beanie', 600, NULL, '/images/beanie4.jpg', 0

  -- Home Decors (9)
  UNION ALL SELECT 'decors', 'Sunflower Bouquet', 1350, NULL, '/images/decor1.webp', 0
  UNION ALL SELECT 'decors', 'Lily Bouquet', 1450, NULL, '/images/decor2.webp', 0
  UNION ALL SELECT 'decors', 'Red Rose', 350, 'each', '/images/decor3.webp', 0
  UNION ALL SELECT 'decors', 'Sunflower', 400, 'each', '/images/decor4.webp', 0
  UNION ALL SELECT 'decors', 'Leaf Patterned Cushion', 1550, NULL, '/images/decor5.jpg', 0
  UNION ALL SELECT 'decors', 'Lace Table Top', 1200, NULL, '/images/decor6.jpg', 0
  UNION ALL SELECT 'decors', 'Oak Leaves & Acorns Garland', 1100, NULL, '/images/decor7.jpg', 0
  UNION ALL SELECT 'decors', 'Christmas Tree Garland', 1050, NULL, '/images/decor8.jpg', 0
  UNION ALL SELECT 'decors', 'Hanging Plant', 850, NULL, '/images/decor9.webp', 0

  -- Keychains (10)
  UNION ALL SELECT 'keychains', 'Sunflower Keychain', 200, 'each', '/images/key1.avif', 1
  UNION ALL SELECT 'keychains', 'Strawberry Keychain', 200, NULL, '/images/key2.jpg', 0
  UNION ALL SELECT 'keychains', 'Pink Rose Keychain', 200, NULL, '/images/key3.png', 0
  UNION ALL SELECT 'keychains', 'Heart Keychain', 200, 'each', '/images/key4.jpg', 0
  UNION ALL SELECT 'keychains', 'Cherry Keychain', 200, 'each', '/images/key5.jpg', 0
  UNION ALL SELECT 'keychains', 'Watermelon Keychain', 200, 'each', '/images/key6.jpg', 0
  UNION ALL SELECT 'keychains', 'Hen Keychain', 250, NULL, '/images/key7.jpg', 0
  UNION ALL SELECT 'keychains', 'Turtle Keychain', 250, NULL, '/images/key8.jpg', 0
  UNION ALL SELECT 'keychains', 'Clown Face Keychain', 200, NULL, '/images/key9.jpg', 0
  UNION ALL SELECT 'keychains', 'Clown Keychain', 350, NULL, '/images/key10.jpg', 0
) p ON c.slug = p.slug;
