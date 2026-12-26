<?php
// Removes the receipt photo from one expense. The expense itself stays.
require __DIR__ . '/db.php';
require __DIR__ . '/helpers.php';

require_post();

try {
    $body = read_json_body();
    $trip = require_trip_from_body($pdo, $body);
    $expenseId = require_int_field($body, 'expense_id');
    require_expense_in_trip($pdo, $trip, $expenseId);

    $stmt = $pdo->prepare('DELETE FROM expense_receipts WHERE expense_id = ?');
    $stmt->execute([$expenseId]);

    json_response(true, ['expense_id' => $expenseId], 200);
} catch (PDOException $e) {
    error_log($e->getMessage());
    json_error('server_error', 'Something went wrong. Please try again.', 500);
}
