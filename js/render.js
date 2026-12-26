import { state } from './state.js';
import { computeSettlement, formatCents, shareOfExpense, splitExpenseCents } from './settlement.js';
import { loadTripsHistory } from './trips-history.js';
import { receiptUrl } from './api.js';
import { t, tn, joinNames, locale, applyStaticTranslations } from './i18n.js';
import { h, icon, avatar } from './dom.js';
import { CATEGORIES, normalizeCategory } from './categories.js';
import { getIdentity } from './identity.js';

const $ = (id) => document.getElementById(id);

const screenStart = $('screen-start');
const screenNotFound = $('screen-not-found');
const screenTrip = $('screen-trip');
const tripHeader = $('trip-header');
const tripMeta = $('trip-meta');

const VIEWS = ['summary', 'expenses', 'members', 'settings', 'breakdown'];

// ---------- helpers ----------

function money(cents) {
  return formatCents(cents, state.trip ? state.trip.currency : '');
}

function activeMembers(appState = state) {
  return appState.members.filter((m) => m.is_active);
}

function memberById(id, appState = state) {
  return appState.members.find((m) => m.id === id) || null;
}

/** The member this browser picked as "me" on this trip, or null. */
export function getMe(appState = state) {
  const id = getIdentity(appState.slug);
  if (typeof id !== 'number') return null;
  return memberById(id, appState);
}

/** Display name: "You" for me, the name otherwise, with a removed tag. */
function displayName(member, me, { removedTag = false } = {}) {
  if (!member) return '';
  if (me && member.id === me.id) return t('common.you');
  if (removedTag && member.is_active === false) return `${member.name} (${t('common.removed')})`;
  return member.name;
}

function personRef(id, name) {
  return memberById(id) || { id, name, is_active: true };
}

function settlement(appState = state) {
  return computeSettlement(appState.members, appState.expenses);
}

function dateKey(raw) {
  return raw ? String(raw).slice(0, 10) : '';
}

function localDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function dateLabel(key) {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (key === localDateKey(today)) return t('date.today');
  if (key === localDateKey(yesterday)) return t('date.yesterday');
  const [y, m, d] = key.split('-').map(Number);
  if (!y) return key;
  return new Date(y, m - 1, d).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'short' });
}

function sectionTitle(text, extra) {
  return h('div', { class: 'section-head' }, h('h2', { class: 'section-title' }, text), extra || null);
}

// ---------- banners ----------

export function showError(message) {
  $('status-banner-message').textContent = message;
  $('status-banner').hidden = false;
}

export function clearError() {
  $('status-banner-message').textContent = '';
  $('status-banner').hidden = true;
}

// ---------- app ----------

export function renderApp(appState = state) {
  applyStaticTranslations();
  const hasTrip = Boolean(appState.trip);
  const notFound = !hasTrip && Boolean(appState.slug) && !appState.loading;

  screenStart.classList.toggle('is-hidden', hasTrip || notFound);
  screenNotFound.classList.toggle('is-hidden', !notFound);
  screenTrip.classList.toggle('is-hidden', !hasTrip);

  if (!hasTrip && !notFound) renderTripsHistory();
  if (!hasTrip) return;

  renderTripHeader(appState);
  renderView(appState);
}

export function renderTripHeader(appState = state) {
  const { trip } = appState;
  $('trip-name-display').textContent = trip.name;
  $('trip-code-line').textContent = t('trip.code', { code: trip.join_code });

  const members = activeMembers(appState);
  const total = appState.expenses.reduce((sum, e) => sum + e.amount_cents, 0);
  const shown = members.slice(0, 5);
  const stack = h('span', { class: 'avatar-stack' }, shown.map((m) => avatar(m, { size: 'sm' })));
  if (members.length > shown.length) {
    stack.append(h('span', { class: 'avatar avatar-sm avatar-more', 'aria-hidden': 'true' }, `+${members.length - shown.length}`));
  }
  tripMeta.replaceChildren(
    members.length ? stack : null,
    h('span', { class: 'trip-meta-text' },
      h('span', null, tn('trip.people', members.length)),
      h('strong', { class: 'num' }, t('trip.total', { amount: money(total) }))
    )
  );
}

export function renderView(appState = state) {
  const view = VIEWS.includes(appState.view) ? appState.view : 'summary';
  for (const name of VIEWS) $(`view-${name}`).hidden = name !== view;

  const isBreakdown = view === 'breakdown';
  tripHeader.hidden = isBreakdown;
  tripMeta.hidden = isBreakdown || view === 'settings';

  document.querySelectorAll('#bottom-nav .nav-item').forEach((btn) => {
    const active = btn.dataset.view === view || (isBreakdown && btn.dataset.view === 'summary');
    btn.classList.toggle('is-active', active);
    if (active) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });

  if (view === 'summary') renderSummary(appState);
  else if (view === 'expenses') renderExpenses(appState);
  else if (view === 'members') renderMembers(appState);
  else if (view === 'settings') renderSettings(appState);
  else renderBreakdown(appState);
}

// ---------- start screen ----------

