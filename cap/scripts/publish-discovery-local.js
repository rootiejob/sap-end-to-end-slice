/**
 * Local helper to exercise the discovery message handler without Event Mesh.
 *
 * Usage (after `npm run deploy:sqlite` and `npm run start:sqlite` in another terminal):
 *   node scripts/publish-discovery-local.js
 */

const cds = require('@sap/cds')

async function main() {
  await cds.connect.to('db')
  const messaging = await cds.connect.to('messaging')

  const payload = {
    tenant_id: 'demo-tenant',
    type: 's4a.discovery.completed',
    fetchedAt: new Date().toISOString(),
    systems: [{ company_code: '1710', company_name: 'SAP SE (local test)' }]
  }

  await messaging.emit('s4a/demo-tenant/discovery/completed', payload, {
    headers: {
      'ce-id': `local-${Date.now()}`,
      'ce-type': 's4a.discovery.completed'
    }
  })

  // eslint-disable-next-line no-console
  console.log('Published local discovery message.')
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e)
  process.exitCode = 1
})
