// Loads marketplace data from the backend into the shared in-memory arrays that
// the pages already read (src/data/*.js). The arrays are updated in place, so
// every existing component sees database data without being rewritten.
// If the server cannot be reached, the bundled prototype data stays in place.
import { prototypeEvents } from '../data/events';
import { prototypeSellers } from '../data/sellers';
import { prototypeListings } from '../data/matchDetails';
import { eventsApi, sellersApi } from './client';

export const catalogState = { source: 'prototype', error: '' };

function replaceContents(target, next) {
  target.splice(0, target.length, ...next);
}

export async function loadCatalog() {
  try {
    const [{ events }, { sellers }] = await Promise.all([eventsApi.list(), sellersApi.list()]);
    replaceContents(prototypeEvents, events);
    replaceContents(prototypeSellers, sellers);
    catalogState.source = 'api';
    catalogState.error = '';
  } catch (error) {
    catalogState.source = 'prototype';
    catalogState.error = error.message;
    console.warn('[TixHub] Using bundled prototype data:', error.message);
  }
  return catalogState;
}

export async function refreshSellers() {
  if (catalogState.source !== 'api') return;
  try {
    const { sellers } = await sellersApi.list();
    replaceContents(prototypeSellers, sellers);
  } catch {
    // keep the last loaded sellers
  }
}

export async function loadEventListings(eventId) {
  if (catalogState.source !== 'api') return prototypeListings;
  const { listings } = await eventsApi.listings(eventId);
  replaceContents(prototypeListings, listings);
  return prototypeListings;
}

export function isApiMode() {
  return catalogState.source === 'api';
}
