@EndUserText.label: 'Discovery - Company Codes (minimal)'
@AccessControl.authorizationCheck: #CHECK
@Metadata.allowExtensions: true

define view entity Z_I_CompanyCode_Disc
  as select from I_CompanyCode
{
  key CompanyCode          as CompanyCode,
      CompanyCodeName      as CompanyCodeName,
      Country              as Country,
      Currency             as Currency
}

