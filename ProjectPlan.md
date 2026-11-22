2. API Base URL Strategy
Environment	Web (React)	Mobile (Expo)	Notes
Local Dev	http://localhost:5000/api	http://<your-machine-ip>:5000/api	Mobile emulator/simulator can't reach localhost — that resolves to the device itself. Use your machine's LAN IP (e.g., http://192.168.1.42:5000/api).
MonsterASP.Net Prod	https://gg-accommodation-api.azurewebsites.net/api	https://gg-accommodation-api.azurewebsites.net/api	Same URL for both web and mobile in production.


## Tech Stack Details
- **Backend:** .NET 10, ASP.NET Core Web API, Clean Architecture pattern
- **Frontend Web:** React 19, Vite, pnpm
- **API Testing:** Bruno 4.3.0

## Getting Started

### Backend (ASP.NET Core 10 API)
```powershell
dotnet restore GG.Accommodation.slnx
dotnet build GG.Accommodation.slnx
dotnet run --project GG.Accommodation.API
