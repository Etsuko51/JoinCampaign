# JoinCampaign AI Context

## Project overview

JoinCampaign is a full-stack campaign discovery application.

- Frontend: Angular 22, standalone components, TypeScript 6, RxJS, Angular Router, and component CSS in `frontend/`.
- Backend: ASP.NET Core 10 controller API in `backend/JoinCampaign.Api/`.
- Persistence: SQLite through Entity Framework Core.
- The frontend uses `/api` proxying for local backend calls.
- Authentication and authorization are not implemented.
- Campaign creation is public, with global/per-endpoint per-IP rate limits and a request-size limit; configure trusted proxy IPs explicitly when running behind a proxy.

## Repository layout

- `frontend/src/app/app.routes.ts`: application routes.
- `frontend/src/app/home/`: campaign discovery and filtering UI.
- `frontend/src/app/campaign-detail/`: campaign detail route and UI.
- `frontend/src/app/services/campaign.service.ts`: frontend API calls.
- `frontend/src/app/models/campaign.ts`: shared frontend campaign types.
- `backend/JoinCampaign.Api/Controllers/`: HTTP endpoints.
- `backend/JoinCampaign.Api/Services/`: application and EF query logic.
- `backend/JoinCampaign.Api/Data/`: DbContext and database initialization.
- `backend/JoinCampaign.Api/Models/`: EF entity types.
- `backend/JoinCampaign.Api/DTOs/`: API response types.
- `.github/workflows/deploy-api.yml`: API build and Azure App Service deployment.

## Development workflow

Run the frontend and backend as separate processes from the repository root:

```powershell
cd frontend
npm install
npm start
```

```powershell
dotnet run --project backend\JoinCampaign.Api
```

- Frontend URL: `http://localhost:4200`
- Backend URL: `http://localhost:5080`
- Frontend proxy configuration: `frontend/proxy.conf.json`
- The API creates and initializes `JoinCampaign.db` on first startup.
- CORS is configured through `Cors:AllowedOrigins` in app settings or environment variables.

## Validation

Before completing a change, run the smallest relevant tests and builds.

```powershell
cd frontend
npm test
npm run build
```

```powershell
dotnet build backend\JoinCampaign.Api
```

For final frontend and backend validation:

```powershell
cd frontend
npm test
npm run build
cd ..\
dotnet build backend\JoinCampaign.Api
```

## Conventions

- Never hardcode secrets, API keys, connection strings, or sensitive information. Use secure configuration and secret management.
- Avoid introducing unnecessary or unfamiliar third-party libraries or dependencies; prioritize existing project packages and built-in framework capabilities, and justify any new dependency before adoption.
- Reuse or extend existing methods and utilities instead of duplicating functionality. Make the smallest necessary changes, avoid refactoring unrelated code, and do not introduce breaking changes without explicit justification.
- Follow existing naming conventions, code structure, and formatting styles. 
- Optimize database operations by avoiding N+1 queries, unnecessary data retrieval, and redundant database calls; use asynchronous operations, pagination, projections, and AsNoTracking() for read-only queries where appropriate.