export function renderTripsHistory() {
  const trips = loadTripsHistory();
  $('trips-history-block').hidden = trips.length === 0;
  const rows = trips.map((trip) => {
    const name = trip.name || t('start.myTrip');
    return h('li', { class: 'list-row' },
      h('button', { type: 'button', class: 'list-row-main trips-history-open', dataset: { slug: trip.slug } },
        h('span', { class: 'trip-dot', 'aria-hidden': 'true' }, Array.from(name)[0]?.toUpperCase() || '?'),
        h('span', { class: 'list-row-text' },
          h('span', { class: 'list-row-title' }, name),
          h('span', { class: 'list-row-sub' }, trip.joinCode ? t('trip.code', { code: trip.joinCode }) : trip.currency)
        ),
        icon('chevron', 18)
      ),
      h('button', {
        type: 'button',
        class: 'icon-btn icon-btn-sm trips-history-remove',
        dataset: { slug: trip.slug },
        'aria-label': t('start.removeTrip', { name }),
      }, icon('close', 16))
    );
  });
  $('trips-history-list').replaceChildren(...rows);
}

// ---------- summary ----------

function emptyCard({ iconName, title, body, actionLabel, action }) {
  return h('div', { class: 'card empty-card' },
    h('span', { class: 'empty-icon' }, icon(iconName, 26)),
    h('h2', { class: 'empty-title' }, title),
    h('p', { class: 'empty-body' }, body),
    actionLabel ? h('button', { type: 'button', class: 'btn btn-primary', dataset: { action } }, actionLabel) : null
  );
}

function transferPair(fromMember, toMember, tone, size = 'md') {
  return h('span', { class: 'pair' },
    avatar(fromMember, { size }),
    h('span', { class: `pair-arrow tone-${tone}` }, icon('arrow', size === 'md' ? 18 : 15, 2.2)),
    avatar(toMember, { size })
  );
}

// Last bubble position per trip and person, so the bubble only glides when the
// balance actually changed (or on first view), not on every refresh.
const lastTilt = new Map();

/** The spirit level: bubble left when owing, right when getting back, centred when even. */
function levelBlock(tilt, key, tone) {
  const level = h('div', { class: 'level', 'aria-hidden': 'true' },
    h('span', { class: 'level-vial' },
      h('span', { class: 'level-ring' }),
      h('span', { class: 'level-ring' }),
      h('span', { class: 'level-bubble' })
    )
  );
  const prev = lastTilt.get(key);
  lastTilt.set(key, tilt);
  if (prev === tilt) {
    level.style.setProperty('--tilt', String(tilt));
  } else {
    level.style.setProperty('--tilt', String(prev ?? 0));
    requestAnimationFrame(() => requestAnimationFrame(() => level.style.setProperty('--tilt', String(tilt))));
  }
  return h('div', { class: 'hero-level' },
    level,
    h('div', { class: 'level-scale', 'aria-hidden': 'true' },
      h('span', { class: tone === 'owe' ? 'is-owe' : null }, t('level.owe')),
      h('span', { class: tone === 'zero' ? 'is-even' : null }, t('level.even')),
      h('span', { class: tone === 'get' ? 'is-get' : null }, t('level.get'))
    )
  );
}

function heroAmount(cents) {
  const text = money(cents);
  return h('span', { class: `hero-amount num${text.length > 10 ? ' is-long' : ''}` }, text);
}

function heroCard(appState, me, settle) {
  const tracking = appState.trip.track_payments;
  const bal = settle.balances.find((b) => b.id === me.id);
  const balance = bal ? bal.balanceCents : 0;
  const maxAbs = Math.max(0, ...settle.balances.map((b) => Math.abs(b.balanceCents)));
  const tilt = maxAbs ? Math.round((balance / maxAbs) * 1000) / 1000 : 0;
  const levelKey = `${appState.slug}:${me.id}`;
  const label = h('div', { class: 'hero-who' }, avatar(me, { size: 'sm' }), h('span', null, t('hero.youAre', { name: me.name })));
  const whyBtn = (grow) => h('button', { type: 'button', class: `btn btn-secondary${grow ? ' btn-grow' : ''}`, dataset: { action: 'why', memberId: me.id } }, icon('info', 18), t('hero.why'));

  if (balance < 0) {
    const paid = tracking && me.has_paid;
    const mine = settle.transfers.filter((tr) => tr.fromId === me.id);
    const rows = mine.map((tr) => h('li', { class: 'hero-row' },
      avatar(personRef(tr.toId, tr.to)),
      h('span', { class: 'hero-row-text' },
        h('span', { class: 'hero-row-title' }, t('hero.payTo', { name: tr.to })),
        h('span', { class: 'hero-row-sub' }, t('hero.payToSub'))
      ),
      h('span', { class: 'hero-row-amount num' }, money(tr.amountCents))
    ));
    const paidBtn = tracking
      ? (paid
        ? h('button', { type: 'button', class: 'btn btn-secondary btn-grow', dataset: { action: 'mark-paid', memberId: me.id, paid: '0' } }, t('hero.undo'))
        : h('button', { type: 'button', class: 'btn btn-primary btn-grow', dataset: { action: 'mark-paid', memberId: me.id, paid: '1' } }, icon('check', 18, 2.4), t('hero.markPaid')))
      : null;
    return h('section', { class: `hero hero-owe${paid ? ' is-paid' : ''}`, 'aria-label': t('hero.label') },
      label,
      h('div', { class: 'hero-amount-block' },
        h('span', { class: 'hero-caption' }, t('hero.owe')),
        heroAmount(-balance)
      ),
      levelBlock(tilt, levelKey, 'owe'),
      rows.length ? h('ul', { class: 'list-card hero-rows' }, rows) : null,
      paid ? h('p', { class: 'hero-paid-note' }, icon('check', 18, 2.6), t('hero.paidNote')) : null,
      h('div', { class: 'hero-actions' }, paidBtn, whyBtn(!paidBtn))
    );
  }

  if (balance > 0) {
    const incoming = settle.transfers.filter((tr) => tr.toId === me.id);
    const rows = incoming.map((tr) => {
      const done = tracking && tr.fromHasPaid;
      return h('li', { class: `hero-row${done ? ' is-done' : ''}` },
        avatar(personRef(tr.fromId, tr.from)),
        h('span', { class: 'hero-row-text' },
          h('span', { class: 'hero-row-title' }, t('hero.from', { name: tr.from })),
          h('span', { class: 'hero-row-sub' }, done ? t('transfers.done') : t('hero.fromSub', { name: tr.from }))
        ),
        h('span', { class: 'hero-row-amount num' }, money(tr.amountCents))
      );
    });
    return h('section', { class: 'hero hero-get', 'aria-label': t('hero.label') },
      label,
      h('div', { class: 'hero-amount-block' },
        h('span', { class: 'hero-caption' }, t('hero.getBack')),
        heroAmount(balance)
      ),
      levelBlock(tilt, levelKey, 'get'),
      rows.length ? h('ul', { class: 'list-card hero-rows' }, rows) : null,
      h('div', { class: 'hero-actions' }, whyBtn(true))
    );
  }

  return h('section', { class: 'hero hero-settled', 'aria-label': t('hero.label') },
    label,
    h('div', { class: 'hero-amount-block' },
      h('span', { class: 'hero-amount hero-amount-sm' }, t('hero.settled')),
      h('span', { class: 'hero-caption' }, t('hero.settledBody'))
    ),
    levelBlock(0, levelKey, 'zero'),
    h('div', { class: 'hero-actions' }, whyBtn(true))
  );
}

