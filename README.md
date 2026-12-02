## Repository structure
The repository follows a **top-down architectural approach**. At the root level, the project is separated by system responsibility into four core domains:

- **Frontend (`frontend/`)**: An Angular application organized by feature and shared utilities:
  - Feature folders (e.g., `home/`, `campaign-detail/`, `campaign-form/`) contains each page's components, templates, and styles in one folder.
  - `models/` defines data structures matching API payload
  - `services/` handles API calling to connect backend
  - `shared/` holds reusable UI components can be used across multiple pages.
- **Backend (`backend/JoinCampaign.Api/`)**: An ASP.NET Core Web API structured by technical layer to separate concerns:
  - `Controllers/` handles incoming incoming HTTP requests and responses.
  - `Services/` holds core business logic and validation rules.
  - `DTOs/` defines data structure used in API calls
  - `Models/` defines entities matches with database
  - `Data/` manages EF Core `DbContext` configurations
  - `Program.cs` & `appsettings.json` configure app settings, security and middleware.
- **CI/CD Pipelines (`.github/workflows/`)**: Automated build and deployment workflows.
- **Infrastructure (`infra/`)**: defines cloud structure for deployment

```text
JoinCampaign/
├── .github/
│   └── copilot-instructions.md  # Repository AI context
├── .vscode/
│   ├── launch.json
│   └── tasks.json
├── backend/
│   └── JoinCampaign.Api/
│       ├── Controllers/         # Campaign and health HTTP endpoints
│       ├── Data/
│       │   └── Migrations/      # EF Core database migrations
│       ├── DTOs/                # API request and response types
│       ├── Models/              # EF Core entities
│       ├── Services/            # Campaign application logic
│       ├── Properties/
│       │   └── launchSettings.json
│       ├── appsettings.json
│       ├── Campaigns.http
│       ├── JoinCampaign.Api.csproj
│       └── Program.cs
├── frontend/
│   ├── public/                 # Static public assets
│   ├── src/
│   │   ├── app/
│   │   │   ├── campaign-detail/ # Campaign detail route
│   │   │   ├── campaign-form/   # Campaign creation form
│   │   │   ├── home/            # Campaign discovery and filtering
│   │   │   ├── models/          # Frontend campaign types
│   │   │   ├── services/        # Frontend API client
│   │   │   ├── shared/          # Reusable banners and footer
│   │   │   ├── app.config.ts
│   │   │   ├── app.routes.ts
│   │   │   └── app-root.ts
│   │   ├── index.html
│   │   └── main.ts
│   ├── angular.json
│   ├── package.json
│   ├── package-lock.json
│   └── proxy.conf.json
├── infra/
│   └── main.bicep              # Azure infrastructure
└── README.md
```

## 1.3 Part One: Mini Practical

- Backend (ASP.NET Core Controllers)
  - [Campaign Service](backend/JoinCampaign.Api/Controllers/CampaignsController.cs)
- Database & EF Core
  - [Campaign DbContext](backend/JoinCampaign.Api/Data/CampaignDbContext.cs)
- Frontend
  - [Campaign Form](frontend/src/app/campaign-form/campaign-form.ts)
  - [Campaign Detail](frontend/src/app/campaign-detail/campaign-detail.ts)
- Infrastructure
  - [Bicep](infra/main.bicep)
- Security

