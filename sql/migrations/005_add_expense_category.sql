-- Adds a category to each expense so the app can show an icon for it
-- (food, stay, transport, fuel, activity, shopping, other).
-- Run this once against your existing Sama Rata database, after a backup:
--   ./scripts/backup_db.sh
--   mysql -u your_user -p your_db < sql/migrations/005_add_expense_category.sql
--
-- Existing expenses get 'other'. No amounts, members or balances change.

ALTER TABLE expenses
  ADD COLUMN category VARCHAR(20) NOT NULL DEFAULT 'other' AFTER description;