function transfersSection(appState, me, settle) {
  const tracking = appState.trip.track_payments;
  const transfers = settle.transfers;

  if (transfers.length === 0) {
    return h('section', { class: 'section' },
      sectionTitle(t('transfers.title')),
      h('div', { class: 'card all-settled' }, h('span', { class: 'all-settled-icon' }, icon('check', 22, 2.6)), h('p', null, t('transfers.none')))
    );
  }

  const doneCount = transfers.filter((tr) => tr.fromHasPaid).length;
  const progress = tracking
    ? h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(transfers.length), 'aria-valuenow': String(doneCount), 'aria-label': t('transfers.progress', { done: doneCount, total: transfers.length }) },
      transfers.map((_, i) => h('span', { class: i < doneCount ? 'is-done' : '' })))
    : null;

  // Done transfers sink to the bottom; mine float to the top.
  const ordered = [...transfers].sort((a, b) => {
    const da = tracking && a.fromHasPaid ? 1 : 0;
    const db = tracking && b.fromHasPaid ? 1 : 0;
    if (da !== db) return da - db;
    const ma = me && (a.fromId === me.id || a.toId === me.id) ? 0 : 1;
    const mb = me && (b.fromId === me.id || b.toId === me.id) ? 0 : 1;
    return ma - mb;
  });

  const rows = ordered.map((tr) => {
    const done = tracking && tr.fromHasPaid;
    const iPay = me && tr.fromId === me.id;
    const paysMe = me && tr.toId === me.id;
    const title = iPay ? t('transfers.rowYouPay', { to: tr.to })
      : paysMe ? t('transfers.rowPaysYou', { from: tr.from })
        : t('transfers.row', { from: tr.from, to: tr.to });
    let status = null;
    if (done) status = h('span', { class: 'row-status is-done' }, icon('check', 14, 2.6), t('transfers.done'));
    else if (iPay) status = h('span', { class: 'row-status tone-owe' }, t('transfers.yourTurn'));
    else if (tracking) status = h('span', { class: 'row-status' }, t('transfers.pending'));

    const toggle = tracking
      ? h('button', {
        type: 'button',
        class: `tick-btn${done ? ' is-on' : ''}`,
        'aria-pressed': String(done),
        'aria-label': done ? t('transfers.unmark', { from: tr.from }) : t('transfers.mark', { from: tr.from }),
        dataset: { action: 'mark-paid', memberId: tr.fromId, paid: done ? '0' : '1' },
      }, icon('check', 18, 2.6))
      : null;

    return h('li', { class: `transfer-row${done ? ' is-done' : ''}${iPay && !done ? ' is-mine' : ''}` },
      transferPair(personRef(tr.fromId, tr.from), personRef(tr.toId, tr.to), iPay ? 'owe' : 'muted', 'sm'),
      h('span', { class: 'transfer-text' },
        h('span', { class: 'transfer-title' }, title),
        status
      ),
      h('span', { class: 'transfer-amount num' }, money(tr.amountCents)),
      toggle
    );
  });

  return h('section', { class: 'section' },
    sectionTitle(t('transfers.title'), tracking ? h('span', { class: 'section-meta' }, t('transfers.progress', { done: doneCount, total: transfers.length })) : null),
    progress,
    h('ul', { class: 'list-card' }, rows),
    h('p', { class: 'hint' }, t('transfers.note'))
  );
}

