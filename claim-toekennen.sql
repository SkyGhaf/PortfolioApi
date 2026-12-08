-- Geeft een geregistreerde gebruiker de claim MagVerwijderen.
-- Pas het e-mailadres aan.
INSERT INTO "AspNetUserClaims" ("UserId", "ClaimType", "ClaimValue")
SELECT u."Id", 'MagVerwijderen', 'ja'
FROM "AspNetUsers" u
WHERE u."Email" = 'editor@test.nl';