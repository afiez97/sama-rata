import { state, setTripState } from './state.js';
import {
  renderApp,
  renderView,
  renderTripsHistory,
  renderSettings,
  renderShareInfo,
  renderSplitPreview,
  showError,
  clearError,
  fillExpenseSheet,
  readExpenseSheet,
  updateReceiptPickerText,
  markReceiptRemoved,
  fillIdentitySheet,
  updateIdentityContinue,
  setConfirmingMember,
} from './render.js';
import {
  createTrip,
  getTrip,
  joinTripByCode,
  updateTrip,
  addMember,
  removeMember,
  addExpense,
  updateExpense,
  deleteExpense,
  resetTrip,
  markMemberPaid,
  uploadReceipt,
  deleteReceipt,
  receiptUrl,
} from './api.js';
import { compressReceipt } from './receipt-image.js';
import { forgetTrip } from './trips-history.js';
import { initInstallBanner, promptInstall, isStandalone } from './install-prompt.js';
import { t, setLang, applyStaticTranslations } from './i18n.js';
import { getIdentity, setIdentity } from './identity.js';
import { applyTheme, setThemeChoice, resolvedTheme } from './theme.js';

applyTheme();

const $ = (id) => document.getElementById(id);

const sheetExpense = $('sheet-expense');
const sheetIdentity = $('sheet-identity');
const sheetInvite = $('sheet-invite');
const receiptViewer = $('receipt-viewer');

// ---------- small utilities ----------

function reportError(message) {
  state.error = message;
  showError(message);
}

function dismissError() {
  state.error = null;
  clearError();
}

async function runMutation(button, fn) {
  if (button) button.disabled = true;
  try {
    await fn();
  } finally {
    if (button) button.disabled = false;
  }
}

function openDialog(dialog) {
  if (dialog.open) return;
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
}

function closeDialog(dialog) {
  if (typeof dialog.close === 'function') dialog.close();
  else dialog.removeAttribute('open');
}

function setUrlForTrip(slug) {
  history.replaceState(null, '', slug ? `${location.pathname}?trip=${encodeURIComponent(slug)}` : location.pathname);
}

function goToView(view) {
  state.view = view;
  if (view !== 'members') setConfirmingMember(null);
  $('member-form-error').hidden = true;
  if (view === 'settings') renderSettings(state, { force: true });
  renderView();
  window.scrollTo({ top: 0 });
}

// ---------- loading ----------

// Reloads trip state from the server and redraws. Owns state.loading so a
// not_found result is never rendered while loading is still true.
async function refreshTrip() {
  state.loading = true;
  try {
    const data = await getTrip(state.slug);
    setTripState(data);
    dismissError();
  } catch (err) {
    if (err.code === 'not_found') {
      state.trip = null;
      state.members = [];
      state.expenses = [];
    } else {
      reportError(err.message);
    }
  } finally {
    state.loading = false;
  }
  renderApp();
}

// First load only. A non-404 failure shows just the banner so a network
// blip is never mistaken for "Trip not found".
async function loadInitialTrip(slug) {
  state.loading = true;
  try {
    const data = await getTrip(slug);
    setTripState(data);
    state.loading = false;
    state.view = 'summary';
    dismissError();
    renderApp();
    maybeAskIdentity();
  } catch (err) {
    state.loading = false;
    if (err.code === 'not_found') {
      state.trip = null;
      state.members = [];
      state.expenses = [];
      forgetTrip(slug);
      renderApp();
    } else {
      reportError(err.message);
    }
  }
}

function enterTrip(data) {
  state.slug = data.trip.slug;
  setTripState(data);
  state.view = 'summary';
  dismissError();
  setUrlForTrip(state.slug);
  renderApp();
  maybeAskIdentity();
}

async function boot() {
  applyStaticTranslations();
  const slug = new URLSearchParams(location.search).get('trip');
  if (!slug) {
    renderApp();
    return;
  }
  state.slug = slug;
  await loadInitialTrip(slug);
}

function goToStartScreen() {
  state.slug = null;
  state.trip = null;
  state.members = [];
  state.expenses = [];
  state.view = 'summary';
  dismissError();
  setUrlForTrip(null);
  renderApp();
  window.scrollTo({ top: 0 });
}

