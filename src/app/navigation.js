export const topNavigation = [
  { label: 'Events', key: 'marketplace' },
  { label: 'Categories', key: 'categories' },
  { label: 'Top Sellers', key: 'sellers' },
  { label: 'Sell', key: 'sell' },
  { label: 'My Tickets', key: 'stubs' },
];

export const accountNavigation = [
  { label: 'My Tickets', id: 'tickets' },
  { label: 'My Listings', id: 'listings' },
  { label: 'Selling Dashboard', id: 'dashboard' },
  { label: 'My Profile', id: 'profile' },
  { label: 'Settings', id: 'settings' },
  { label: 'Help & Support', id: 'support' },
  { label: 'Rate Experience', id: 'review' },
];

export function activeNavigationKey(activeTab = '') {
  return activeTab === 'events' || activeTab === 'matches' ? 'marketplace' : activeTab.toLowerCase();
}
