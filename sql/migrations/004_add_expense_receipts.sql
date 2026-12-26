-- Adds an optional receipt photo per expense (e.g. the shop receipt listing
-- the items bought). Run this once against your existing Sama Rata database:
--   mysql -u your_user -p your_db < sql/migrations/004_add_expense_receipts.sql
--
-- This only creates a new table. No existing rows are touched. Images live
-- in the database (not on disk) so the normal mysqldump backup includes them.

CREATE TABLE expense_receipts (
  expense_id INT UNSIGNED NOT NULL,
  mime_type  VARCHAR(32)  NOT NULL,
  byte_size  INT UNSIGNED NOT NULL,
  image      MEDIUMBLOB   NOT NULL,
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (expense_id),
  CONSTRAINT fk_expense_receipts_expense FOREIGN KEY (expense_id) REFERENCES expenses (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