function balancesSection(appState, me, settle) {
  const balances = settle.balances;
  const max = Math.max(1, ...balances.map((b) => Math.abs(b.balanceCents)));
  const sorted = [...balances].sort((a, b) => b.balanceCents - a.balanceCents);

  const rows = sorted.map((b) => {
    const member = personRef(b.id, b.name);
    const pct = `${Math.round((Math.abs(b.balanceCents) / max) * 100)}%`;
    const tone = b.balanceCents > 0 ? 'get' : b.balanceCents < 0 ? 'owe' : 'zero';
    const sign = b.balanceCents > 0 ? '+' : b.balanceCents < 0 ? '−' : '';
    const amountText = tone === 'zero' ? t('balances.settled') : `${sign}${money(Math.abs(b.balanceCents))}`;
    const leftBar = h('span', { class: 'bar-half bar-left' }, tone === 'owe' ? h('span', { class: 'bar bar-owe', style: `width:${pct}` }) : null);
    const rightBar = h('span', { class: 'bar-half bar-right' }, tone === 'get' ? h('span', { class: 'bar bar-get', style: `width:${pct}` }) : null);
    const name = displayName(member, me);
    return h('li', null,
      h('button', { type: 'button', class: 'balance-row', dataset: { action: 'why', memberId: b.id }, 'aria-label': `${name}: ${tone === 'owe' ? t('balances.pay') : tone === 'get' ? t('balances.receive') : ''} ${amountText}. ${t('balances.details', { name: member.name })}` },
        avatar(member, { size: 'sm' }),
        h('span', { class: `balance-name${me && b.id === me.id ? ' is-me' : ''}` }, name),
        h('span', { class: 'bars', 'aria-hidden': 'true' }, leftBar, h('span', { class: 'bar-zero' }), rightBar),
        h('span', { class: `balance-amount num tone-${tone}` }, amountText)
      )
    );
  });

  return h('section', { class: 'section' },
    sectionTitle(t('balances.title'), h('span', { class: 'legend' },
      h('span', { class: 'legend-item' }, h('span', { class: 'legend-swatch bar-get' }), t('balances.receive')),
      h('span', { class: 'legend-item' }, h('span', { class: 'legend-swatch bar-owe' }), t('balances.pay'))
    )),
    h('ul', { class: 'list-card balance-list' }, rows)
  );
}

export function renderSummary(appState = state) {
  const view = $('view-summary');
  const members = activeMembers(appState);
  const me = getMe(appState);
  const settle = settlement(appState);
  const parts = [];

  if (members.length === 0 && appState.expenses.length === 0) {
    parts.push(emptyCard({
      iconName: 'users',
      title: t('summary.noMembersTitle'),
      body: t('summary.noMembersBody'),
      actionLabel: t('summary.noMembersCta'),
      action: 'go-members',
    }));
    view.replaceChildren(...parts);
    return;
  }

  if (!me) {
    parts.push(h('div', { class: 'card who-card' },
      h('span', { class: 'empty-icon' }, icon('user', 24)),
      h('div', { class: 'who-text' },
        h('h2', { class: 'empty-title' }, t('summary.whoTitle')),
        h('p', { class: 'empty-body' }, t('summary.whoBody'))
      ),
      h('button', { type: 'button', class: 'btn btn-primary', dataset: { action: 'pick-identity' } }, t('summary.whoCta'))
    ));
  }

  if (appState.expenses.length === 0) {
    parts.push(emptyCard({
      iconName: 'receipt',
      title: t('hero.noExpensesTitle'),
      body: t('hero.noExpensesBody'),
      actionLabel: t('nav.add'),
      action: 'add-expense',
    }));
    view.replaceChildren(...parts);
    return;
  }

  if (me) parts.push(heroCard(appState, me, settle));
  parts.push(transfersSection(appState, me, settle));
  if (settle.balances.length) parts.push(balancesSection(appState, me, settle));
  view.replaceChildren(...parts);
}

// ---------- expenses ----------

function splitText(expense, appState, me) {
  const n = expense.participants.length;
  const active = activeMembers(appState);
  const ids = new Set(expense.participants.map((p) => p.id));
  if (n === 1) {
    const p = expense.participants[0];
    return t('expenses.splitOne', { name: me && p.id === me.id ? t('common.youObj') : p.name });
  }
  if (active.length > 1 && active.every((m) => ids.has(m.id)) && n === active.length) {
    return t('expenses.splitAll', { n });
  }
  return t('expenses.splitN', { n });
}

