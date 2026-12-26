import { rememberTrip } from './trips-history.js';

export const state = {
  slug: null,
  trip: null,
  members: [],
  expenses: [],
  view: 'summary', // summary | expenses | members | settings | breakdown
  breakdownMemberId: null,
  expenseFilter: 'all', // all | mine | involved
  loading: false,
  error: null,
};

export function setTripState(data) {
  state.trip = data.trip;
  state.members = data.members;
  state.expenses = data.expenses;
  rememberTrip({
    slug: data.trip.slug,
    joinCode: data.trip.join_code,
    name: data.trip.name,
    currency: data.trip.currency,
  });
}
