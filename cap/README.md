# CAP — Discovery subscriber

## What it does

- Subscribes to Event Mesh topic: `s4a/demo-tenant/discovery/completed`
- Persists into HANA entity `s4a.discovery.Systems` with `tenant_id = 'demo-tenant'`
- Exposes OData V4:
  - `GET /odata/v4/discovery/Systems`

## Local run (dev)

This will run OData + persistence locally using SQLite and an in-memory/local messaging stub (so startup does not require Event Mesh bindings).

```bash
cd cap
npm i
npm run deploy:sqlite
npm run start:sqlite
```

Then open:

- `http://localhost:4004/odata/v4/discovery/Systems`

Optional: publish a local test message (requires the server running):

```bash
node scripts/publish-discovery-local.js
```

## BTP deploy (Cloud Foundry)

You must bind:

- **HANA Cloud** service instance
- **SAP Event Mesh / Enterprise Messaging** instance

CAP will auto-wire messaging from `VCAP_SERVICES` when `cds.requires.messaging.kind` is `enterprise-messaging`.

## Message contract (from CPI)

Minimal payload:

```json
{
  "tenant_id": "demo-tenant",
  "type": "s4a.discovery.completed",
  "fetchedAt": "2026-04-28T00:00:00.000Z",
  "systems": [
    { "company_code": "1710", "company_name": "SAP SE" }
  ]
}
```

## Failure mode safety

- Bad/empty payloads are ignored (no inserts)
- Duplicate events are tolerated
- Systems are written idempotently by `(tenant_id, company_code)`

