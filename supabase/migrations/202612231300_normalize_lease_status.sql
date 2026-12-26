-- Normalize existing lowercase lease statuses to PascalCase.
-- New rows use "Active" via Lease.Status default (fix branch, commit 5).
UPDATE "Leases" SET "Status" = 'Active'     WHERE LOWER("Status") = 'active';
UPDATE "Leases" SET "Status" = 'Expired'    WHERE LOWER("Status") = 'expired';
UPDATE "Leases" SET "Status" = 'Terminated' WHERE LOWER("Status") = 'terminated';