// ---------- language ----------

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-lang-option]');
  if (!btn) return;
  setLang(btn.dataset.langOption);
  renderApp();
  if (sheetIdentity.open) updateIdentityContinue();
});

// ---------- light / dark ----------

document.addEventListener('click', (e) => {
  const option = e.target.closest('[data-theme-option]');
  if (option) {
    setThemeChoice(option.dataset.themeOption);
    return;
  }
  if (e.target.closest('#btn-theme-quick')) setThemeChoice(resolvedTheme() === 'dark' ? 'light' : 'dark');
});

// ---------- start screen ----------

$('form-start-trip').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = $('input-start-trip-name').value.trim();
  const currency = $('input-start-trip-currency').value.trim();
  await runMutation(e.submitter, async () => {
    try {
      enterTrip(await createTrip({ name: name || undefined, currency: currency || undefined }));
      $('input-start-trip-name').value = '';
    } catch (err) {
      reportError(err.message);
    }
  });
});

const inputJoinCode = $('input-join-code');
const joinCodeError = $('join-code-error');

inputJoinCode.addEventListener('input', () => {
  inputJoinCode.value = inputJoinCode.value.replace(/\D/g, '').slice(0, 4);
});

$('form-join-trip').addEventListener('submit', async (e) => {
  e.preventDefault();
  const code = inputJoinCode.value.trim();
  joinCodeError.hidden = true;
  if (!/^\d{4}$/.test(code)) {
    joinCodeError.textContent = t('start.codeError');
    joinCodeError.hidden = false;
    return;
  }
  await runMutation(e.submitter, async () => {
    try {
      enterTrip(await joinTripByCode(code));
      inputJoinCode.value = '';
    } catch (err) {
      joinCodeError.textContent = err.message;
      joinCodeError.hidden = false;
    }
  });
});

$('trips-history-list').addEventListener('click', (e) => {
  const removeBtn = e.target.closest('.trips-history-remove');
  if (removeBtn) {
    forgetTrip(removeBtn.dataset.slug);
    renderTripsHistory();
    return;
  }
  const openBtn = e.target.closest('.trips-history-open');
  if (openBtn) {
    state.slug = openBtn.dataset.slug;
    setUrlForTrip(state.slug);
    void loadInitialTrip(state.slug);
  }
});

$('btn-back-to-start').addEventListener('click', goToStartScreen);
$('btn-go-home').addEventListener('click', goToStartScreen);

// ---------- header & nav ----------

$('btn-refresh').addEventListener('click', async (e) => {
  lastSyncAt = Date.now();
  const btn = e.currentTarget;
  btn.disabled = true;
  btn.classList.add('is-spinning');
  try {
    await refreshTrip();
  } finally {
    btn.disabled = false;
    btn.classList.remove('is-spinning');
  }
});

document.querySelectorAll('#bottom-nav .nav-item').forEach((btn) => {
  btn.addEventListener('click', () => goToView(btn.dataset.view));
});

function openAddExpense() {
  if (!state.members.some((m) => m.is_active)) {
    reportError(t('sheet.needMembers'));
    goToView('members');
    $('input-member-name').focus();
    return;
  }
  fillExpenseSheet(null);
  openDialog(sheetExpense);
}

$('btn-fab-add').addEventListener('click', openAddExpense);

// ---------- delegated actions inside the trip screen ----------

async function setPaid(memberId, paid) {
  try {
    const data = await markMemberPaid(state.slug, memberId, paid);
    setTripState(data);
    renderApp();
  } catch (err) {
    reportError(err.message);
  }
}

$('screen-trip').addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const { action } = el.dataset;
  const memberId = Number(el.dataset.memberId);
  const expenseId = Number(el.dataset.expenseId);

  switch (action) {
    case 'go-members':
      goToView('members');
      $('input-member-name').focus();
      break;
    case 'pick-identity':
      openIdentitySheet();
      break;
    case 'add-expense':
      openAddExpense();
      break;
    case 'mark-paid':
      void runMutation(el, () => setPaid(memberId, el.dataset.paid === '1'));
      break;
    case 'why':
      state.returnView = state.view === 'breakdown' ? state.returnView : state.view;
      state.breakdownMemberId = memberId;
      goToView('breakdown');
      break;
    case 'back':
      goToView(state.returnView || 'summary');
      break;
    case 'open-expense': {
      const expense = state.expenses.find((x) => x.id === expenseId);
      if (expense) {
        fillExpenseSheet(expense);
        openDialog(sheetExpense);
      }
      break;
    }
    case 'view-receipt': {
      const expense = state.expenses.find((x) => x.id === expenseId);
      if (expense) openReceiptViewer(expense);
      break;
    }
    case 'filter':
      state.expenseFilter = el.dataset.filter;
      renderView();
      break;
    case 'remove-member':
      setConfirmingMember(memberId);
      renderView();
      break;
    case 'remove-member-cancel':
      setConfirmingMember(null);
      renderView();
      break;
    case 'remove-member-confirm':
      void runMutation(el, async () => {
        try {
          await removeMember(state.slug, memberId);
          setConfirmingMember(null);
          await refreshTrip();
        } catch (err) {
          reportError(err.message);
        }
      });
      break;
    default:
      break;
  }
});

