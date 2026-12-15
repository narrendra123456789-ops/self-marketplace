module.exports = {
  apps: [
    {
      name: 'self-marketplace-core',
      script: './server.js',
      instances: 'max',
      exec_mode: 'cluster',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
        SERVER_REGION: 'IN-MUMBAI'
      }
    }
  ]
};