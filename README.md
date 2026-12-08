# PortfolioApi

Dit is mijn portfoliosite. De repository bevat een ASP.NET Core Web API (backend) en een React-app (frontend). Iedereen kan projecten en blogposts bekijken. Een ingelogde Editor of Admin kan ze toevoegen en wijzigen. Verwijderen mag alleen een Editor of Admin die ook de claim MagVerwijderen heeft.

De site staat online op Azure: https://portfolio-web.happymushroom-8709fa1b.polandcentral.azurecontainerapps.io

## Wat staat waar

- PortfolioApi - de API, gemaakt met .NET 10, controllers en ASP.NET Core Identity.
  - Controllers - hier komen de HTTP-requests binnen (ook registreren, inloggen, /me, uitloggen en het CSRF-token).
  - Services - hier zit de logica en hier worden entiteiten omgezet naar DTO's.
  - Data - hier staat de DbContext die met de database praat.
  - Models - hier staan de entiteiten en de DTO's.
  - Migrations - de EF Core-migraties.
  - Dockerfile - bouwt de image van de API.
- PortfolioApi.Tests - de xUnit-tests.
- frontend - de React-app, gemaakt met Vite.
  - src/api - de fetch-aanroepen naar de API, per onderwerp een bestand (projects.js, blogposts.js, auth.js, security.js).
  - src/auth - AuthContext, die bijhoudt wie er ingelogd is.
  - src/components - kaarten en formulieren.
  - src/pages - de pagina's die bij een route horen.
  - Dockerfile en nginx/default.conf.template - bouwen de React-app en serveren die met nginx.
- compose.yaml - start de database, de API en de website in Docker.
- .github/workflows/ci-cd.yml - de GitHub Actions-workflow (testen, images bouwen, publiceren op Azure).
- .config/dotnet-tools.json - de versie van dotnet-ef die de workflow gebruikt.

## Waarom PostgreSQL en niet SQL Server

De opdracht noemt SQL Server, maar ik gebruik PostgreSQL. De site moet in Docker en in Azure draaien, en de lessen (MovieLab les 11/12) gebruiken daar PostgreSQL voor. Lokaal draait de database in Docker en online in Azure Database for PostgreSQL, met dezelfde migraties. Voor de code maakt het weinig uit: alleen de provider in Program.cs is anders (UseNpgsql in plaats van UseSqlServer).

## Wat je nodig hebt

- .NET 10 SDK
- Node.js 22 (met npm)
- Docker Desktop
- dotnet-ef, eenmalig te installeren met:

```
dotnet tool install --global dotnet-ef
```

## Lokaal starten

### 1. Configuratie

Maak in de hoofdmap een bestand .env door .env.example te kopiëren en vul daar zelf een wachtwoord in. Het bestand .env staat in .gitignore en .dockerignore en komt dus niet op GitHub of in een image.

```
copy .env.example .env
```

### 2. Database starten

```
docker compose up -d db
```

PostgreSQL draait nu op localhost:5433. De gegevens staan in het Docker-volume portfolio-data, dus ze blijven bewaard als de container stopt of vervangen wordt.

### 3. Migraties toepassen

Zet de connectionstring in user-secrets, zodat het wachtwoord niet in de repository komt. Gebruik hetzelfde wachtwoord als in .env:

```
cd PortfolioApi
dotnet user-secrets set "ConnectionStrings:Portfolio" "Host=localhost;Port=5433;Database=portfolio;Username=portfolio;Password=JOUW_WACHTWOORD"
dotnet ef database update
```

Hiermee worden alle tabellen aangemaakt: projecten, blogposts, de tabellen van Identity met de rollen Gast, Editor en Admin, en de tabel voor de Data Protection-sleutels.

### 4a. Alles in Docker starten

Voer in de hoofdmap uit:

```
docker compose up -d --build
docker compose ps
```

Je ziet drie services: db, api en web. De website staat op http://localhost:8080. nginx serveert de React-build en stuurt alles wat met /api/ begint door naar de API (http://api:8080). De API krijgt de connectionstring via compose.yaml, met het wachtwoord uit .env.

Containers vervangen zonder dat de data verdwijnt:

```
docker compose up -d --force-recreate
```

Gebruik niet `docker compose down -v`, want -v verwijdert ook het volume en dus de data.

### 4b. Of: los starten tijdens het ontwikkelen

API (hoofdmap):

```
dotnet run --project PortfolioApi
```

De API draait op http://localhost:5201. Swagger staat op http://localhost:5201/swagger.

React (tweede terminal):

```
cd frontend
npm install
npm run dev
```