// ---------- members ----------

const memberFormError = $('member-form-error');

$('input-member-name').addEventListener('input', () => { memberFormError.hidden = true; });

$('form-add-member').addEventListener('submit', async (e) => {
  e.preventDefault();
  const input = $('input-member-name');
  const name = input.value.trim();
  memberFormError.hidden = true;
  if (!name) return;
  await runMutation(e.submitter, async () => {
    try {
      await addMember(state.slug, name);
      input.value = '';
      await refreshTrip();
      input.focus();
    } catch (err) {
      if (err.code === 'duplicate_member') {
        memberFormError.textContent = err.message;
        memberFormError.hidden = false;
      } else {
        reportError(err.message);
      }
    }
  });
});

// ---------- expense sheet ----------

const formExpense = $('form-expense');

formExpense.addEventListener('input', (e) => {
  if (e.target.id === 'input-amount') $('amount-error').hidden = true;
  if (e.target.id === 'input-desc') $('desc-error').hidden = true;
  renderSplitPreview();
});

formExpense.addEventListener('change', (e) => {
  if (e.target.name === 'payer') {
    $('payer-error').hidden = true;
    // The payer usually shares the cost, so tick them. They can untick after.
    const box = document.querySelector(`#split-options input[value="${e.target.value}"]`);
    if (box) box.checked = true;
  }
  if (e.target.name === 'split') $('split-error').hidden = true;
  if (e.target.id === 'input-receipt') updateReceiptPickerText();
  renderSplitPreview();
});

$('btn-split-all').addEventListener('click', () => {
  const boxes = Array.from(document.querySelectorAll('#split-options input'));
  const allOn = boxes.every((b) => b.checked);
  boxes.forEach((b) => { b.checked = !allOn; });
  $('split-error').hidden = true;
  renderSplitPreview();
});

$('btn-receipt-remove').addEventListener('click', markReceiptRemoved);

function showFieldError(id, message) {
  const el = $(id);
  el.textContent = message;
  el.hidden = false;
}

formExpense.addEventListener('submit', async (e) => {
  e.preventDefault();
  const values = readExpenseSheet();
  const expenseId = Number(sheetExpense.dataset.expenseId) || null;

  let firstInvalid = null;
  if (!Number.isFinite(values.amount) || values.amount <= 0) {
    showFieldError('amount-error', t('sheet.amountError'));
    firstInvalid = firstInvalid || $('input-amount');
  }
  if (!values.description) {
    showFieldError('desc-error', t('sheet.descError'));
    firstInvalid = firstInvalid || $('input-desc');
  }
  if (!values.paidByMemberId) {
    showFieldError('payer-error', t('sheet.payerError'));
    firstInvalid = firstInvalid || document.querySelector('#payer-options input');
  }
  if (values.participantIds.length === 0) {
    showFieldError('split-error', t('sheet.splitError'));
    firstInvalid = firstInvalid || document.querySelector('#split-options input');
  }
  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  const receiptFile = $('input-receipt').files[0] || null;
  const removeReceipt = sheetExpense.dataset.removeReceipt === '1';
  const payload = {
    description: values.description,
    category: values.category,
    amount: values.amount,
    paidByMemberId: values.paidByMemberId,
    participantIds: values.participantIds,
  };

  await runMutation($('btn-save-expense'), async () => {
    // Shrink the photo first so a bad photo is reported before anything is saved.
    let receiptBlob = null;
    try {
      if (receiptFile) receiptBlob = await compressReceipt(receiptFile);
    } catch (err) {
      reportError(err.message);
      return;
    }

    let savedId = expenseId;
    try {
      if (expenseId) {
        await updateExpense(state.slug, expenseId, payload);
      } else {
        const created = await addExpense(state.slug, payload);
        savedId = created.expense.id;
      }
    } catch (err) {
      reportError(err.message);
      return;
    }

    closeDialog(sheetExpense);

    try {
      if (receiptBlob) await uploadReceipt(state.slug, savedId, receiptBlob);
      else if (expenseId && removeReceipt) await deleteReceipt(state.slug, expenseId);
    } catch (err) {
      reportError(t('errors.receiptUpload', { msg: err.message }));
    }

    await refreshTrip();
  });
});

