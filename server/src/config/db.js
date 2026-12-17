const mongoose = require('mongoose');
const dns = require('node:dns');

async function connectDatabase(mongoUri) {
  if (!mongoUri) {
    throw new Error('MONGO_URI is missing. Add it to server/.env');
  }

  if (process.env.DNS_SERVERS) {
    const dnsServers = process.env.DNS_SERVERS
      .split(',')
      .map((server) => server.trim())
      .filter(Boolean);

    if (dnsServers.length === 0) {
      throw new Error('DNS_SERVERS must contain at least one DNS server address');
    }

    dns.setServers(dnsServers);
  }

  await mongoose.connect(mongoUri);
  console.log('MongoDB connected successfully');
}

module.exports = connectDatabase;