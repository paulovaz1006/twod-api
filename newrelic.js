// newrelic.js
'use strict'

exports.config = {
  app_name: ['twod-api'], 
  license_key: process.env.NEW_RELIC_LICENSE_KEY,
  logging: {
    level: 'debug' // Altere para 'debug' para mais detalhes
  },
  distributed_tracing: {
    enabled: true
  },
  allow_all_headers: true,
  attributes: {
    enabled: true
  }
}
