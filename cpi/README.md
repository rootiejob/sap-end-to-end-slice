# CPI — Poll ABAP OData → publish to Event Mesh

## iFlow behavior

- **Timer start**: every **5 minutes**
- **Request**: ABAP OData V4 `CompanyCodes` entity set
- **Auth**: **OAuth2 Client Credentials** (no Basic Auth)
- **Transform**: map OData JSON → discovery JSON contract
- **Publish**: send message to Event Mesh topic  
  `s4a/demo-tenant/discovery/completed`

## Failure mode (required)

If ABAP OData is unreachable:

- CPI retries (configured via adapter retry + exception subprocess)
- CPI logs the failure (message processing log)
- No publish happens → CAP never sees a bad/partial event

## Files in this folder

- `payload/discovery-event.example.json` — expected outbound message
- `scripts/transform-odata-to-discovery.groovy` — example mapping logic
- `iflow/` — placeholder for exported iFlow ZIP (drop in after export)

## CPI configuration checklist

- **Receiver**: OData V2/V4 adapter or HTTP adapter to ABAP endpoint
- **OAuth2**:
  - Token URL from ABAP communication arrangement / OAuth client
  - Client ID/secret stored in CPI security material
  - Grant type: Client Credentials
- **Publish to Event Mesh**:
  - Use the Enterprise Messaging / AMQP adapter supported by your CPI tenant
  - Target topic: `s4a/demo-tenant/discovery/completed`

