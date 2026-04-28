const cds = require('@sap/cds')

// Ensure messaging subscription is registered even without a matching service handler filename.
require('./srv/discovery-subscriber')

module.exports = cds.server