function expenseItem(expense, appState, me) {
  const category = normalizeCategory(expense.category);
  const payer = personRef(expense.paid_by_member_id, expense.paid_by_name);
  payer.is_active = expense.paid_by_active;
  const iPaid = me && expense.paid_by_member_id === me.id;
  const payerText = iPaid ? t('expenses.youPaid')
    : t('expenses.paidBy', { name: expense.paid_by_active ? expense.paid_by_name : `${expense.paid_by_name} (${t('common.removed')})` });

  let chip = null;
  if (me) {
    const myShare = shareOfExpense(expense, me.id);
    if (iPaid && expense.amount_cents - myShare > 0) {
      chip = h('span', { class: 'chip chip-get num' }, t('expenses.owedToYou', { amount: money(expense.amount_cents - myShare) }));
    } else if (!iPaid && myShare > 0) {
      chip = h('span', { class: 'chip chip-owe num' }, t('expenses.yourShare', { amount: money(myShare) }));
    } else if (!iPaid) {
      chip = h('span', { class: 'chip chip-muted' }, t('expenses.notInvolved'));
    }
  }

  const people = expense.participants.slice(0, 6);
  const stack = h('span', { class: 'avatar-stack avatar-stack-xs' }, people.map((p) => avatar(p, { size: 'xs' })));
  if (expense.participants.length > people.length) {
    stack.append(h('span', { class: 'avatar avatar-xs avatar-more' }, `+${expense.participants.length - people.length}`));
  }

  return h('li', { class: 'expense-item' },
    h('span', { class: `cat-tile cat-${category}` }, icon(category, 22)),
    h('div', { class: 'expense-body' },
      h('div', { class: 'expense-top' },
        h('button', {
          type: 'button',
          class: 'expense-open',
          dataset: { action: 'open-expense', expenseId: expense.id },
          'aria-label': t('expenses.edit', { desc: expense.description }),
        }, h('span', { class: 'expense-title' }, expense.description)),
        h('span', { class: 'expense-amount num' }, money(expense.amount_cents))
      ),
      h('span', { class: 'expense-sub' }, h('strong', null, payerText), `, ${splitText(expense, appState, me)}`),
      h('div', { class: 'expense-foot' },
        stack,
        expense.has_receipt
          ? h('button', { type: 'button', class: 'receipt-chip', dataset: { action: 'view-receipt', expenseId: expense.id }, 'aria-label': t('expenses.viewReceipt', { desc: expense.description }) }, icon('receipt', 14, 2.2), t('expenses.receipt'))
          : null,
        h('span', { class: 'spacer' }),
        chip
      )
    )
  );
}

export function renderExpenses(appState = state) {
  const view = $('view-expenses');
  const me = getMe(appState);
  const all = appState.expenses;
  const total = all.reduce((sum, e) => sum + e.amount_cents, 0);
  const parts = [];

  parts.push(h('div', { class: 'view-head' },
    h('h2', { class: 'view-title' }, t('expenses.title')),
    h('span', { class: 'view-head-meta' }, h('span', null, tn('expenses.count', all.length)), h('strong', { class: 'num' }, money(total)))
  ));

  let filter = appState.expenseFilter || 'all';
  if (!me) filter = 'all';

  if (me && all.length) {
    const myPaid = all.filter((e) => e.paid_by_member_id === me.id).reduce((s, e) => s + e.amount_cents, 0);
    const myShare = all.reduce((s, e) => s + shareOfExpense(e, me.id), 0);
    parts.push(h('div', { class: 'stat-grid' },
      h('div', { class: 'stat' }, h('span', { class: 'stat-label' }, t('expenses.myPaid')), h('span', { class: 'stat-value num' }, money(myPaid))),
      h('div', { class: 'stat' }, h('span', { class: 'stat-label' }, t('expenses.myShare')), h('span', { class: 'stat-value num' }, money(myShare)))
    ));
    parts.push(h('div', { class: 'filter-row', role: 'group', 'aria-label': t('filter.label') },
      ['all', 'mine', 'involved'].map((key) => h('button', {
        type: 'button',
        class: `filter-chip${filter === key ? ' is-active' : ''}`,
        'aria-pressed': String(filter === key),
        dataset: { action: 'filter', filter: key },
      }, t(`filter.${key}`)))
    ));
  }

  const list = all.filter((e) => {
    if (filter === 'mine') return e.paid_by_member_id === me.id;
    if (filter === 'involved') return e.paid_by_member_id === me.id || e.participants.some((p) => p.id === me.id);
    return true;
  });

  if (all.length === 0) {
    parts.push(h('p', { class: 'empty-note' }, t('expenses.empty')));
  } else if (list.length === 0) {
    parts.push(h('p', { class: 'empty-note' }, t('expenses.emptyFilter')));
  }

  const groups = new Map();
  for (const e of list) {
    const key = dateKey(e.created_at);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(e);
  }
  for (const [key, items] of groups) {
    parts.push(h('section', { class: 'date-group' },
      h('h3', { class: 'date-label' }, dateLabel(key)),
      h('ul', { class: 'list-card' }, items.map((e) => expenseItem(e, appState, me)))
    ));
  }

  view.replaceChildren(...parts);
}

// ---------- members ----------

let confirmingMemberId = null;

export function setConfirmingMember(id) {
  confirmingMemberId = id;
}

