export const prototypeMatch = {
  id: 'RF-JW-1024',
  competition: 'Prototype Saudi Matchday',
  home: 'Riyadh Falcons',
  away: 'Jeddah Waves',
  title: 'Riyadh Falcons vs Jeddah Waves',
  date: 'Saturday, 24 October',
  kickoff: '20:30',
  venue: 'Kingdom Arena, Riyadh',
  demand: 'High',
  verifiedListings: 126,
  marketRange: 'SAR 505-580',
};

export const stadiumSections = [
  { id: 'N1', stand: 'North', label: 'N1', availability: 'available', position: 'left-[37%] top-[10%]' },
  { id: 'N2', stand: 'North', label: 'N2', availability: 'limited', position: 'left-[49%] top-[8%]' },
  { id: 'N3', stand: 'North', label: 'N3', availability: 'available', position: 'left-[61%] top-[10%]' },
  { id: 'E1', stand: 'East', label: 'E1', availability: 'available', position: 'right-[10%] top-[34%]' },
  { id: 'E2', stand: 'East', label: 'E2', availability: 'limited', position: 'right-[8%] top-[50%]' },
  { id: 'E3', stand: 'East', label: 'E3', availability: 'available', position: 'right-[12%] top-[66%]' },
  { id: 'S1', stand: 'South', label: 'S1', availability: 'available', position: 'left-[37%] bottom-[10%]' },
  { id: 'S2', stand: 'South', label: 'S2', availability: 'limited', position: 'left-[49%] bottom-[8%]' },
  { id: 'S3', stand: 'South', label: 'S3', availability: 'available', position: 'left-[61%] bottom-[10%]' },
  { id: 'W1', stand: 'West', label: 'W1', availability: 'available', position: 'left-[10%] top-[34%]' },
  { id: 'W2', stand: 'West', label: 'W2', availability: 'limited', position: 'left-[8%] top-[50%]' },
  { id: 'W3', stand: 'West', label: 'W3', availability: 'available', position: 'left-[12%] top-[66%]' },
];

export const prototypeListings = [
  {
    id: 'SM-112-G-18',
    stand: 'North',
    section: 'N1',
    row: 'G',
    seats: '18-19',
    quantity: 2,
    view: 'Lower sideline',
    viewScore: 91,
    transferType: 'Instant mobile transfer',
    sellerId: 'seller-ar',
    sellerInitials: 'AR',
    identityVerified: true,
    trustScore: 98,
    completedTransfers: 184,
    price: 540,
    fee: 32,
    buyerProtection: true,
    label: 'BEST VALUE',
  },
  {
    id: 'SM-112-J-06',
    stand: 'North',
    section: 'N1',
    row: 'J',
    seats: '06-07',
    quantity: 2,
    view: 'Balanced pitch view',
    viewScore: 86,
    transferType: 'Mobile transfer',
    sellerId: 'seller-nm',
    sellerInitials: 'NM',
    identityVerified: true,
    trustScore: 94,
    completedTransfers: 91,
    price: 525,
    fee: 31,
    buyerProtection: true,
    label: '',
  },
  {
    id: 'SM-210-C-11',
    stand: 'North',
    section: 'N2',
    row: 'C',
    seats: '11-12',
    quantity: 2,
    view: 'Premium central',
    viewScore: 96,
    transferType: 'Instant mobile transfer',
    sellerId: 'seller-ks',
    sellerInitials: 'KS',
    identityVerified: true,
    trustScore: 99,
    completedTransfers: 242,
    price: 580,
    fee: 35,
    buyerProtection: true,
    label: 'GREAT VIEW',
  },
  {
    id: 'SM-301-L-02',
    stand: 'East',
    section: 'E1',
    row: 'L',
    seats: '02-03',
    quantity: 2,
    view: 'Upper sideline',
    viewScore: 78,
    transferType: 'Seller confirms transfer',
    sellerId: 'seller-fh',
    sellerInitials: 'FH',
    identityVerified: true,
    trustScore: 89,
    completedTransfers: 64,
    price: 505,
    fee: 30,
    buyerProtection: true,
    label: 'LOWEST PRICE',
  },
  {
    id: 'SM-318-D-14',
    stand: 'East',
    section: 'E2',
    row: 'D',
    seats: '14-17',
    quantity: 4,
    view: 'Corner attacking end',
    viewScore: 74,
    transferType: 'Mobile transfer',
    sellerId: 'seller-ma',
    sellerInitials: 'MA',
    identityVerified: true,
    trustScore: 92,
    completedTransfers: 117,
    price: 515,
    fee: 31,
    buyerProtection: true,
    label: '',
  },
  {
    id: 'SM-118-B-08',
    stand: 'West',
    section: 'W1',
    row: 'B',
    seats: '08-09',
    quantity: 2,
    view: 'Close touchline',
    viewScore: 93,
    transferType: 'Instant mobile transfer',
    sellerId: 'seller-ya',
    sellerInitials: 'YA',
    identityVerified: true,
    trustScore: 96,
    completedTransfers: 156,
    price: 560,
    fee: 34,
    buyerProtection: true,
    label: 'GREAT VIEW',
  },
  {
    id: 'SM-425-Q-21',
    stand: 'South',
    section: 'S2',
    row: 'Q',
    seats: '21-22',
    quantity: 2,
    view: 'Upper end view',
    viewScore: 69,
    transferType: 'Seller confirms transfer',
    sellerId: 'seller-bi',
    sellerInitials: 'BI',
    identityVerified: true,
    trustScore: 87,
    completedTransfers: 48,
    price: 510,
    fee: 30,
    buyerProtection: true,
    label: '',
  },
];

