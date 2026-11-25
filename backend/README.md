# JoinCampaign

## Backend API

The ASP.NET Core controller-based API is in `backend/JoinCampaign.Api` and targets .NET 10. Controllers are in `backend/JoinCampaign.Api/Controllers`.

Run it locally:

```powershell
dotnet run --project backend\JoinCampaign.Api
```

The API health endpoint is `GET http://localhost:5080/api/health` and returns
`{"status":"healthy"}`. The local Angular origin (`http://localhost:4200`) is
allowed by default. To allow a different frontend origin, set
`Cors__AllowedOrigins__0` in the API environment.

## Deploy to Azure App Service

Create an Azure App Service using the .NET 10 runtime stack, then configure the
GitHub repository with:

- Repository variable `AZURE_WEBAPP_NAME`: the App Service name.
- Repository secret `AZURE_WEBAPP_PUBLISH_PROFILE`: the App Service publish
  profile XML.

Set the App Service application setting `Cors__AllowedOrigins__0` to the
deployed frontend's exact origin (for example, `https://your-frontend.example`).
The workflow in `.github/workflows/deploy-api.yml` publishes and deploys the API
when backend files are pushed to `main`, or when manually triggered.