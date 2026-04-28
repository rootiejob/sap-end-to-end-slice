# DECISIONS

## 0) Why I couldn’t complete this with a “free SAP account”

This slice requires **three different runtimes/services actually running end-to-end** (S/4 ABAP OData + CPI + CAP with Event Mesh + HANA). A basic “free SAP account” (just an SAP ID) typically **does not include** the required **trial entitlements** and service provisioning rights, for example:

- **S/4HANA Cloud trial (ABAP Cloud / embedded Steampunk)**: separate onboarding/tenant; not included with just a generic SAP ID.
- **Integration Suite (CPI)**: not always available in BTP trial for every region/account, and may require separate activation/entitlement.
- **Event Mesh / Enterprise Messaging**: may be missing from the trial service catalog, or blocked by quota/region.
- **HANA Cloud + a deployable CAP runtime (Cloud Foundry/Kyma)**: may not be available or may exceed trial quotas.

Because of these entitlement/availability gaps, you can sometimes **design** the integration but cannot **prove it running end-to-end** in a plain free account.

## 1) What broke first when connecting all three layers?

**Error**: _TBD after live wiring_  
**Where**: _ABAP / CPI / Event Mesh / CAP_  
**Exact message**: _paste full error text here_  
**Fix**: _what changed_

## 2) OAuth2 from CPI to ABAP — which grant type, and why?

**Grant type**: **Client Credentials**  
**Why**: CPI polling ABAP is a **system-to-system** call (no user interaction). Client Credentials is the simplest/standard approach for scheduled technical integration users, supports token rotation, and avoids embedding end-user identity.

## 3) Exact code/config that subscribes CAP to Event Mesh. On restart, does it miss messages?

**Where**:

- `cap/package.json` → `cds.requires.messaging` uses `kind: "enterprise-messaging"` (wired from the **Event Mesh / Enterprise Messaging** service binding on BTP)
- `cap/srv/discovery-subscriber.js` registers the subscription on server startup

**Exact subscription hook**:

```21:110:cap/srv/discovery-subscriber.js
async function registerDiscoverySubscription() {
  const db = await cds.connect.to('db')
  const messaging = await cds.connect.to('messaging')

  const { Systems, InboundEvents } = db.entities('s4a.discovery')

  messaging.on('s4a/demo-tenant/discovery/completed', async (msg) => {
    // ... persist idempotently ...
  })
}

let _registered = false
cds.on('served', async () => {
  if (_registered) return
  _registered = true
  await registerDiscoverySubscription()
  cds.log('discovery').info('Subscribed to Event Mesh topic s4a/demo-tenant/discovery/completed')
})
```

**Exact CAP → messaging binding config (BTP)**:

```21:29:cap/package.json
  "cds": {
    "requires": {
      "db": {
        "kind": "hana"
      },
      "messaging": {
        "kind": "enterprise-messaging"
      }
    }
  }
```

**Restart behavior**:

- With Event Mesh queues/subscriptions (AMQP), messages are **durable** if routed to a queue and acknowledged by the consumer.
- CAP will **not miss messages** as long as the Event Mesh entity is configured to buffer messages while the app is down (queue retains until consumed / TTL not exceeded).

## 4) If you had 2 more days, what’s first for production-readiness?

**Add end-to-end idempotency + replay control**:

- Persist `eventId` / `sourceTimestamp`
- Reject duplicates at DB level (unique constraint) and in handler
- Add dead-letter handling (separate DLQ) with alerting

