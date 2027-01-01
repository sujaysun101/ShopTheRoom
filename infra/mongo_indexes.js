// MongoDB 7 index bootstrap for ShopTheRoom (standalone DB, no Supabase).
db.users.createIndex({ email: 1 }, { unique: true });
db.sessions.createIndex({ token_hash: 1 }, { unique: true });
db.sessions.createIndex({ expires_at: 1 }, { expireAfterSeconds: 0 });
db.rooms.createIndex({ owner_id: 1, updated_at: -1 });
db.catalog_items.createIndex({ sku: 1 }, { unique: true });
db.catalog_items.createIndex({ category: 1, price_usd: 1 });
db.audit_logs.createIndex({ actor_id: 1, created_at: -1 });
