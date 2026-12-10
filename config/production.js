module.exports = { env: 'production', port: Number(process.env.PORT) || 8080,
  dbFile: process.env.DB_FILE || 'data/prod.json', logLevel: 'error', seedDemo: false,
  adminToken: process.env.ADMIN_TOKEN };
