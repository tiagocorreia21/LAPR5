-- Migration: Add Status and ExternalId to Users table
-- Date: 2025-01-19
-- Description: Adds UserStatus and ExternalId fields to support user invitation flow

-- Add Status column (defaults to ACTIVE for existing users for backwards compatibility)
ALTER TABLE Users
ADD Status INTEGER NOT NULL DEFAULT 3; -- 3 = ACTIVE

-- Add ExternalId column (nullable for existing users)
ALTER TABLE Users
ADD ExternalId TEXT NULL;

-- Add index on ExternalId for faster lookups
CREATE INDEX IX_Users_ExternalId ON Users(ExternalId);

-- Add index on Status for filtering
CREATE INDEX IX_Users_Status ON Users(Status);

-- Update existing users to have ACTIVE status
UPDATE Users SET Status = 3 WHERE Status = 3;

-- Comments for status values:
-- 0 = PENDING
-- 1 = READY_TO_INVITE
-- 2 = INVITED
-- 3 = ACTIVE
-- 4 = BLOCKED

COMMIT;

