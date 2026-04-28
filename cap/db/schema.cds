namespace s4a.discovery;

using { managed } from '@sap/cds/common';

/**
 * Systems = minimal “discovery” rows derived from ABAP Company Codes.
 * We keep it tenant-scoped and idempotent on (tenant_id, company_code).
 */
entity Systems : managed {
  key ID            : UUID;

  tenant_id         : String(64);
  company_code      : String(4);
  company_name      : String(80);

  source            : String(32);     // e.g. "abap-odata"
  source_fetched_at : Timestamp;

  last_event_id     : String(128);    // for idempotency/debugging

  @assert.unique: [{ tenant_id: tenant_id, company_code: company_code }]
}

entity InboundEvents : managed {
  key ID        : UUID;
  tenant_id     : String(64);
  event_id      : String(128);
  event_type    : String(128);
  received_at   : Timestamp;
  payload       : LargeString;

  @assert.unique: [{ tenant_id: tenant_id, event_id: event_id }]
}

