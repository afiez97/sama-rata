import { t, translateServerMessage } from './i18n.js';

async function apiCall(path, { method = 'GET', body, formData } = {}) {
    const options = { method, headers: {} };
    if (formData !== undefined) {
        // Let the browser set the multipart Content-Type with its boundary.
        options.body = formData;
    } else if (body !== undefined) {
        options.headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(body);
    }

    let response;
    try {
        response = await fetch(path, options);
    } catch {
        throw new Error(t('errors.network'));
    }

    let json;
    try {
        json = await response.json();
    } catch {
        throw new Error(t('errors.unexpected'));
    }

    if (!response.ok || !json || json.success !== true) {
        const message = json && json.error && json.error.message ? translateServerMessage(json.error.message) : t('errors.request');
        const err = new Error(message);
        if (json && json.error && json.error.code) {
            err.code = json.error.code;
        }
        throw err;
    }

    return json.data;
}

export async function createTrip({ name, currency } = {}) {
    return apiCall('api/trip_create.php', { method: 'POST', body: { name, currency } });
}

export async function getTrip(slug) {
    return apiCall(`api/trip_get.php?slug=${encodeURIComponent(slug)}`);
}

export async function joinTripByCode(code) {
    return apiCall('api/trip_join.php', { method: 'POST', body: { code } });
}

export async function updateTrip(slug, { name, currency, trackPayments }) {
    return apiCall('api/trip_update.php', {
        method: 'POST',
        body: { slug, name, currency, track_payments: trackPayments },
    });
}

export async function addMember(slug, name) {
    return apiCall('api/member_add.php', { method: 'POST', body: { slug, name } });
}

export async function markMemberPaid(slug, memberId, paid) {
    return apiCall('api/member_mark_paid.php', { method: 'POST', body: { slug, member_id: memberId, paid } });
}

export async function removeMember(slug, memberId) {
    return apiCall('api/member_remove.php', { method: 'POST', body: { slug, member_id: memberId } });
}

export async function addExpense(slug, { description, category, amount, paidByMemberId, participantIds }) {
    return apiCall('api/expense_add.php', {
        method: 'POST',
        body: {
            slug,
            description,
            category,
            amount,
            paid_by_member_id: paidByMemberId,
            participant_member_ids: participantIds,
        },
    });
}

export async function updateExpense(slug, expenseId, { description, category, amount, paidByMemberId, participantIds }) {
    return apiCall('api/expense_update.php', {
        method: 'POST',
        body: {
            slug,
            expense_id: expenseId,
            description,
            category,
            amount,
            paid_by_member_id: paidByMemberId,
            participant_member_ids: participantIds,
        },
    });
}

export async function deleteExpense(slug, expenseId) {
    return apiCall('api/expense_delete.php', { method: 'POST', body: { slug, expense_id: expenseId } });
}

export async function resetTrip(slug) {
    return apiCall('api/trip_reset.php', { method: 'POST', body: { slug } });
}

export async function uploadReceipt(slug, expenseId, blob) {
    const formData = new FormData();
    formData.append('slug', slug);
    formData.append('expense_id', String(expenseId));
    formData.append('receipt', blob, 'receipt.jpg');
    return apiCall('api/receipt_upload.php', { method: 'POST', formData });
}

export async function deleteReceipt(slug, expenseId) {
    return apiCall('api/receipt_delete.php', { method: 'POST', body: { slug, expense_id: expenseId } });
}

/** URL of an expense's receipt image. The version busts the browser cache after a replace. */
export function receiptUrl(slug, expenseId, version) {
    const params = new URLSearchParams({ slug, expense_id: String(expenseId), v: String(version ?? '') });
    return `api/receipt_get.php?${params}`;
}
