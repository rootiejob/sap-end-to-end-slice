const cds = require('@sap/cds')
const { INSERT, UPDATE } = cds.ql

function _toIsoTimestamp(v) {
  if (!v) return null
  const d = new Date(v)
  return Number.isNaN(d.getTime()) ? null : d.toISOString()
}

/**
 * Expected event payload (published by CPI):
 * {
 *   "tenant_id": "demo-tenant",
 *   "type": "s4a.discovery.completed",
 *   "fetchedAt": "2026-04-28T00:00:00.000Z",
 *   "systems": [
 *     { "company_code": "1710", "company_name": "SAP SE" }
 *   ]
 * }
 */
async function registerDiscoverySubscription() {
  const db = await cds.connect.to('db')
  const messaging = await cds.connect.to('messaging')

  const { Systems, InboundEvents } = db.entities('s4a.discovery')

  messaging.on('s4a/demo-tenant/discovery/completed', async (msg) => {
    const payload = msg.data ?? msg
    const tenant_id = payload.tenant_id || 'demo-tenant'
    const event_id =
      msg.headers?.['x-event-id'] ||
      msg.headers?.['ce-id'] ||
      payload.event_id ||
      null

    const event_type =
      msg.headers?.['ce-type'] ||
      payload.type ||
      's4a.discovery.completed'

    const fetchedAt = _toIsoTimestamp(payload.fetchedAt) || new Date().toISOString()
    const systems = Array.isArray(payload.systems) ? payload.systems : []

    if (!tenant_id || systems.length === 0) {
      cds.log('discovery').warn('Ignored message: missing tenant_id or systems[]')
      return
    }

    await db.tx(async (tx) => {
      if (event_id) {
        try {
          await tx.run(
            INSERT.into(InboundEvents).entries({
              tenant_id,
              event_id,
              event_type,
              received_at: new Date().toISOString(),
              payload: JSON.stringify(payload)
            })
          )
        } catch (e) {
          cds.log('discovery').info(`Duplicate inbound event ignored (tenant=${tenant_id}, event_id=${event_id})`)
        }
      }

      for (const s of systems) {
        const company_code = String(s.company_code ?? '').trim()
        if (!company_code) continue

        const company_name = s.company_name ? String(s.company_name).trim() : null

        const updated = await tx.run(
          UPDATE(Systems)
            .set({
              company_name,
              source: 'abap-odata',
              source_fetched_at: fetchedAt,
              last_event_id: event_id
            })
            .where({ tenant_id, company_code })
        )

        if (updated === 0) {
          try {
            await tx.run(
              INSERT.into(Systems).entries({
                tenant_id,
                company_code,
                company_name,
                source: 'abap-odata',
                source_fetched_at: fetchedAt,
                last_event_id: event_id
              })
            )
          } catch (e) {
            cds.log('discovery').info(`Insert raced/duplicated for ${tenant_id}/${company_code}, ignored`)
          }
        }
      }
    })
  })
}

let _registered = false
cds.on('served', async () => {
  if (_registered) return
  _registered = true
  await registerDiscoverySubscription()
  cds.log('discovery').info('Subscribed to Event Mesh topic s4a/demo-tenant/discovery/completed')
})

module.exports = { registerDiscoverySubscription }

