# ABAP Cloud (S/4HANA Cloud Trial) — Company Code OData V4

## Goal

Expose **Company Code only** via **OData V4**, secured with:

- **CDS access control (DCL)**
- **OAuth2** (consumed by CPI using Client Credentials)

## Minimal approach (recommended)

1. Create a custom **CDS view entity** that projects from the released interface view `I_CompanyCode`
2. Add `@AccessControl.authorizationCheck: #CHECK`
3. Create a **DCL role** restricting read access
4. Create a **Service Definition** exposing the entity
5. Create an **OData V4 Service Binding** and publish it

## Artifacts in this folder

- `src/Z_I_CompanyCode_Disc.ddls.asddls` — projection CDS view entity
- `src/ZR_CompanyCode_Disc.dcl.asdcls` — DCL role for read authorization
- `src/ZUI_DISCOVERY_SRV.srvd.asrvd` — service definition

## Verification

- Call the service URL in a browser / Postman to confirm OData V4 JSON
- Ensure authorization is enforced (a user without role gets 403)

## Notes (trials)

- The sample DCL uses `pfcg_auth(...)` as a realistic pattern. If your trial user/technical user does not have the mapped authorization object/field values, reads may return **no rows** or **403** depending on setup — adjust the role condition to match your security concept while keeping **DCL enabled**.

