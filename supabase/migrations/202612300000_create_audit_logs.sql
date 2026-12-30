-- Create the AuditLogs table — matches GG.Accommodation.Domain.Entities.AuditLog
-- and the AppDbContext configuration (ToTable("AuditLogs"), column lengths,
-- composite index on EntityType+EntityId, index on Timestamp, no soft-delete
-- query filter).

CREATE TABLE IF NOT EXISTS "AuditLogs" (
    "Id"                 uuid          NOT NULL PRIMARY KEY,
    "EntityType"         varchar(100)  NOT NULL,
    "EntityId"           uuid          NOT NULL,
    "Action"             varchar(100)  NOT NULL,
    "PerformedByUserId"  uuid          NOT NULL,
    "PerformedByEmail"   varchar(320)  NOT NULL,
    "Timestamp"          timestamp with time zone NOT NULL,
    "Details"            varchar(4000) NULL,
    "CreatedAt"          timestamp with time zone NOT NULL,
    "UpdatedAt"          timestamp with time zone NULL,
    "IsDeleted"          boolean       NOT NULL DEFAULT false,
    "DeletedAt"          timestamp with time zone NULL
);

CREATE INDEX IF NOT EXISTS "IX_AuditLogs_Timestamp"
    ON "AuditLogs" ("Timestamp");

CREATE INDEX IF NOT EXISTS "IX_AuditLogs_EntityType_EntityId"
    ON "AuditLogs" ("EntityType", "EntityId");