export function renderMembers(appState = state) {
  const me = getMe(appState);
  const settle = settlement(appState);
  const balanceById = new Map(settle.balances.map((b) => [b.id, b.balanceCents]));
  const active = activeMembers(appState);

  const balanceText = (id) => {
    const cents = balanceById.get(id) || 0;
    if (cents > 0) return h('span', { class: 'member-balance tone-get num' }, `+${money(cents)}`);
    if (cents < 0) return h('span', { class: 'member-balance tone-owe num' }, `−${money(-cents)}`);
    return h('span', { class: 'member-balance tone-zero' }, t('balances.settled'));
  };

  const rows = active.map((m) => {
    const isMe = me && me.id === m.id;
    if (confirmingMemberId === m.id) {
      return h('li', { class: 'list-row member-row is-confirming' },
        avatar(m),
        h('span', { class: 'list-row-text' }, h('span', { class: 'list-row-title' }, t('members.confirmRemove', { name: m.name }))),
        h('button', { type: 'button', class: 'btn btn-danger btn-sm', dataset: { action: 'remove-member-confirm', memberId: m.id } }, t('members.removeYes')),
        h('button', { type: 'button', class: 'btn btn-secondary btn-sm', dataset: { action: 'remove-member-cancel' } }, t('common.cancel'))
      );
    }
    return h('li', { class: 'list-row member-row' },
      h('button', { type: 'button', class: 'list-row-main', dataset: { action: 'why', memberId: m.id }, 'aria-label': t('balances.details', { name: m.name }) },
        avatar(m),
        h('span', { class: 'list-row-text' },
          h('span', { class: 'list-row-title' }, m.name, isMe ? h('span', { class: 'you-tag' }, t('common.you')) : null)
        ),
        balanceText(m.id)
      ),
      h('button', { type: 'button', class: 'icon-btn icon-btn-sm', dataset: { action: 'remove-member', memberId: m.id }, 'aria-label': t('members.remove', { name: m.name }) }, icon('trash', 18))
    );
  });
  $('member-list').replaceChildren(...rows);
  $('member-list').hidden = active.length === 0;
  $('member-list-empty').hidden = active.length > 0;

  const removed = settle.balances.filter((b) => !b.active);
  $('removed-members-block').hidden = removed.length === 0;
  $('removed-member-list').replaceChildren(...removed.map((b) => {
    const m = personRef(b.id, b.name);
    return h('li', { class: 'list-row member-row' },
      h('button', { type: 'button', class: 'list-row-main', dataset: { action: 'why', memberId: b.id }, 'aria-label': t('balances.details', { name: b.name }) },
        avatar(m),
        h('span', { class: 'list-row-text' }, h('span', { class: 'list-row-title is-removed' }, b.name)),
        balanceText(b.id)
      )
    );
  }));
}

// ---------- settings ----------

export function renderSettings(appState = state, { force = false } = {}) {
  const me = getMe(appState);
  $('settings-identity-name').textContent = me ? me.name : t('settings.meNone');
  const form = $('form-edit-trip');
  if (force || form.dataset.dirty !== '1') {
    $('input-edit-trip-name').value = appState.trip.name;
    $('input-edit-trip-currency').value = appState.trip.currency;
    $('input-edit-trip-track-payments').checked = appState.trip.track_payments;
    delete form.dataset.dirty;
  }
}

// ---------- breakdown ----------

export function renderBreakdown(appState = state) {
  const view = $('view-breakdown');
  const me = getMe(appState);
  const memberId = appState.breakdownMemberId;
  const settle = settlement(appState);
  const bal = settle.balances.find((b) => b.id === memberId);
  const member = memberById(memberId, appState) || (bal ? { id: bal.id, name: bal.name, is_active: bal.active } : null);
  if (!member) {
    view.replaceChildren(h('p', { class: 'empty-note' }, '—'));
    return;
  }
  const isMe = me && me.id === member.id;
  const paidCents = bal ? bal.paidCents : 0;
  const owedCents = bal ? bal.owedCents : 0;
  const balance = paidCents - owedCents;

  const head = h('div', { class: 'subpage-head' },
    h('button', { type: 'button', class: 'icon-btn', dataset: { action: 'back' }, 'aria-label': t('common.back') }, icon('back', 22, 2.2)),
    h('h2', { class: 'subpage-title' }, isMe ? t('breakdown.titleYou') : t('breakdown.title', { name: member.name }))
  );

  const resultLabel = balance < 0 ? t('breakdown.resultOwe') : balance > 0 ? t('breakdown.resultGet') : t('breakdown.resultSettled');
  const tone = balance < 0 ? 'owe' : balance > 0 ? 'get' : 'zero';
  const calc = h('section', { class: 'card calc-card' },
    h('div', { class: 'calc-who' }, avatar(member), h('strong', null, isMe ? t('hero.youAre', { name: member.name }) : member.name)),
    h('div', { class: 'calc-line' }, h('span', null, t('breakdown.paidOut')), h('span', { class: 'num tone-get' }, money(paidCents))),
    h('div', { class: 'calc-line' }, h('span', null, t('breakdown.minusShare')), h('span', { class: 'num tone-owe' }, `− ${money(owedCents)}`)),
    h('div', { class: 'calc-rule', 'aria-hidden': 'true' }),
    h('div', { class: 'calc-line calc-total' }, h('span', null, resultLabel), h('span', { class: `num tone-${tone}` }, money(Math.abs(balance))))
  );

  const paidFor = appState.expenses.filter((e) => e.paid_by_member_id === member.id);
  const paidSection = h('section', { class: 'section' },
    sectionTitle(t('breakdown.paidFor')),
    paidFor.length
      ? h('ul', { class: 'list-card' }, paidFor.map((e) => h('li', { class: 'list-row' },
        h('span', { class: `cat-tile cat-tile-sm cat-${normalizeCategory(e.category)}` }, icon(normalizeCategory(e.category), 18)),
        h('span', { class: 'list-row-text' },
          h('span', { class: 'list-row-title' }, e.description),
          h('span', { class: 'list-row-sub' }, tn('breakdown.paidForSub', e.participants.length))
        ),
        h('span', { class: 'list-row-amount num' }, money(e.amount_cents))
      )))
      : h('p', { class: 'empty-note' }, t('breakdown.paidForEmpty'))
  );

  const shared = appState.expenses.filter((e) => e.participants.some((p) => p.id === member.id));
  const shareSection = h('section', { class: 'section' },
    sectionTitle(t('breakdown.shares')),
    shared.length
      ? h('ul', { class: 'list-card' }, shared.map((e) => {
        const payer = personRef(e.paid_by_member_id, e.paid_by_name);
        const payerName = me && payer.id === me.id ? t('common.you') : e.paid_by_name;
        return h('li', { class: 'list-row' },
          avatar(payer, { size: 'sm' }),
          h('span', { class: 'list-row-text' },
            h('span', { class: 'list-row-title' }, e.description),
            h('span', { class: 'list-row-sub num' }, t('breakdown.shareSub', { payer: payerName, total: money(e.amount_cents), n: e.participants.length }))
          ),
          h('span', { class: 'list-row-amount num' }, money(shareOfExpense(e, member.id)))
        );
      }))
      : h('p', { class: 'empty-note' }, t('breakdown.sharesEmpty'))
  );

  const related = settle.transfers.filter((tr) => tr.fromId === member.id || tr.toId === member.id);
  const conclusion = related.length
    ? h('section', { class: `conclusion tone-bg-${tone}` },
      h('span', { class: 'conclusion-title' }, t('breakdown.so')),
      h('ul', { class: 'conclusion-list' }, related.map((tr) => {
        const from = me && tr.fromId === me.id ? null : tr.from;
        const to = me && tr.toId === me.id ? null : tr.to;
        const text = from === null ? t('transfers.rowYouPay', { to: tr.to })
          : to === null ? t('transfers.rowPaysYou', { from: tr.from })
            : t('transfers.row', { from: tr.from, to: tr.to });
        return h('li', null, h('span', null, text), h('strong', { class: 'num' }, money(tr.amountCents)));
      })),
      h('p', { class: 'conclusion-why' }, t('breakdown.why'))
    )
    : null;

  view.replaceChildren(head, calc, conclusion, paidSection, shareSection);
}

