# End-to-end slice — ABAP Cloud + CPI + CAP (Event Mesh + HANA)

This repo is a minimal end-to-end “slice” that proves:

- **ABAP Cloud** exposes **Company Code** via **released CDS** as **OData V4**, protected by **DCL authorization**
- **CPI** polls the ABAP OData **every 5 minutes**, transforms to **discovery JSON**, publishes to **Event Mesh** topic:  
  `s4a/demo-tenant/discovery/completed`
- **CAP (Node.js)** subscribes via an **Event Mesh messaging binding**, persists to **HANA Cloud** with `tenant_id = 'demo-tenant'`, and exposes  
  `GET /odata/v4/discovery/Systems`

## Repo layout

- `abap/` — ABAP Cloud artifacts (CDS, service definition/binding, DCL, setup notes)
- `cpi/` — CPI iFlow export + config notes (OAuth2 to ABAP, retry handling)
- `cap/` — CAP service (Event Mesh subscription → HANA persistence → OData)

## Deploy / run order (trials)

1. **ABAP first**
   - Import / create artifacts under `abap/`
   - Publish OData V4 service and verify it returns Company Codes
2. **CPI second**
   - Deploy iFlow under `cpi/`
   - Confirm it can obtain OAuth2 token and poll ABAP OData
   - Confirm it publishes messages to the Event Mesh topic
3. **CAP third**
   - Deploy CAP under `cap/` with:
     - HANA Cloud binding
     - Event Mesh (Enterprise Messaging) binding
   - Confirm it receives messages, persists rows, and serves `GET /Systems`

## Proof bundle (screenshots)

Create `proof/` with numbered screenshots `01`..`10` (timestamp visible) and captions:

1. Data in S/4 (Company Codes)
2. ABAP OData response (CompanyCode set)
3. CPI iFlow successful poll (monitoring log)
4. CPI publish step success + payload excerpt
5. Event Mesh queue/topic monitor showing message
6. CAP app log showing message received
7. HANA table row inserted (tenant_id = demo-tenant)
8. CAP `GET /odata/v4/discovery/Systems` response
9. Failure mode: ABAP unreachable → CPI retry/log
10. CAP remains consistent (no corrupted rows)

## Next files to read

- `DECISIONS.md`
- `cap/README.md`

