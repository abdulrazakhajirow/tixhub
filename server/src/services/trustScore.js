// Seller Trust Score (report objective 2).
//
// Trust Score (0-100) =
//     0.5 x Rating score      (average buyer rating / 5 x 100)
//   + 0.3 x Delivery score    (delivered orders / closed orders x 100)
//   + 0.2 x Experience score  (completed sales, capped at 100 sales = 100)
//
// "Closed orders" are orders that ended as delivered or cancelled.
// A seller with no reviews and no completed sales has no score yet
// (shown as "New seller", report limitation 2).

const WEIGHTS = { rating: 0.5, delivery: 0.3, experience: 0.2 };
const EXPERIENCE_TARGET = 100;
const NEUTRAL_RATING_SCORE = 70; // used when a seller has sales but no reviews yet

function trustBreakdown(profile) {
  const reviewCount = Number(profile.reviewCount) || 0;
  const completedSales = Number(profile.completedSales) || 0;
  const delivered = Number(profile.deliveredOrders) || 0;
  const closed = Number(profile.totalOrders) || 0;

  if (reviewCount === 0 && completedSales === 0) {
    return { score: null, isNewSeller: true, averageRating: null, ratingScore: null, deliveryScore: null, experienceScore: 0 };
  }

  const averageRating = reviewCount ? profile.ratingSum / reviewCount : null;
  const ratingScore = averageRating === null ? NEUTRAL_RATING_SCORE : (averageRating / 5) * 100;
  const deliveryScore = closed ? (delivered / closed) * 100 : 100;
  const experienceScore = Math.min(completedSales / EXPERIENCE_TARGET, 1) * 100;

  const score = Math.round(
    WEIGHTS.rating * ratingScore
    + WEIGHTS.delivery * deliveryScore
    + WEIGHTS.experience * experienceScore,
  );

  return {
    score,
    isNewSeller: false,
    averageRating: averageRating === null ? null : Math.round(averageRating * 10) / 10,
    ratingScore: Math.round(ratingScore),
    deliveryScore: Math.round(deliveryScore),
    experienceScore: Math.round(experienceScore),
    weights: WEIGHTS,
  };
}

function calculateTrustScore(profile) {
  return trustBreakdown(profile).score;
}

// Recalculate and save the score after an order or review changes.
async function refreshTrustScore(sellerProfile, options = {}) {
  sellerProfile.trustScore = calculateTrustScore(sellerProfile);
  await sellerProfile.save(options);
  return sellerProfile;
}

module.exports = { calculateTrustScore, trustBreakdown, refreshTrustScore, WEIGHTS };
