<?php
require __DIR__ . '/db.php';
require __DIR__ . '/helpers.php';

const MAX_AMOUNT_CENTS = 1000000000; // RM 10,000,000 sanity ceiling

require_post();

try {
    $body = read_json_body();
    $trip = require_trip_from_body($pdo, $body);

    $expenseId = require_int_field($body, 'expense_id');
    $description = require_string_field($body, 'description', 1, 140);
    $category = optional_category_field($body);
    $amountCents = require_amount_cents($body, 'amount', MAX_AMOUNT_CENTS);
    $paidByMemberId = require_int_field($body, 'paid_by_member_id');
    $participantIds = require_id_array($body, 'participant_member_ids');

    $stmt = $pdo->prepare('SELECT id FROM expenses WHERE id = ? AND trip_id = ?');
    $stmt->execute([$expenseId, $trip['id']]);
    if (!$stmt->fetch()) {
        json_error('not_found', 'Expense not found.', 404);
    }

    $stmt = $pdo->prepare('SELECT id FROM members WHERE id = ? AND trip_id = ? AND is_active = 1');
    $stmt->execute([$paidByMemberId, $trip['id']]);
    if (!$stmt->fetch()) {
        json_error('invalid_argument', 'Payer must be an active member of this trip.', 400);
    }

    $placeholders = implode(',', array_fill(0, count($participantIds), '?'));
    $stmt = $pdo->prepare(
        "SELECT id FROM members WHERE trip_id = ? AND is_active = 1 AND id IN ($placeholders)"
    );
    $stmt->execute([$trip['id'], ...$participantIds]);
    $validParticipantCount = count($stmt->fetchAll());
    if ($validParticipantCount !== count($participantIds)) {
        json_error('invalid_argument', 'Every selected participant must be an active member of this trip.', 400);
    }

    $pdo->beginTransaction();

    $stmt = $pdo->prepare(
        'UPDATE expenses SET description = ?, category = ?, amount_cents = ?, paid_by_member_id = ? WHERE id = ? AND trip_id = ?'
    );
    $stmt->execute([$description, $category, $amountCents, $paidByMemberId, $expenseId, $trip['id']]);

    $stmt = $pdo->prepare('DELETE FROM expense_participants WHERE expense_id = ?');
    $stmt->execute([$expenseId]);

    $insertParticipant = $pdo->prepare(
        'INSERT INTO expense_participants (expense_id, member_id) VALUES (?, ?)'
    );
    foreach ($participantIds as $memberId) {
        $insertParticipant->execute([$expenseId, $memberId]);
    }

    $pdo->commit();

    $stmt = $pdo->prepare(
        'SELECT e.id, e.description, e.category, e.amount_cents, e.paid_by_member_id,
                m.name AS paid_by_name, m.is_active AS paid_by_active, e.created_at
         FROM expenses e
         JOIN members m ON m.id = e.paid_by_member_id
         WHERE e.id = ?'
    );
    $stmt->execute([$expenseId]);
    $row = $stmt->fetch();

    $participants = fetch_participants_by_expense($pdo, $trip)[$expenseId] ?? [];

    json_response(true, ['expense' => [
        'id' => (int) $row['id'],
        'description' => $row['description'],
        'category' => $row['category'],
        'amount_cents' => (int) $row['amount_cents'],
        'paid_by_member_id' => (int) $row['paid_by_member_id'],
        'paid_by_name' => $row['paid_by_name'],
        'paid_by_active' => (bool) $row['paid_by_active'],
        'created_at' => $row['created_at'],
        'participants' => $participants,
    ]], 200);
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log($e->getMessage());
    json_error('server_error', 'Something went wrong. Please try again.', 500);
}