De website staat op http://localhost:5173. De Vite-proxy (frontend/vite.config.js) stuurt /api door naar de API.

## Hoe het samenwerkt

Lokaal met Docker:

```
Browser (localhost:8080)
   |
   v
web: nginx met de React-build  --/api/-->  api: ASP.NET Core (8080)  -->  db: PostgreSQL (volume portfolio-data)
```

Online op Azure:

```
GitHub (push naar main)
   |  GitHub Actions: tests + React-build -> images bouwen -> migraties -> apps bijwerken
   v
Azure Container Registry (portfolioacrsky)
   |  images portfolio-api en portfolio-web
   v
Browser --HTTPS--> portfolio-web (Container App, publiek, nginx)
                      |  /api/ via HTTPS
                      v
                   portfolio-api (Container App, alleen intern bereikbaar)
                      |  SSL
                      v
                   Azure Database for PostgreSQL (portfolio-sky-db)
```

React roept nooit direct de API aan, maar altijd /api/.... Lokaal stuurt de Vite-proxy of nginx dat door, online doet nginx dat. Voor de browser staan de website en de API daardoor op hetzelfde adres. Er is dus geen CORS nodig en de browser stuurt de inlogcookie vanzelf mee. In de fetch-aanroepen staat ook credentials: "include", zoals in de lessen.

Na het inloggen zet de API een Identity-cookie. React bewaart zelf geen wachtwoord of token, en niets in localStorage. Bij het starten (ook na verversen) vraagt AuthContext met GET /api/auth/me wie er ingelogd is en welke rollen die heeft. Alleen Editor en Admin zien de beheerknoppen, maar de API controleert zelf bij elke schrijfactie de rol met [Authorize]. Zonder login geeft de API 401, met een verkeerde rol 403.

## Cookies en CSRF

- HttpOnly: JavaScript kan de cookies niet lezen.
- Secure: online (Production) gaan de cookies alleen over HTTPS. Lokaal (Development) draait de API op http, dus daar staat SecurePolicy op SameAsRequest.
- SameSite=Lax: de website en de API staan op hetzelfde adres, dus dat is genoeg.
- De sessie verloopt na 2 uur.
- CSRF: bij elke POST, PUT en DELETE controleert de API een antiforgery-token (AutoValidateAntiforgeryTokenAttribute in Program.cs). React haalt het token op met GET /api/security/csrf en stuurt het mee in de header X-CSRF-TOKEN. Zonder token geeft de API 400.
- Data Protection-sleutels: de cookies worden versleuteld met sleutels die in de database staan (tabel DataProtectionKeys). Daardoor blijft iedereen ingelogd na een herstart of een nieuwe versie van de API.
- Online staat ASPNETCORE_FORWARDEDHEADERS_ENABLED=true op de API. Azure regelt HTTPS vóór de container, en met deze instelling weet ASP.NET Core dat het oorspronkelijke verzoek HTTPS was. De API is alleen intern bereikbaar, dus alleen de vertrouwde Azure-ingress kan die headers zetten.

## Gebruikers, rollen en claims

1. Registreer een gebruiker via de website (Registreren). Elke nieuwe gebruiker krijgt de rol Gast.
2. Om een gebruiker Editor of Admin te maken, open je rol-toekennen.sql en vul je het e-mailadres en de rol in. Om een Editor of Admin ook te laten verwijderen, vul je het e-mailadres in claim-toekennen.sql in. De gebruiker krijgt dan de claim MagVerwijderen.
3. Log daarna opnieuw in, zodat de nieuwe rol of claim in de cookie staat.

Lokaal voer je de scripts uit vanuit de hoofdmap:

```
docker compose exec -T db psql -U portfolio -d portfolio < rol-toekennen.sql
docker compose exec -T db psql -U portfolio -d portfolio < claim-toekennen.sql
```

Op Azure doe je hetzelfde, maar dan tegen de Azure-database:

1. Geef je eigen IP-adres tijdelijk toegang in Cloud Shell:

```
az postgres flexible-server firewall-rule create -g rg-portfolio --server-name portfolio-sky-db --name laptop --start-ip-address JOUW_IP --end-ip-address JOUW_IP
```

2. Open psql via de lokale db-container. psql vraagt dan om het wachtwoord van de Azure-database:

```
docker compose exec db psql "host=portfolio-sky-db.postgres.database.azure.com port=5432 dbname=portfolio user=portfolioadmin sslmode=require"
```

3. Plak de SQL uit rol-toekennen.sql en claim-toekennen.sql en sluit af met \q.
4. Haal de tijdelijke toegang weer weg:

