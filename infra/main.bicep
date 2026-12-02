@description('Base name used for the plan and web app. The web app name must be globally unique.')
param appName string

@description('Azure region for all resources.')
param location string = resourceGroup().location

@description('App Service Plan SKU.')
@allowed([
  'B1'
  'B2'
  'S1'
  'P1v3'
])
param skuName string = 'B1'

@description('Runtime stack for the Linux web app.')
param linuxFxVersion string = 'DOTNETCORE|8.0'

@description('Database or service connection string. Supply at deploy time or from Key Vault; never hard-code it.')
@secure()
param connectionString string

resource appServicePlan 'Microsoft.Web/serverfarms@2023-12-01' = {
  name: '${appName}-plan'
  location: location
  kind: 'linux'
  sku: {
    name: skuName
  }
  properties: {
    reserved: true // required for Linux plans
  }
}

resource webApp 'Microsoft.Web/sites@2023-12-01' = {
  name: appName
  location: location
  kind: 'app,linux'
  identity: {
    type: 'SystemAssigned'
  }
  properties: {
    serverFarmId: appServicePlan.id
    httpsOnly: true
    siteConfig: {
      linuxFxVersion: linuxFxVersion
      minTlsVersion: '1.2'
      ftpsState: 'Disabled'
      appSettings: [
        {
          name: 'ConnectionStrings__DefaultConnection'
          value: connectionString
        }
      ]
    }
  }
}

output webAppHostName string = webApp.properties.defaultHostName
output webAppPrincipalId string = webApp.identity.principalId