$('btn-delete-expense').addEventListener('click', () => {
  $('btn-delete-expense').hidden = true;
  $('delete-confirm').hidden = false;
  $('btn-delete-cancel').focus();
});

$('btn-delete-cancel').addEventListener('click', () => {
  $('delete-confirm').hidden = true;
  $('btn-delete-expense').hidden = false;
});

$('btn-delete-confirm').addEventListener('click', async (e) => {
  const expenseId = Number(sheetExpense.dataset.expenseId);
  if (!expenseId) return;
  await runMutation(e.currentTarget, async () => {
    try {
      await deleteExpense(state.slug, expenseId);
      closeDialog(sheetExpense);
      await refreshTrip();
    } catch (err) {
      reportError(err.message);
    }
  });
});

// ---------- identity sheet ----------

function maybeAskIdentity() {
  if (!state.trip) return;
  if (getIdentity(state.slug) !== null) return;
  if (!state.members.some((m) => m.is_active)) return;
  openIdentitySheet();
}

function openIdentitySheet(preselectId = null) {
  fillIdentitySheet(state, preselectId);
  openDialog(sheetIdentity);
}

$('identity-options').addEventListener('change', () => updateIdentityContinue());

$('btn-identity-add-toggle').addEventListener('click', () => {
  $('btn-identity-add-toggle').hidden = true;
  $('identity-add-row').hidden = false;
  $('input-identity-name').focus();
});

async function addIdentityName() {
  const input = $('input-identity-name');
  const name = input.value.trim();
  $('identity-error').hidden = true;
  if (!name) {
    input.focus();
    return;
  }
  await runMutation($('btn-identity-add'), async () => {
    try {
      const created = await addMember(state.slug, name);
      input.value = '';
      await refreshTrip();
      fillIdentitySheet(state, created.member.id);
    } catch (err) {
      $('identity-error').textContent = err.message;
      $('identity-error').hidden = false;
    }
  });
}

$('btn-identity-add').addEventListener('click', addIdentityName);
$('input-identity-name').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    void addIdentityName();
  }
});

$('form-identity').addEventListener('submit', (e) => {
  e.preventDefault();
  const checked = document.querySelector('#identity-options input:checked');
  if (!checked) return;
  setIdentity(state.slug, Number(checked.value));
  closeDialog(sheetIdentity);
  renderApp();
});

$('btn-identity-skip').addEventListener('click', () => closeDialog(sheetIdentity));

// Closing without picking (Skip, Esc, backdrop) means "don't ask again
// automatically"; the Summary card and Settings still offer it.
sheetIdentity.addEventListener('close', () => {
  if (state.slug && getIdentity(state.slug) === null) setIdentity(state.slug, 'skipped');
  renderApp();
});

$('btn-change-identity').addEventListener('click', () => openIdentitySheet());

// ---------- invite sheet ----------

function openInvite() {
  renderShareInfo();
  openDialog(sheetInvite);
}

$('btn-invite').addEventListener('click', openInvite);
$('btn-settings-invite').addEventListener('click', openInvite);

async function copyToClipboard(text, button) {
  const original = button.textContent;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = t('common.copied');
  } catch {
    button.textContent = t('common.copyFailed');
  }
  setTimeout(() => { button.textContent = original; }, 1500);
}

$('btn-copy-link').addEventListener('click', (e) => void copyToClipboard($('input-share-link').value, e.currentTarget));
$('btn-copy-code').addEventListener('click', (e) => void copyToClipboard($('trip-code-display').textContent, e.currentTarget));

