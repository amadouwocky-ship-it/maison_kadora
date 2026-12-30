import fs from 'node:fs'
import path from 'node:path'
import mysql from 'mysql2/promise'

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local')
  if (!fs.existsSync(envPath)) return
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/)
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIndex = trimmed.indexOf('=')
    if (eqIndex === -1) continue
    const key = trimmed.slice(0, eqIndex).trim()
    const value = trimmed.slice(eqIndex + 1).trim()
    if (!process.env[key]) {
      process.env[key] = value
    }
  }
}

loadEnvLocal()

const host = process.env.TIDB_HOST
const port = Number(process.env.TIDB_PORT || 4000)
const user = process.env.TIDB_USER
const password = process.env.TIDB_PASSWORD
const database = process.env.TIDB_DATABASE || 'kadora'

if (!host || !user || !password) {
  console.error('Missing TIDB_HOST, TIDB_USER, or TIDB_PASSWORD in environment / .env.local')
  process.exit(1)
}

async function main() {
  const connection = await mysql.createConnection({
    host,
    port,
    user,
    password,
    ssl: {
      minVersion: 'TLSv1.2',
      rejectUnauthorized: true,
    },
  })

  try {
    console.log(`Connecting to TiDB Cloud (${host}:${port})...`)
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    )
    await connection.query(`USE \`${database}\``)
    console.log(`Database "${database}" ready.`)

    await connection.query(`
      CREATE TABLE IF NOT EXISTS universes (
        id VARCHAR(64) PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        description TEXT NOT NULL,
        approach_phrase TEXT,
        image MEDIUMTEXT NOT NULL,
        image_alt VARCHAR(255) NOT NULL,
        sort_order INT NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    await connection.query(`ALTER TABLE universes MODIFY COLUMN image MEDIUMTEXT NOT NULL`)
    await connection.query(`ALTER TABLE universes ADD COLUMN IF NOT EXISTS approach_phrase TEXT`)

    await connection.query(`
      CREATE TABLE IF NOT EXISTS products (
        id VARCHAR(64) PRIMARY KEY,
        universe_id VARCHAR(64) NOT NULL,
        name VARCHAR(160) NOT NULL,
        description TEXT,
        price INT NOT NULL,
        image MEDIUMTEXT NOT NULL,
        image_alt VARCHAR(255) NOT NULL,
        keywords VARCHAR(255) NOT NULL DEFAULT '',
        stock INT NOT NULL DEFAULT 15,
        is_featured BOOLEAN NOT NULL DEFAULT TRUE,
        sort_order INT NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_products_universe (universe_id),
        CONSTRAINT fk_products_universe FOREIGN KEY (universe_id) REFERENCES universes(id) ON UPDATE CASCADE
      )
    `)

    await connection.query(`ALTER TABLE products MODIFY COLUMN image MEDIUMTEXT NOT NULL`)

    await connection.query(`
      CREATE TABLE IF NOT EXISTS product_images (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        product_id VARCHAR(64) NOT NULL,
        image_data MEDIUMTEXT NOT NULL,
        sort_order INT NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_product_images_product (product_id),
        CONSTRAINT fk_product_images_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
      )
    `)

    await connection.query(`
      CREATE TABLE IF NOT EXISTS newsletter_subscribers (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    await connection.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        order_number VARCHAR(32) NOT NULL UNIQUE,
        customer_name VARCHAR(160) NOT NULL,
        customer_email VARCHAR(255) NULL,
        customer_phone VARCHAR(64) NOT NULL,
        delivery_address TEXT NOT NULL,
        notes TEXT,
        total_amount INT NOT NULL,
        status VARCHAR(32) NOT NULL DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    await connection.query(`ALTER TABLE orders MODIFY COLUMN customer_email VARCHAR(255) NULL`)

    await connection.query(`
      CREATE TABLE IF NOT EXISTS order_items (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        order_id BIGINT NOT NULL,
        product_id VARCHAR(64) NOT NULL,
        product_name VARCHAR(160) NOT NULL,
        selected_image MEDIUMTEXT,
        unit_price INT NOT NULL,
        quantity INT NOT NULL,
        line_total INT NOT NULL,
        INDEX idx_order_items_order (order_id),
        CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
      )
    `)

    await connection.query(`ALTER TABLE order_items ADD COLUMN IF NOT EXISTS selected_image MEDIUMTEXT`)

    await connection.query(`
      CREATE TABLE IF NOT EXISTS bespoke_requests (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        customer_name VARCHAR(160) NOT NULL,
        customer_email VARCHAR(255) NOT NULL,
        customer_phone VARCHAR(64) NOT NULL,
        occasion VARCHAR(120) NOT NULL,
        budget VARCHAR(80),
        message TEXT NOT NULL,
        status VARCHAR(32) NOT NULL DEFAULT 'new',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    await connection.query(`
      CREATE TABLE IF NOT EXISTS customers (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        full_name VARCHAR(160) NOT NULL,
        email VARCHAR(255) NULL UNIQUE,
        phone VARCHAR(64) NOT NULL,
        address TEXT,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    await connection.query(`ALTER TABLE customers MODIFY COLUMN email VARCHAR(255) NULL`)

    await connection.query(`
      CREATE TABLE IF NOT EXISTS admin_journals (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(200) NOT NULL,
        category VARCHAR(64) NOT NULL DEFAULT 'Général',
        content TEXT NOT NULL,
        entry_date DATE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `)

    await connection.query(`
      CREATE TABLE IF NOT EXISTS site_settings (
        setting_key VARCHAR(64) PRIMARY KEY,
        setting_value MEDIUMTEXT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `)

    const defaultSettings = [
      ['phone', '+221 33 000 00 00'],
      ['email', 'service@kadora.com'],
      ['facebook_url', 'https://www.facebook.com/'],
      ['instagram_url', 'https://www.instagram.com/'],
      ['snapchat_url', 'https://www.snapchat.com/'],
      ['tiktok_url', 'https://www.tiktok.com/@maisonkadora1?lang=fr'],
      ['hero_desktop_image', '/images/hero-desktop.jpg'],
      ['hero_mobile_video', '/videos/hero.mp4'],
    ]
    for (const [k, v] of defaultSettings) {
      await connection.execute(
        `INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = IF(setting_key = 'tiktok_url' AND setting_value = 'https://www.tiktok.com/', VALUES(setting_value), setting_value)`,
        [k, v],
      )
    }

    console.log('Tables created successfully.')

    const universes = [
      [
        'bouquet',
        'Kadora Bouquet',
        'Compositions florales et bouquets d’exception pour toutes les occasions.',
        'Des fleurs fraîches assemblées à la main pour dire merci, féliciter ou déclarer votre affection avec élégance.',
        '/images/univers-bouquet.png',
        'Bouquet de roses burgundy et rosées noué d’un ruban doré',
        1,
      ],
      [
        'beaute',
        'Kadora Beauté',
        'Soins précieux, parfums et rituels de beauté sensuels.',
        'Des parfums envoûtants et soins sensoriels pensés pour offrir un vrai moment de bien-être et de douceur.',
        '/images/univers-beaute.png',
        'Soins de beauté ivoire, flacons de parfum dorés et pots de crème sur un marbre clair',
        2,
      ],
      [
        'box',
        'Kadora Box',
        'Coffrets cadeaux d’exception et compositions sur mesure.',
        'Des coffrets prêts à offrir qui réunissent nos plus belles attentions — parfaits quand vous voulez faire plaisir sans hésiter.',
        '/images/univers-box.png',
        'Coffret cadeau burgundy ouvert, doublé de satin crème et rempli de douceurs',
        3,
      ],
      [
        'sacs',
        'Kadora Sacs',
        'Sacs à main et pièces de maroquinerie élégantes pour sublimer chaque tenue.',
        'Des sacs raffinés pensés pour accompagner le quotidien comme les grandes occasions, à s’offrir ou à offrir.',
        '/images/univers-sacs.jpg',
        'Sac à main et porte-cartes en cuir burgundy posés sur une pierre travertin',
        4,
      ],
      [
        'bijoux',
        'Kadora Bijoux',
        'Bijoux délicats et éclatants pour illuminer vos plus beaux moments.',
        'Colliers, bracelets et boucles finement choisis pour marquer un moment précieux et laisser un souvenir durable.',
        '/images/univers-bijoux.jpg',
        'Collier doré, bague et créoles perlées présentés sur un plateau en velours burgundy',
        5,
      ],
      [
        'chaussures',
        'Kadora Chaussures',
        'Chaussures alliant confort, allure et finitions soignées.',
        'Des paires élégantes sélectionnées pour marcher avec assurance et compléter vos tenues avec style.',
        '/images/univers-chaussures.jpg',
        'Escarpins slingback burgundy et ivoire à boucles dorées',
        6,
      ],
      [
        'textile',
        'Kadora Textile',
        'Pièces textiles choisies avec soin : étoffes, tenues et accessoires.',
        'Des matières douces et des coupes soignées pour faire plaisir avec élégance en toute saison.',
        '/images/univers-textile.jpg',
        'Écharpe burgundy et étoffes brodées couleur ivoire',
        7,
      ],
    ]

    for (const u of universes) {
      await connection.execute(
        `INSERT INTO universes (id, name, description, approach_phrase, image, image_alt, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           name = VALUES(name),
           description = VALUES(description),
           approach_phrase = COALESCE(approach_phrase, VALUES(approach_phrase)),
           image = VALUES(image),
           image_alt = VALUES(image_alt),
           sort_order = VALUES(sort_order)`,
        u,
      )
    }

    const products = [
      [
        'bouquet-rose-eternelle',
        'bouquet',
        'Bouquet Rose Éternelle',
        'Bouquet rond composé de roses burgundy sélectionnées à la main, enveloppé dans un papier ivoire et noué d’un ruban satiné.',
        25000,
        '/images/product-bouquet.png',
        'Bouquet rond de roses burgundy dans un papier ivoire noué d’un ruban assorti',
        'bouquet fleurs roses composition floral',
        12,
        true,
        1,
      ],
      [
        'coffret-rituel-eclat',
        'beaute',
        'Coffret Rituel Éclat',
        'Ensemble de soins visage et corps aux actifs précieux pour illuminer et sublimer la peau au quotidien.',
        35000,
        '/images/product-rituel.png',
        'Coffret ivoire de soins visage et corps aux finitions dorées',
        'coffret rituel beauté soins éclat',
        10,
        true,
        2,
      ],
      [
        'box-prestige-kadora',
        'box',
        'Box Prestige Kadora',
        'Notre grand coffret signature garni de créations exclusives, douceurs artisanales et attentions délicates.',
        45000,
        '/images/product-prestige.png',
        'Grande box burgundy remplie de produits de luxe et de douceurs',
        'box prestige coffret cadeau gourmandise',
        8,
        true,
        3,
      ],
      [
        'coffret-parfum-douceur',
        'beaute',
        'Coffret Parfum & Douceur',
        'Un écrin burgundy réunissant une fragrance dorée envoûtante et deux soins veloutés coordonnés.',
        30000,
        '/images/product-parfum.png',
        'Coffret burgundy présentant un parfum doré et deux soins ivoire',
        'coffret parfum douceur beauté soins',
        14,
        true,
        4,
      ],
    ]

    for (const p of products) {
      await connection.execute(
        `INSERT INTO products (id, universe_id, name, description, price, image, image_alt, keywords, stock, is_featured, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           universe_id = VALUES(universe_id),
           name = VALUES(name),
           description = VALUES(description),
           price = VALUES(price),
           image = VALUES(image),
           image_alt = VALUES(image_alt),
           keywords = VALUES(keywords),
           is_featured = VALUES(is_featured),
           sort_order = VALUES(sort_order)`,
        p,
      )
    }

    console.log('Seed data inserted successfully (3 universes, 4 products).')
  } finally {
    await connection.end()
  }
}

main().catch((err) => {
  console.error('Database setup failed:', err)
  process.exit(1)
})
