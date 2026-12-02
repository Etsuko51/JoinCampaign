# JoinCampaign

JoinCampaign is a full-stack campaign discovery application built with Angular 22 and ASP.NET Core 10.

The frontend displays campaigns and their events, supports text and date filtering, and provides campaign detail pages. The backend provides an ASP.NET Core API with SQLite persistence.

Campaign detail pages load campaign data and related events from the API.

## Features

- Responsive campaign discovery homepage
- Featured campaign and event cards
- Filter events by selecting a campaign
- Search by campaign name or event type and filter by event date
- Routed campaign detail pages with related events
- Campaign creation form with name and date validation
- Campaign detail data loaded with Angular `HttpClient` and RxJS Observables
- ASP.NET Core health endpoint
- Campaign detail API with an eager-loaded event query
- Campaign creation API with UTC date storage and globally unique names
- SQLite database with sample campaigns initialized on first launch
- Configurable CORS allowed origins

## Technology stack

### Frontend

- Angular 22
- Angular Router
- Angular `HttpClient`
- RxJS
- TypeScript 6
- Vitest
- Component CSS

### Backend

- ASP.NET Core 10
- Controller-based Web API
- Entity Framework Core with SQLite
- .NET configuration and CORS middleware

## Repository structure

```text
JoinCampaign/
├── .github/
│   ├── copilot-instructions.md
│   └── workflows/
│       └── deploy-api.yml
├── .vscode/
│   ├── launch.json
│   └── tasks.json
├── backend/
│   └── JoinCampaign.Api/
│       ├── Controllers/
│       ├── Data/
│       │   └── Migrations/
│       ├── DTOs/
│       ├── Models/
│       ├── Properties/
│       ├── Services/
│       ├── Campaigns.http
│       ├── JoinCampaign.Api.csproj
│       ├── Program.cs
│       └── appsettings.json
├── frontend/
│   ├── public/                 # Static public assets
│   ├── src/
│   │   ├── app/
│   │   │   ├── campaign-detail/
│   │   │   ├── campaign-form/
│   │   │   ├── home/
│   │   │   ├── models/
│   │   │   ├── services/
│   │   │   ├── shared/
│   │   │   ├── app-root.ts
│   │   │   ├── app.config.ts
│   │   │   └── app.routes.ts
│   │   ├── index.html
│   │   ├── main.ts
│   │   └── styles.css
│   ├── angular.json
│   ├── package.json
│   └── proxy.conf.json
├── infra/
│   └── main.bicep
├── README.md
└── README_Program.md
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

The API creates `JoinCampaign.db` and initializes sample campaign data on its first start. The Angular development server proxies `/api` requests to this API.

## API

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/campaigns` | List campaigns and events |
| `GET` | `/api/campaigns/{id}` | Get campaign details |
| `POST` | `/api/campaigns` | Create a campaign |

Campaign creation is public and rate-limited. Authentication is not implemented.
Configure allowed CORS origins and trusted proxy IPs when deploying behind a proxy.

## Test and build

```powershell
cd frontend
npm test
npm run build
cd ..\
dotnet build backend\JoinCampaign.Api
```
