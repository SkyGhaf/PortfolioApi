-- Geeft een geregistreerde gebruiker de rol Editor of Admin.
-- Pas het e-mailadres en de rol aan.
INSERT INTO "AspNetUserRoles" ("UserId", "RoleId")
SELECT u."Id", r."Id"
FROM "AspNetUsers" u, "AspNetRoles" r
WHERE u."Email" = 'editor@test.nl' AND r."Name" = 'Editor';