// ---------- invite ----------

let qrCode = null;

export function renderShareInfo(appState = state) {
  const { trip } = appState;
  if (!trip) return;
  const shareLink = `${location.origin}${location.pathname}?trip=${encodeURIComponent(trip.slug)}`;
  $('input-share-link').value = shareLink;
  $('trip-code-display').textContent = trip.join_code;
  $('btn-native-share').hidden = typeof navigator.share !== 'function';

  if (typeof QRCode === 'undefined') return;
  if (!qrCode) {
    qrCode = new QRCode($('trip-qr-code'), {
      width: 132,
      height: 132,
      colorDark: '#1B2333',
      colorLight: '#FFFFFF',
      correctLevel: QRCode.CorrectLevel.M,
    });
  }
  qrCode.makeCode(shareLink);
}

// ---------- expense sheet ----------

function personOption({ member, me, type, name, checked }) {
  const input = h('input', { type, name, value: String(member.id), class: 'sr-only', checked: Boolean(checked) });
  return h('label', { class: 'person-option' },
    input,
    h('span', { class: 'person-avatar-wrap' }, avatar(member, { size: 'lg' }), h('span', { class: 'person-check', 'aria-hidden': 'true' }, icon('check', 11, 3.5))),
    h('span', { class: 'person-name' }, displayName(member, me)),
    type === 'checkbox' ? h('span', { class: 'person-share num', dataset: { shareFor: member.id } }) : null
  );
}

/** Fills the sheet for adding (expense = null) or editing an expense. */
export function fillExpenseSheet(expense, appState = state) {
  const me = getMe(appState);
  const members = activeMembers(appState);
  const isEdit = Boolean(expense);
  const sheet = $('sheet-expense');
  sheet.dataset.expenseId = isEdit ? String(expense.id) : '';
  delete sheet.dataset.removeReceipt;

  $('sheet-expense-title').textContent = isEdit ? t('sheet.editTitle') : t('sheet.addTitle');
  $('btn-save-expense').textContent = isEdit ? t('sheet.saveEdit') : t('sheet.saveAdd');
  $('sheet-currency').textContent = appState.trip.currency;
  $('input-amount').value = isEdit ? (expense.amount_cents / 100).toFixed(2) : '';
  $('input-desc').value = isEdit ? expense.description : '';

  const category = isEdit ? normalizeCategory(expense.category) : 'food';
  $('category-options').replaceChildren(...CATEGORIES.map((key) => h('label', { class: 'category-option' },
    h('input', { type: 'radio', name: 'category', value: key, class: 'sr-only', checked: key === category }),
    h('span', { class: `cat-chip cat-${key}` }, icon(key, 18), t(`cat.${key}`))
  )));

  const payerId = isEdit ? expense.paid_by_member_id : (me && me.is_active ? me.id : members[0]?.id);
  const payerIsActive = members.some((m) => m.id === payerId);
  // "Me" first, then everyone else in join order.
  const ordered = me ? [...members.filter((m) => m.id === me.id), ...members.filter((m) => m.id !== me.id)] : members;
  $('payer-options').replaceChildren(...ordered.map((m) => personOption({ member: m, me, type: 'radio', name: 'payer', checked: m.id === payerId })));

  const participantIds = isEdit ? new Set(expense.participants.map((p) => p.id)) : new Set(members.map((m) => m.id));
  $('split-options').replaceChildren(...ordered.map((m) => personOption({ member: m, me, type: 'checkbox', name: 'split', checked: participantIds.has(m.id) })));

  ['amount-error', 'desc-error', 'split-error'].forEach((id) => { $(id).hidden = true; });
  $('payer-error').hidden = !isEdit || payerIsActive;
  $('payer-error').textContent = isEdit && !payerIsActive ? t('sheet.removedPayer') : '';

  // Receipt
  $('input-receipt').value = '';
  $('receipt-removed-note').hidden = true;
  const hasReceipt = isEdit && expense.has_receipt;
  $('receipt-current').hidden = !hasReceipt;
  if (hasReceipt) {
    $('receipt-thumb').src = receiptUrl(appState.slug, expense.id, expense.receipt_version);
    $('receipt-thumb').alt = t('receipt.alt', { desc: expense.description });
  } else {
    $('receipt-thumb').removeAttribute('src');
  }
  updateReceiptPickerText();

  $('delete-expense-block').hidden = !isEdit;
  $('delete-confirm').hidden = true;
  $('btn-delete-expense').hidden = false;

  renderSplitPreview(appState);
}