| Protection | What it does | Why it matters | Link |
| :--- | :--- | :--- | :--- |
| SQL injection protection | Uses LINQ and EF Core parameterized queries instead of raw SQL strings. | Treats user input as plain text so it is never executed as SQL commands. | [CampaignService](backend/JoinCampaign.Api/Services/CampaignService.cs) |
| XSS prevention | Angular escapes text by default, and the API rejects `<`, `>`, and control characters. | Prevents malicious scripts or HTML in user input from running in users' browsers. | [Campaign Form](frontend/src/app/campaign-form/campaign-form.ts), [Request Validation](backend/JoinCampaign.Api/DTOs/CreateCampaignRequest.cs) |
| Rate limiting per IP | Caps requests per IP (120/min overall, 60/min reads, 5/15 min creations). | Blocks bots, spam, and request floods that could crash the backend. | [API Configuration](backend/JoinCampaign.Api/Program.cs) |
| HTTPS and HSTS | Redirects HTTP to HTTPS in production and enforces HTTPS for 365 days. | Encrypts data in transit between the browser and the API. | [HTTPS Configuration](backend/JoinCampaign.Api/Program.cs) |
| CORS restrictions | Allows only configured origins using `GET`, `POST`, and `Content-Type`. | Prevents unauthorized websites from calling the API via a user's browser. | [CORS Configuration](backend/JoinCampaign.Api/Program.cs) |
| Trusted proxy validation | Accepts forwarded IP and protocol headers only from listed proxies. | Stops clients from spoofing their IP address to bypass rate limits. | [Forwarded Headers Configuration](backend/JoinCampaign.Api/Program.cs) |
| Request size limit | Rejects campaign creation payloads larger than 16 KiB. | Prevents oversized payloads from exhausting server memory. | [Campaign Creation Endpoint](backend/JoinCampaign.Api/Controllers/CampaignsController.cs) |
| Server-side validation | Validates required fields, max length (120 chars), valid characters, and date rules. | Rejects invalid data even if someone bypasses the UI and calls the API directly. | [Create Campaign Request](backend/JoinCampaign.Api/DTOs/CreateCampaignRequest.cs) |
| Database constraints | Enforces unique campaign names and cascade-deletes related events. | Prevents duplicate names and orphaned event records. | [Campaign DbContext](backend/JoinCampaign.Api/Data/CampaignDbContext.cs) |
| Central error handling | Catches unhandled errors globally and returns standard `ProblemDetails`. | Hides internal stack traces and sensitive server details from users. | [Middleware Configuration](backend/JoinCampaign.Api/Program.cs) |
| Client IP check | Rejects requests without a detectable IP using `503 Service Unavailable`. | Ensures every request has a valid IP for per-IP rate limiting. | [Client Address Middleware](backend/JoinCampaign.Api/Program.cs) |
## 1.4 Part 2 AI Code Review & Workflow

[AI Prompt](https://claude.ai/share/1d93a038-72ce-4041-a8ef-a8f93023aca9)

### Final Code
```text
public sealed record OrderSummaryDto(
    int Id,
    int CustomerId,
    DateTime CreatedAt,
    decimal Total);

public sealed record PagedResult<T>(
    IReadOnlyList<T> Items,
    int Page,
    int PageSize,
    bool HasNextPage);

private const int MaxPage = 10_000;
private const int MaxPageSize = 200;

public async Task<PagedResult<OrderSummaryDto>> GetOrdersWithTotalAsync(
    int page = 1,
    int pageSize = 50,
    CancellationToken cancellationToken = default)
{
    // 10,000 * 200 = 2M max offset, well within int range
    page = Math.Clamp(page, 1, MaxPage);
    pageSize = Math.Clamp(pageSize, 1, MaxPageSize);

    // Fetch one extra row to learn whether a next page exists
    var rows = await _context.Orders
        .OrderByDescending(o => o.CreatedAt)
        .ThenBy(o => o.Id)
        .Skip((page - 1) * pageSize)
        .Take(pageSize + 1)
        .Select(o => new OrderSummaryDto(
            o.Id,
            o.CustomerId,
            o.CreatedAt,
            o.Items.Sum(i => i.Price * i.Quantity)))
        .ToListAsync(cancellationToken);

    var hasNextPage = rows.Count > pageSize;
    if (hasNextPage)
        rows.RemoveAt(rows.Count - 1);

    return new PagedResult<OrderSummaryDto>(rows, page, pageSize, hasNextPage);
}
```
### Changes
1. DTO projection
   - By applying DTO projection, it not only returns a structured object, but also solves N+1 query risks, unnecessary data retrieval, and computes sum values in SQL instead of memory via LINQ projection.
2. Pagination
   - Avoids large memory allocation from retrieving every record, which can cause out-of-memory errors when the dataset is large.
3. Cancellation Token
   - Stops queries when an operation is cancelled due to disconnect or other issues, avoiding wasted effort processing queries for disconnected clients.

## 1.5 Part 3 AI Context Configuration

- [AI Context File](.github/copilot-instructions.md)