const sellerProfiles = {

  'seller-ar': {
    sellerId: 'seller-ar',
    isFound: true,
    name: 'Tariq A.',
    initials: 'AR',
    identityVerified: true,
    trustScore: 98,
    completedTransfers: 184,
    memberSince: 'March 2024',
    rating: 4.95,
    bio: 'Verified resale partner specializing in prime sideline and lower bowl tickets across Saudi Arabia live events.',
    reviews: [
      { id: 1, reference: 'TXH-CONF-4921-X', rating: 5, comment: 'Instant mobile transfer within 3 minutes of purchase. Verified ticket worked smoothly at gate.', timeAgo: '2 days ago' },
      { id: 2, reference: 'TXH-CONF-8832-L', rating: 5, comment: 'Great seller communication and transparent price breakdown.', timeAgo: '1 week ago' },
      { id: 3, reference: 'TXH-CONF-1109-A', rating: 5, comment: 'Accurate seat location and genuine ticket guarantee.', timeAgo: '3 weeks ago' }
    ],
    activeListings: [
      { id: 'SM-112-G-18', eventId: 'RF-JW-1024', category: 'Football', title: 'Riyadh Falcons vs Jeddah Waves', venue: 'Kingdom Arena, Riyadh · North Stand N1', price: 'SAR 540' },
      { id: 'SV-204-B-05', eventId: 'SV-RANEEM-2026', category: 'Concert', title: 'Sound Valley Live: Raneem', venue: 'Riyadh Arena, Riyadh · Category A', price: 'SAR 390' }
    ]
  },
  'seller-nm': {
    sellerId: 'seller-nm',
    isFound: true,
    name: 'Noura M.',
    initials: 'NM',
    identityVerified: true,
    trustScore: 94,
    completedTransfers: 91,
    memberSince: 'June 2024',
    rating: 4.88,
    bio: 'Frequent concertgoer and verified ticket owner offering fair-value primary resale seats.',
    reviews: [
      { id: 1, reference: 'TXH-CONF-7712-B', rating: 5, comment: 'Fast transfer and exactly as described.', timeAgo: '5 days ago' }
    ],
    activeListings: [
      { id: 'SM-112-J-06', eventId: 'RF-JW-1024', category: 'Football', title: 'Riyadh Falcons vs Jeddah Waves', venue: 'Kingdom Arena, Riyadh · North Stand N1', price: 'SAR 525' }
    ]
  },
  'seller-ks': {
    sellerId: 'seller-ks',
    isFound: true,
    name: 'Khaled S.',
    initials: 'KS',
    identityVerified: true,
    trustScore: 99,
    completedTransfers: 242,
    memberSince: 'January 2024',
    rating: 4.98,
    bio: 'Top-rated verified seller with 100% transfer success record across 240+ completed orders.',
    reviews: [
      { id: 1, reference: 'TXH-CONF-9021-M', rating: 5, comment: 'Excellent seller. Immediate ticket dispatch.', timeAgo: 'Yesterday' }
    ],
    activeListings: [
      { id: 'SM-210-C-11', eventId: 'RF-JW-1024', category: 'Football', title: 'Riyadh Falcons vs Jeddah Waves', venue: 'Kingdom Arena, Riyadh · North Stand N2', price: 'SAR 580' }
    ]
  }
};

export function getSellerProfileById(sellerId) {
  if (!sellerId) return sellerProfiles['seller-ar'];
  if (sellerProfiles[sellerId]) return sellerProfiles[sellerId];
  
  // Find from prototype listings if available
  const listing = prototypeListings.find((item) => item.sellerId === sellerId);
  if (listing) {
    return {
      sellerId,
      isFound: true,
      name: `Seller ${listing.sellerInitials}`,
      initials: listing.sellerInitials,
      identityVerified: listing.identityVerified,
      trustScore: listing.trustScore || 95,
      completedTransfers: listing.completedTransfers || 50,
      memberSince: '2024',
      rating: 4.9,
      bio: 'Verified TixHub ticket seller.',
      reviews: [
        { id: 1, reference: 'TXH-CONF-9812-V', rating: 5, comment: 'Verified seller transfer successful.', timeAgo: '1 week ago' }
      ],
      activeListings: [
        { id: listing.id, eventId: 'RF-JW-1024', category: 'Live Event', title: 'Riyadh Falcons vs Jeddah Waves', venue: 'Kingdom Arena, Riyadh', price: `SAR ${listing.price}` }
      ]
    };
  }

  // Handle Unknown seller ID gracefully
  return {
    sellerId,
    isFound: false
  };
}


