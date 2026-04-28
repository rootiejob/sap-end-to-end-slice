import com.sap.gateway.ip.core.customdev.util.Message
import groovy.json.JsonOutput
import groovy.json.JsonSlurper

Message processData(Message message) {
  def body = message.getBody(String) ?: '{}'
  def parsed = new JsonSlurper().parseText(body)

  // OData V4 payload typically looks like: { "@odata.context": "...", "value": [ ... ] }
  def rows = (parsed?.value instanceof List) ? parsed.value : []

  def systems = rows.collect { r ->
    [
      company_code: (r?.CompanyCode ?: '').toString(),
      company_name: (r?.CompanyCodeName ?: r?.CompanyCodeText ?: '').toString()
    ]
  }.findAll { it.company_code }

  def out = [
    tenant_id: 'demo-tenant',
    type     : 's4a.discovery.completed',
    fetchedAt: new Date().format("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", TimeZone.getTimeZone('UTC')),
    systems  : systems
  ]

  message.setBody(JsonOutput.toJson(out))
  message.setHeader('Content-Type', 'application/json')
  return message
}

