<?php
// Attaches (or replaces) the receipt photo for one expense.
// multipart/form-data POST: slug, expense_id, receipt (image file).
require __DIR__ . '/db.php';
require __DIR__ . '/helpers.php';

require_post();

try {
    $trip = require_trip_from_body($pdo, $_POST);
    $expenseId = require_int_field($_POST, 'expense_id');
    require_expense_in_trip($pdo, $trip, $expenseId);

    $file = $_FILES['receipt'] ?? null;
    if (!is_array($file) || !is_int($file['error'] ?? null)) {
        json_error('invalid_argument', 'Choose a receipt photo to upload.', 400);
    }
    if ($file['error'] === UPLOAD_ERR_INI_SIZE || $file['error'] === UPLOAD_ERR_FORM_SIZE) {
        json_error('too_large', 'That photo is too large. Please try a smaller one.', 413);
    }
    if ($file['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) {
        json_error('invalid_argument', 'The photo did not upload. Please try again.', 400);
    }

    $size = (int) filesize($file['tmp_name']);
    if ($size <= 0 || $size > RECEIPT_MAX_BYTES) {
        json_error('too_large', 'That photo is too large. Please try a smaller one.', 413);
    }

    // Trust the file's actual bytes, never the client-sent type or name.
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
    if (!in_array($mime, RECEIPT_ALLOWED_MIME, true) || @getimagesize($file['tmp_name']) === false) {
        json_error('invalid_argument', 'Receipt must be a JPEG, PNG or WebP photo.', 400);
    }

    $data = file_get_contents($file['tmp_name']);

    $stmt = $pdo->prepare(
        'INSERT INTO expense_receipts (expense_id, mime_type, byte_size, image) VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE mime_type = VALUES(mime_type), byte_size = VALUES(byte_size),
                                 image = VALUES(image), created_at = CURRENT_TIMESTAMP'
    );
    $stmt->bindValue(1, $expenseId, PDO::PARAM_INT);
    $stmt->bindValue(2, $mime);
    $stmt->bindValue(3, $size, PDO::PARAM_INT);
    $stmt->bindValue(4, $data, PDO::PARAM_LOB);
    $stmt->execute();

    json_response(true, ['expense_id' => $expenseId], 200);
} catch (PDOException $e) {
    error_log($e->getMessage());
    json_error('server_error', 'Something went wrong. Please try again.', 500);
}
