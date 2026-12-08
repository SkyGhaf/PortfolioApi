# PortfolioApi

Dit is mijn portfoliosite. De repository bevat een ASP.NET Core Web API (backend) en een React-app (frontend). Iedereen kan projecten en blogposts bekijken. Een ingelogde Editor of Admin kan ze toevoegen en wijzigen. Verwijderen mag alleen een Editor of Admin die ook de claim MagVerwijderen heeft.

## Wat staat waar

- PortfolioApi - de API, gemaakt met .NET 10, controllers en ASP.NET Core Identity.
  - Controllers - hier komen de HTTP-requests binnen (ook registreren, inloggen, /me en uitloggen).
  - Services - hier zit de logica en hier worden entiteiten omgezet naar DTO's.
  - Data - hier staat de DbContext die met de database praat.
  - Models - hier staan de entiteiten en de DTO's.
- PortfolioApi.Tests - de xUnit-tests.
- frontend - de React-app, gemaakt met Vite.
  - src/api - de fetch-aanroepen naar de API, per onderwerp een bestand (projects.js, blogposts.js, auth.js).
  - src/auth - AuthContext, die bijhoudt wie er ingelogd is.
  - src/components - kaarten en formulieren.
  - src/pages - de pagina's die bij een route horen.
- compose.yaml - start de PostgreSQL-database in Docker.

## Waarom PostgreSQL en niet SQL Server

De opdracht noemt SQL Server, maar ik gebruik PostgreSQL. In opdracht 6 moet de site in Docker en in Azure draaien, en de lessen (MovieLab les 11/12) gebruiken daar PostgreSQL voor. Door nu al over te stappen draait de database lokaal in Docker op dezelfde manier als straks online. Voor de code maakt het weinig uit: alleen de provider in Program.cs is anders (UseNpgsql in plaats van UseSqlServer) en de migraties zijn opnieuw gemaakt.

## Wat je nodig hebt

- .NET 10 SDK
- Node.js (met npm)
- Docker Desktop
- dotnet-ef, eenmalig te installeren met:

```
dotnet tool install --global dotnet-ef
```

## 1. Database starten

Maak in de hoofdmap een bestand .env door .env.example te kopiëren en vul daar zelf een wachtwoord in. Het bestand .env staat in .gitignore en komt dus niet op GitHub.

```
copy .env.example .env
```

Start daarna de database:

```
docker compose up -d
```

PostgreSQL draait nu op localhost:5433. De gegevens staan in het Docker-volume portfolio-data, dus ze blijven bewaard als de container stopt.

## 2. Connectionstring instellen

De connectionstring staat niet in appsettings.json maar in user-secrets, zodat het wachtwoord niet in de repository komt. Gebruik hetzelfde wachtwoord als in .env:

```
cd PortfolioApi
dotnet user-secrets set "ConnectionStrings:Portfolio" "Host=localhost;Port=5433;Database=portfolio;Username=portfolio;Password=JOUW_WACHTWOORD"
```

## 3. Tabellen aanmaken

Voer in de map PortfolioApi uit:

```
dotnet ef database update
```

Hiermee worden alle tabellen aangemaakt, ook die van Identity en de rollen Gast, Editor en Admin.

## 4. API starten

Voer in de hoofdmap uit:

```
dotnet run --project PortfolioApi
```

De API draait op http://localhost:5201. Swagger staat op http://localhost:5201/swagger.

## 5. React starten

Open een tweede terminal:

```
cd frontend
npm install
npm run dev
```

De website staat op http://localhost:5173.

## Hoe frontend, API en database samenwerken

```
Browser (localhost:5173)
   |  fetch("/api/projects")
   v
Vite dev-server  --proxy /api-->  ASP.NET Core API (localhost:5201)
                                     |  Identity leest de cookie
                                     |  [Authorize] controleert de rol
                                     v
                                  EF Core  -->  PostgreSQL in Docker (localhost:5433)
```

React roept nooit direct localhost:5201 aan, maar altijd /api/.... De Vite-proxy (frontend/vite.config.js) stuurt alles wat met /api begint door naar de API. Voor de browser lijkt het daardoor alsof de website en de API op hetzelfde adres staan. Daardoor is er geen CORS nodig en stuurt de browser de inlogcookie vanzelf mee. In de fetch-aanroepen staat ook credentials: "include", zoals in de lessen.

