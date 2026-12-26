<?php
// Streams the receipt photo for one expense.
// GET: slug, expense_id. Anyone with the trip link can view it, same as the
// rest of the trip's data.
require __DIR__ . '/db.php';
require __DIR__ . '/helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    json_error('method_not_allowed', 'This endpoint requires GET.', 405);
}

try {
    $trip = require_trip($pdo, scalar_field($_GET, 'slug'));
    $expenseId = require_int_field($_GET, 'expense_id');

    $stmt = $pdo->prepare(
        'SELECT r.mime_type, r.image
         FROM expense_receipts r
         JOIN expenses e ON e.id = r.expense_id
         WHERE r.expense_id = ? AND e.trip_id = ?'
    );
    $stmt->execute([$expenseId, $trip['id']]);
    $row = $stmt->fetch();
    if (!$row || !in_array($row['mime_type'], RECEIPT_ALLOWED_MIME, true)) {
        json_error('not_found', 'Receipt not found.', 404);
    }

    header('Content-Type: ' . $row['mime_type']);
    header('Content-Length: ' . strlen($row['image']));
    header('X-Content-Type-Options: nosniff');
    header("Content-Security-Policy: default-src 'none'; sandbox");
    header('Content-Disposition: inline; filename="receipt-' . $expenseId . '"');
    // The URL carries a version that changes on replace, so it is safe to cache.
    header('Cache-Control: private, max-age=86400');
    echo $row['image'];
} catch (PDOException $e) {
    error_log($e->getMessage());
    json_error('server_error', 'Something went wrong. Please try again.', 500);
}