```
az postgres flexible-server firewall-rule delete -g rg-portfolio --server-name portfolio-sky-db --name laptop --yes
```

Er staan geen wachtwoorden in de repository. Gebruikers kiezen zelf hun wachtwoord bij het registreren.

## Wachtwoordregels

De regels staan in PortfolioApi/Program.cs bij AddIdentity: minimaal 8 tekens, met een hoofdletter, een kleine letter, een cijfer en een speciaal teken. Elk e-mailadres mag maar één keer gebruikt worden.

## Azure

Alle onderdelen staan in de resource group rg-portfolio. Azure for Students staat maar een paar regio's toe, daarom staat de registry in Germany West Central en de rest in Poland Central.

| Onderdeel | Naam |
| --- | --- |
| Container Registry | portfolioacrsky |
| Container Apps-omgeving | portfolio-env (Consumption) |
| API | portfolio-api (interne ingress, poort 8080, max. 1 replica) |
| Website | portfolio-web (publieke HTTPS-ingress, poort 8080, max. 1 replica) |
| Database | portfolio-sky-db, database portfolio (PostgreSQL 18, Burstable B1ms) |
| Login voor GitHub | managed identity github-portfolio |

Configuratie en geheimen:

- De API leest de connectionstring uit het Container Apps-secret portfolio-db (ConnectionStrings__Portfolio=secretref:portfolio-db). Verder staan ASPNETCORE_ENVIRONMENT=Production en ASPNETCORE_FORWARDEDHEADERS_ENABLED=true op de API.
- De Container Apps halen de images op met hun eigen managed identity (rol AcrPull). Er is geen registry-wachtwoord.
- GitHub logt in bij Azure met OpenID Connect via de managed identity github-portfolio (rollen Contributor op de resource group en AcrPush op de registry). Er staat geen Azure-wachtwoord in GitHub.
- In GitHub staan in het environment azure de variables AZURE_CLIENT_ID, AZURE_TENANT_ID, AZURE_SUBSCRIPTION_ID, RESOURCE_GROUP, ACR_NAME, ACR_LOGIN_SERVER, API_APP, WEB_APP en PG_SERVER, en het secret DB_CONNECTION.
- De repositoryvariabele ENABLE_AZURE_DEPLOYMENT=true zet het publiceren aan.
- De database-firewall laat alleen het uitgaande IP-adres van de API toe. De workflow voegt tijdens de migratie tijdelijk het IP-adres van de runner toe en haalt het daarna weer weg.

## Opnieuw publiceren

Elke push naar main start de workflow "Portfolio CI en CD". Je kunt hem ook met de hand starten via Actions > Portfolio CI en CD > Run workflow.

1. verify - voert de xUnit-tests uit en bouwt de React-app. Als dit faalt, stopt de workflow en wordt er niets gepubliceerd.
2. publish - bouwt de images portfolio-api en portfolio-web en zet ze in de registry, met de commit-hash als tag.
3. deploy - maakt een migratiebundle en voert alleen de nieuwe migraties uit op de Azure-database, en zet daarna de nieuwe images op de twee Container Apps.

De database blijft bij een nieuwe versie gewoon staan, dus bestaande projecten, blogposts en gebruikers blijven bewaard.

Afwijkingen van de workflow uit MovieLab:

- De firewall-commando's gebruiken --server-name en --name, omdat de huidige Azure CLI --rule-name niet meer kent.
- Voor de migratiebundle staat een dotnet restore, anders vindt dotnet ef de packages van het project niet.

## Tests uitvoeren

Voer in de hoofdmap uit (stop eerst de API als die draait):

```
dotnet test
```

De tests gebruiken WebApplicationFactory met een tijdelijk SQLite-bestand, net als de MovieLabFactory uit de lessen. Elke testrun krijgt een nieuwe lege database, dus de echte database wordt niet aangeraakt en Docker hoeft niet te draaien.

Uitvoer:

```
Passed!  - Failed:     0, Passed:    46, Skipped:     0, Total:    46, Duration: 13 s - PortfolioApi.Tests.dll (net10.0)
```

## Frontend bouwen

```
cd frontend
npm run build
```

Uitvoer:

```
✓ 37 modules transformed.
computing gzip size...
dist/index.html                   0.49 kB │ gzip:  0.31 kB
dist/assets/index-CbHCNORl.css    1.84 kB │ gzip:  0.71 kB
dist/assets/index-C_l34Uh8.js   276.24 kB │ gzip: 85.76 kB

✓ built in 199ms
```