Na het inloggen zet de API een Identity-cookie. React bewaart zelf geen wachtwoord of token, en niets in localStorage. Bij het starten (ook na verversen) vraagt AuthContext met GET /api/auth/me wie er ingelogd is en welke rollen die heeft. Alleen Editor en Admin zien de beheerknoppen, maar de API controleert zelf bij elke schrijfactie de rol met [Authorize]. Zonder login geeft de API 401, met een verkeerde rol 403. React toont dan "Je bent niet ingelogd." of "Je hebt hier geen rechten voor."

## Gebruikers, rollen en claims

1. Registreer een gebruiker via de website (Registreren) of in Swagger met POST /api/auth/register. Elke nieuwe gebruiker krijgt de rol Gast.
2. Om een gebruiker Editor of Admin te maken, open je rol-toekennen.sql en vul je het e-mailadres en de rol in. Voer het script uit vanuit de hoofdmap:

```
docker compose exec -T db psql -U portfolio -d portfolio < rol-toekennen.sql
```

3. Om een Editor of Admin ook te laten verwijderen, vul je het e-mailadres in claim-toekennen.sql in en voer je dat script op dezelfde manier uit. De gebruiker krijgt dan de claim MagVerwijderen.
4. Log daarna opnieuw in, zodat de nieuwe rol of claim in de cookie staat.

Er staan geen wachtwoorden in de repository. Gebruikers kiezen zelf hun wachtwoord bij het registreren.

## Wachtwoordregels

De regels staan in PortfolioApi/Program.cs bij AddIdentity: minimaal 8 tekens, met een hoofdletter, een kleine letter, een cijfer en een speciaal teken. Elk e-mailadres mag maar één keer gebruikt worden.

## Cookie- en CSRF-instellingen die aandacht vragen bij deployment

Lokaal werkt alles met de standaardinstellingen van Identity. Voor een online versie moet ik hierop letten:

- Secure: de cookie moet alleen over HTTPS verstuurd worden. Lokaal draait de API op http, online moet de cookie op SecurePolicy Always.
- HttpOnly: JavaScript mag de cookie niet kunnen lezen. Identity doet dit standaard al, en zo moet het blijven.
- SameSite: lokaal staan React en de API via de proxy op hetzelfde adres. Online wil ik dat zo houden (de webserver stuurt /api door naar de API). Als ze op verschillende domeinen komen, stuurt de browser de cookie niet meer mee zonder extra instellingen (SameSite=None en CORS).
- CSRF: omdat de browser de cookie automatisch meestuurt, kan een andere website een POST naar mijn API laten doen namens een ingelogde gebruiker. Daarom moet er bij een online versie een antiforgery-token bij elke POST, PUT en DELETE (bijvoorbeeld in een X-CSRF-TOKEN-header). Dit voeg ik toe in opdracht 6.
- Sleutels: de cookie wordt versleuteld met Data Protection-sleutels. Online moeten die bewaard blijven, anders is iedereen na een herstart van de API uitgelogd.

## Tests uitvoeren

Voer in de hoofdmap uit (stop eerst de API als die draait):

```
dotnet test
```

De tests gebruiken WebApplicationFactory met een tijdelijk SQLite-bestand, net als de MovieLabFactory uit de lessen. Elke testrun krijgt een nieuwe lege database, dus de echte database wordt niet aangeraakt en Docker hoeft niet te draaien.

Uitvoer:

```
Test summary: total: 45, failed: 0, succeeded: 45, skipped: 0, duration: 34.3s
Build succeeded in 54.8s
```

## Frontend bouwen

```
cd frontend
npm run build
```

Uitvoer:

```
✓ 36 modules transformed.
computing gzip size...
dist/index.html                   0.47 kB │ gzip:  0.31 kB
dist/assets/index-CbHCNORl.css    1.84 kB │ gzip:  0.71 kB
dist/assets/index-CTJM6MWY.js   275.68 kB │ gzip: 85.64 kB

✓ built in 1.05s
```