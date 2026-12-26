-- Adds an opt-in "track who has paid" setting per trip, plus the per-member
-- flag it controls. Run this once against your existing Sama Rata database:
--   mysql -u your_user -p your_db < sql/migrations/003_add_payment_tracking.sql
--
-- Both default to off/unpaid, so nothing changes for existing trips until
-- someone turns the setting on in Edit Trip.

ALTER TABLE trips ADD COLUMN track_payments TINYINT(1) NOT NULL DEFAULT 0 AFTER currency;
ALTER TABLE members ADD COLUMN has_paid TINYINT(1) NOT NULL DEFAULT 0 AFTER is_active;
