# JoinCampaign

JoinCampaign is a full-stack campaign discovery experience built with Angular 22 and ASP.NET Core 10.

The frontend presents campaign categories, featured campaigns, search and date filters, and community-focused call-to-action sections. The backend provides an ASP.NET Core API foundation with CORS configuration and a health endpoint.

> **Current integration status:** The Angular application currently uses local TypeScript campaign data. Campaign form/detail components and backend campaign/event models are present, but they are not yet connected through HTTP API calls or a database.

## Features

- Responsive campaign discovery homepage
- Category filtering for:
  - Music & Culture
  - Community
  - Lifestyle
  - Rewards
- Search by campaign name or event type
- Filter campaigns by event date
- Featured campaign cards with campaign dates and event details
- Mobile navigation and expandable search controls
- ASP.NET Core health endpoint
- Configurable CORS allowed origins
- GitHub Actions deployment workflow for Azure App Service

## Technology stack

### Frontend

- Angular 22
- Angular Router
- RxJS
- TypeScript 6
- Vitest
- Component CSS

### Backend

- ASP.NET Core 10
- Controller-based Web API
- .NET configuration and CORS middleware

## Repository structure

```text
JoinCampaign/
├── frontend/
│   ├── public/                 # Static public assets
│   ├── src/
│   │   ├── app/
│   │   │   ├── models/campaign.ts
│   │   │   └── shared/
│   │   ├── index.html
│   │   └── main.ts
│   ├── angular.json
│   └── package.json
├── backend/
│   └── JoinCampaign.Api/
│       ├── Controllers/
│       ├── Models/
│       ├── Properties/
│       ├── appsettings.json
│       └── Program.cs
└── .github/workflows/
    └── deploy-api.yml
```

## Prerequisites

Install the following tools:

- Node.js with npm
- Angular CLI 22 or newer
- .NET SDK 10.0
- Git

## Local development

### 1. Start the frontend

From the repository root:

```powershell
cd frontend
npm install
npm start
```

The Angular development server is available at:

```text
http://localhost:4200
```

### 2. Start the backend

Open a second terminal at the repository root:

```powershell
dotnet run --project backend\JoinCampaign.Api
```

The API runs at:

```text
http://localhost:5080
```

## API

The backend currently exposes:

| Method | Route | Description | Response |
|---|---|---|---|
| `GET` | `/api/health` | Reports API availability | `{"status":"healthy"}` |

Example:

```powershell
Invoke-RestMethod http://localhost:5080/api/health
```

The backend also contains `Campaign` and `Event` model types, but no campaign CRUD endpoints are implemented yet.

## CORS configuration

The API allows the local Angular origin by default:

```json
"Cors": {
  "AllowedOrigins": [
    "http://localhost:4200"
  ]
}
```

To override it for another frontend origin, use environment-variable configuration in PowerShell:

```powershell
$env:Cors__AllowedOrigins__0="https://your-frontend.example"
dotnet run --project backend\JoinCampaign.Api
```

For Azure App Service, configure the application setting:

```text
Cors__AllowedOrigins__0=https://your-frontend.example
```

## Testing

Run the frontend unit tests:

```powershell
cd frontend
npm test
```

The test suite covers app rendering, local campaign model data, category filtering, search text, date filtering, and filter reset behavior.

Build both parts of the application:

```powershell
# Frontend
cd frontend
npm run build

# Backend
cd ..\
dotnet build backend\JoinCampaign.Api
```

## Production build

Create an optimized Angular build:

```powershell
cd frontend
npm run build
```

The frontend output is written to `frontend/dist/joincampaign/browser`.

Publish the backend:

```powershell
dotnet publish backend\JoinCampaign.Api --configuration Release --output backend\JoinCampaign.Api\publish
```

## Backend deployment

The workflow at `.github/workflows/deploy-api.yml` builds and deploys the ASP.NET Core API to Azure App Service.

Configure the repository as follows:

1. Create a .NET 10 Azure App Service.
2. Add repository variable `AZURE_WEBAPP_NAME` with the App Service name.
3. Add repository secret `AZURE_WEBAPP_PUBLISH_PROFILE` with the App Service publish profile XML.
4. Set `Cors__AllowedOrigins__0` in the App Service application settings to the exact deployed frontend origin.

The workflow runs automatically when files under `backend/` or the workflow itself are pushed to `main`. It can also be triggered manually from the GitHub Actions tab.

Frontend hosting is not included in the current deployment workflow and must be deployed separately.

## Development notes

- Frontend campaign records are defined in `frontend/src/app/app.ts`.
- Search and category filters run entirely in the browser.
- No authentication or authorization is currently implemented.
- No persistent backend database is currently configured.
- `campaign-form` and `campaign-detail` are component scaffolds awaiting their feature implementation.