export function updateReceiptPickerText() {
  const file = $('input-receipt').files[0];
  const hasCurrent = !$('receipt-current').hidden;
  $('receipt-picker-text').textContent = file ? `${t('sheet.receiptChosen')}: ${file.name}`
    : hasCurrent ? t('sheet.receiptReplace') : t('sheet.receipt');
  $('input-receipt').closest('.field').querySelector('.receipt-picker').classList.toggle('has-file', Boolean(file));
}

export function markReceiptRemoved() {
  $('sheet-expense').dataset.removeReceipt = '1';
  $('receipt-current').hidden = true;
  $('receipt-removed-note').hidden = false;
  updateReceiptPickerText();
}

export function parseAmount(raw) {
  const cleaned = String(raw).trim().replace(/\s/g, '').replace(/,(?=\d{1,2}$)/, '.').replace(/,/g, '');
  if (!/^\d+(\.\d{0,2})?$/.test(cleaned)) return NaN;
  return Number(cleaned);
}

/** Current selections in the sheet. */
export function readExpenseSheet() {
  const payerInput = document.querySelector('#payer-options input:checked');
  const categoryInput = document.querySelector('#category-options input:checked');
  return {
    amount: parseAmount($('input-amount').value),
    description: $('input-desc').value.trim(),
    category: categoryInput ? categoryInput.value : 'other',
    paidByMemberId: payerInput ? Number(payerInput.value) : null,
    participantIds: Array.from(document.querySelectorAll('#split-options input:checked')).map((i) => Number(i.value)),
  };
}

export function renderSplitPreview(appState = state) {
  const me = getMe(appState);
  const { amount, paidByMemberId, participantIds } = readExpenseSheet();
  const preview = $('split-preview');
  const cents = Number.isFinite(amount) ? Math.round(amount * 100) : 0;
  const shares = cents > 0 && participantIds.length ? splitExpenseCents(cents, participantIds) : new Map();

  document.querySelectorAll('#split-options [data-share-for]').forEach((el) => {
    const share = shares.get(Number(el.dataset.shareFor));
    el.textContent = share ? money(share) : '—';
  });

  const payer = memberById(paidByMemberId, appState);
  if (!cents || !payer || participantIds.length === 0) {
    preview.hidden = true;
    return;
  }
  const payerIsMe = me && payer.id === me.id;
  const others = participantIds.filter((id) => id !== payer.id).map((id) => memberById(id, appState)).filter(Boolean);
  if (others.length === 0) {
    preview.textContent = payerIsMe ? t('sheet.previewSelfYou', { total: money(cents) }) : t('sheet.previewSelf', { payer: payer.name, total: money(cents) });
  } else {
    const sortedOthers = me ? [...others.filter((m) => m.id === me.id), ...others.filter((m) => m.id !== me.id)] : others;
    const maxShare = Math.max(...others.map((m) => shares.get(m.id) || 0));
    preview.textContent = t('sheet.previewOwe', {
      payer: payerIsMe ? t('common.you') : payer.name,
      total: money(cents),
      names: joinNames(sortedOthers.map((m) => displayName(m, me))),
      to: payerIsMe ? t('common.youObj') : payer.name,
      share: money(maxShare),
    });
  }
  preview.hidden = false;
}

// ---------- identity sheet ----------

export function fillIdentitySheet(appState = state, preselectId = null) {
  const members = activeMembers(appState);
  const current = getMe(appState);
  const selected = preselectId ?? (current ? current.id : null);
  $('identity-trip-chip').textContent = `${appState.trip.name}, ${tn('trip.people', members.length)}`;
  $('identity-options').replaceChildren(...members.map((m) => h('label', { class: 'identity-option' },
    avatar(m, { size: 'lg' }),
    h('span', { class: 'identity-name' }, m.name),
    h('input', { type: 'radio', name: 'identity', value: String(m.id), checked: m.id === selected })
  )));
  $('identity-add-row').hidden = true;
  $('btn-identity-add-toggle').hidden = false;
  $('identity-error').hidden = true;
  updateIdentityContinue(appState);
}

export function updateIdentityContinue(appState = state) {
  const checked = document.querySelector('#identity-options input:checked');
  const member = checked ? memberById(Number(checked.value), appState) : null;
  const btn = $('btn-identity-continue');
  btn.textContent = member ? t('identity.continue', { name: member.name }) : t('identity.pickFirst');
  btn.disabled = !member;
}