$('btn-native-share').addEventListener('click', async () => {
  try {
    await navigator.share({
      title: 'Sama Rata',
      text: t('invite.shareText', { name: state.trip.name }),
      url: $('input-share-link').value,
    });
  } catch {
    // User cancelled the share sheet; nothing to do.
  }
});

// ---------- settings ----------

const formEditTrip = $('form-edit-trip');

formEditTrip.addEventListener('input', () => {
  formEditTrip.dataset.dirty = '1';
  $('edit-trip-saved').hidden = true;
});

formEditTrip.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = $('input-edit-trip-name').value.trim();
  const currency = $('input-edit-trip-currency').value.trim();
  const trackPayments = $('input-edit-trip-track-payments').checked;
  if (!name || !currency) return;
  await runMutation(e.submitter, async () => {
    try {
      const data = await updateTrip(state.slug, { name, currency, trackPayments });
      setTripState(data);
      delete formEditTrip.dataset.dirty;
      renderApp();
      const saved = $('edit-trip-saved');
      saved.hidden = false;
      setTimeout(() => { saved.hidden = true; }, 2000);
    } catch (err) {
      reportError(err.message);
    }
  });
});

$('btn-reset-trip').addEventListener('click', () => {
  $('reset-confirm-panel').hidden = false;
  $('btn-reset-trip').hidden = true;
});

$('btn-reset-cancel').addEventListener('click', () => {
  $('reset-confirm-panel').hidden = true;
  $('btn-reset-trip').hidden = false;
});

$('btn-reset-confirm').addEventListener('click', async (e) => {
  await runMutation(e.currentTarget, async () => {
    try {
      await resetTrip(state.slug);
      $('reset-confirm-panel').hidden = true;
      $('btn-reset-trip').hidden = false;
      await refreshTrip();
    } catch (err) {
      reportError(err.message);
    }
  });
});

// ---------- receipt viewer ----------

function openReceiptViewer(expense) {
  const url = receiptUrl(state.slug, expense.id, expense.receipt_version);
  $('receipt-viewer-title').textContent = t('receipt.title', { desc: expense.description });
  $('receipt-viewer-img').alt = t('receipt.alt', { desc: expense.description });
  $('receipt-viewer-img').src = url;
  $('receipt-viewer-open').href = url;
  if (typeof receiptViewer.showModal === 'function') receiptViewer.showModal();
  else window.open(url, '_blank', 'noopener');
}

$('btn-receipt-viewer-close').addEventListener('click', () => receiptViewer.close());
receiptViewer.addEventListener('close', () => $('receipt-viewer-img').removeAttribute('src'));

// ---------- dialogs: close buttons and backdrop taps ----------

document.querySelectorAll('[data-close-sheet]').forEach((btn) => {
  btn.addEventListener('click', () => closeDialog(btn.closest('dialog')));
});

[sheetExpense, sheetIdentity, sheetInvite, receiptViewer].forEach((dialog) => {
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) closeDialog(dialog);
  });
});

$('status-banner-dismiss').addEventListener('click', dismissError);

// ---------- background refresh ----------

const SYNC_DEBOUNCE_MS = 2000;
let lastSyncAt = 0;

function anySheetOpen() {
  return sheetExpense.open || sheetIdentity.open;
}

async function silentRefresh() {
  if (!state.slug || anySheetOpen()) return;
  const now = Date.now();
  if (now - lastSyncAt < SYNC_DEBOUNCE_MS) return;
  lastSyncAt = now;
  if (state.trip) await refreshTrip();
  else await loadInitialTrip(state.slug);
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) void silentRefresh();
});
window.addEventListener('focus', () => void silentRefresh());

// ---------- install ----------

async function handleInstall(hintEl) {
  const result = await promptInstall();
  if (result === 'ios') {
    hintEl.textContent = t('install.ios');
    hintEl.hidden = false;
  } else if (result === 'unavailable') {
    hintEl.textContent = t('install.unavailable');
    hintEl.hidden = false;
  } else {
    hintEl.hidden = true;
  }
}

if (!isStandalone()) {
  $('btn-install-start').hidden = false;
  $('btn-install-settings').hidden = false;
}
$('btn-install-start').addEventListener('click', () => handleInstall($('install-start-hint')));
$('btn-install-settings').addEventListener('click', () => handleInstall($('install-settings-hint')));

boot();
initInstallBanner();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}
