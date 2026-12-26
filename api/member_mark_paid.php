<?php
require __DIR__ . '/db.php';
require __DIR__ . '/helpers.php';

require_post();

try {
    $body = read_json_body();
    $trip = require_trip_from_body($pdo, $body);

    $memberId = require_int_field($body, 'member_id');
    $paid = require_bool_field($body, 'paid');

    $stmt = $pdo->prepare('SELECT id FROM members WHERE id = ? AND trip_id = ?');
    $stmt->execute([$memberId, $trip['id']]);
    if (!$stmt->fetch()) {
        json_error('not_found', 'Member not found.', 404);
    }

    $stmt = $pdo->prepare('UPDATE members SET has_paid = ? WHERE id = ? AND trip_id = ?');
    $stmt->execute([$paid ? 1 : 0, $memberId, $trip['id']]);

    json_response(true, fetch_trip_state($pdo, $trip), 200);
} catch (PDOException $e) {
    error_log($e->getMessage());
    json_error('server_error', 'Something went wrong. Please try again.', 500);
}
