// backend/db.js
// In-memory mock database — no setup required

const accounts = {
  "user_sofia": {
  id: "user_sofia",
  name: "Sofia Pearson",
  email: "sps23@gmail.com",

  // Membership
  membershipTier: "peak",
  membershipTierLabel: "Peak",
  billingCycle: "annual",
  membershipPrice: 239,
  billingDate: "2027-05-15",
  tenureMonths: 2, // v1 was "tenure", with no unit: the agent read 2 as "two years"
  status: "active",
  deviceModel: "5.0",

  // Engagement
  lastLogin: "2026-04-07",
  avgDailyWearHours: 8,
  avgWorkoutsLoggedPerWeek: 1,
  journalEntriesPerWeek: 2,
  journalBehaviorsTracked: ["alcohol", "caffeine", "sleep mask"],
  streaks: {
    dayStreak: 5,
    greenRecoveryStreak: 0,
    sleepStreak: 8,
    strainStreak: 0,
  },
  inActiveTeam: true,
  primaryGoal: "sleep", // confirm this

  // Features
  featuresEngaged: [
    "sleep tracking",
    "sleep planner",
    "recovery score",
    "strain coach",
  ],
  featuresUnused: [
    "healthspan",
    "whoop_age",
    "stress_monitor",
    "womens_hormonal_insights",
    "behavioral_journal_insights",
    "advanced_labs",
  ],

  // Health trends
  avgRecoveryScore: 50,
  avgSleepScore: 78,
  avgStrainScore: 10,
  recoveryTrend: "stable",
  sleepTrend: "improving",
  strainTrend: "stable",

  // Retention context
  cancelReason: null,
  appliedOffer: null,
  previousCancelAttempt: false,
  escalated: false,
},
  "user_marcus": {
  id: "user_marcus",
  name: "Marcus Riley",
  email: "marcus.riley@gmail.com",

  // Membership
  membershipTier: "one",
  membershipTierLabel: "One",
  billingCycle: "annual",
  membershipPrice: 199,
  billingDate: "2027-06-10",
  tenureMonths: 3,
  status: "active",
  deviceModel: "5.0",

  // Engagement
  lastLogin: "2026-04-10",
  avgDailyWearHours: 20,
  avgWorkoutsLoggedPerWeek: 4,
  journalEntriesPerWeek: 4,
  journalBehaviorsTracked: ["caffeine", "protein", "stress", "sleep mask"],
  streaks: {
    dayStreak: 12,
    greenRecoveryStreak: 4,
    sleepStreak: 8,
    strainStreak: 2,
  },
  inActiveTeam: false,
  primaryGoal: "performance",

  // Features
  featuresEngaged: [
    "recovery score",
    "strain coach",
    "sleep tracking",
    "workout detection",
  ],
  featuresUnused: [
    "sleep planner",
    "behavioral_journal_insights",
    "strength trainer",
    "advanced_labs",
  ],

  // Health trends
  avgRecoveryScore: 62,
  avgSleepScore: 65,
  avgStrainScore: 14,
  recoveryTrend: "improving",
  sleepTrend: "stable",
  strainTrend: "improving",

  // Retention context
  cancelReason: null,
  appliedOffer: null,
  previousCancelAttempt: false,
  escalated: false,
},
  "user_jamie": {
  id: "user_jamie",
  name: "Jamie Okafor",
  email: "jamie.okafor@gmail.com",

  // Membership
  membershipTier: "life",
  membershipTierLabel: "Life",
  billingCycle: "annual",
  membershipPrice: 359,
  billingDate: "2027-05-25",
  tenureMonths: 27,
  status: "active",
  deviceModel: "MG",

  // Engagement
  lastLogin: "2026-04-11",
  avgDailyWearHours: 23,
  avgWorkoutsLoggedPerWeek: 6,
  journalEntriesPerWeek: 7,
  journalBehaviorsTracked: [
    "alcohol",
    "caffeine",
    "protein",
    "creatine",
    "magnesium",
    "hydration",
    "stress",
    "sauna",
    "red light therapy",
    "sleep mask",
    "meditation",
    "late meal",
  ],
  streaks: {
    dayStreak: 94,
    greenRecoveryStreak: 21,
    sleepStreak: 45,
    strainStreak: 18,
  },
  inActiveTeam: true,
  primaryGoal: "longevity",

  // Features
  featuresEngaged: [
    "recovery score",
    "strain coach",
    "sleep tracking",
    "sleep planner",
    "healthspan",
    "whoop_age",
    "stress_monitor",
    "strength trainer",
    "behavioral_journal_insights",
    "advanced_labs",
    "ecg",
    "blood_pressure_insights",
  ],
  featuresUnused: [],

  // Health trends
  avgRecoveryScore: 81,
  avgSleepScore: 85,
  avgStrainScore: 16,
  recoveryTrend: "improving",
  sleepTrend: "improving",
  strainTrend: "stable",

  // Retention context
  cancelReason: null,
  appliedOffer: null,
  previousCancelAttempt: false,
  escalated: false,
},
};

// What each tier includes. MOCK DATA for this project: check WHOOP's
// current plans before presenting any of this as real.
const TIER_FEATURES = {
  one: ["sleep tracking", "sleep planner", "recovery score", "strain coach", "stress_monitor", "behavioral_journal_insights", "womens_hormonal_insights"],
  peak: ["sleep tracking", "sleep planner", "recovery score", "strain coach", "stress_monitor", "behavioral_journal_insights", "womens_hormonal_insights", "healthspan", "whoop_age"],
  life: ["sleep tracking", "sleep planner", "recovery score", "strain coach", "stress_monitor", "behavioral_journal_insights", "womens_hormonal_insights", "healthspan", "whoop_age", "advanced_labs"],
};

const offers = {
  "user_sofia": [
    {
      id: "offer_pause_sofia",
      type: "pause",
      label: "Pause Membership 1 Month",
      description: "Take a one-month break. Your renewal date moves back one month, so you get that month free. Your data and streaks stay intact.",
      durationMonths: 1,
    },
    {
      id: "offer_downgrade_sofia",
      type: "downgrade",
      label: "Downgrade to One — $199/yr",
      description: "Switch to the One plan and pay $199 instead of $239 from your next renewal. See featuresKept and featuresLost for exactly what changes.",
      targetTier: "one",
      targetPrice: 199,
    },
    {
      id: "offer_coaching_sofia",
      type: "coaching_call",
      label: "Free Sleep Coaching Session",
      description: "A free 30-minute 1-on-1 with a Whoop coach to set up your sleep features and build a routine around your goal.",
    },
  ],

  "user_marcus": [
    {
      id: "offer_discount_marcus",
      type: "discount",
      label: "20% Off Your Next Renewal",
      // v2 said "20% off for 3 months", which saves an annual member nothing.
      description: "Stay on the One plan and pay $159 instead of $199 at your next annual renewal.",
      discountPercent: 20,
      durationMonths: 12,
    },
    {
      id: "offer_pause_marcus",
      type: "pause",
      label: "Pause Membership 1 Month",
      description: "Take a one-month break. Your renewal date moves back one month, so you get that month free. Your streak and data stay where they are.",
      durationMonths: 1,
    },
  ],

  "user_jamie": [
    {
      id: "offer_loyalty_jamie",
      type: "discount",
      label: "15% Loyalty Discount — 12 Months",
      description: "As a member for over 2 years, we'd like to offer 15% off your next annual renewal — $305/yr instead of $359/yr.",
      discountPercent: 15,
      durationMonths: 12,
    },
    {
      id: "offer_csm_jamie",
      type: "success_manager",
      label: "Dedicated Success Manager",
      description: "We'll assign you a dedicated Whoop success manager — a single point of contact for any questions, feature guidance, or issues.",
    },
  ],
};

function getAccount(userId) {
  const account = accounts[userId];
  if (!account) return null;
  // Computed, so it always matches the current tier.
  return { ...account, planFeatures: TIER_FEATURES[account.membershipTier] || [] };
}

function getAvailableOffers(userId) {
  const account = accounts[userId];
  return (offers[userId] || []).map((offer) => {
    if (offer.type !== "downgrade" || !account) return offer;
    const current = TIER_FEATURES[account.membershipTier] || [];
    const target = TIER_FEATURES[offer.targetTier] || [];
    return {
      ...offer,
      featuresKept: current.filter((f) => target.includes(f)),
      featuresLost: current.filter((f) => !target.includes(f)),
    };
  });
}

function addMonths(isoDate, months) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d.toISOString().split("T")[0];
}

function applyOffer(userId, offerId) {
  const account = accounts[userId];
  if (!account) return { success: false, message: "Account not found." };
  if (account.status === "cancelled") return { success: false, message: "Account is already cancelled." };
  if (account.appliedOffer) return { success: false, message: `An offer is already applied: ${account.appliedOffer.label}.` };

  const offer = (offers[userId] || []).find((o) => o.id === offerId);
  if (!offer) return { success: false, message: "Offer not found." };

  account.appliedOffer = offer;
  if (offer.type === "downgrade") {
    // v1 bug: wrote to account.plan / account.monthlyPrice from offer.targetPlan,
    // none of which exist, so the tier never changed.
    account.membershipTier = offer.targetTier;
    account.membershipTierLabel = offer.targetTier.charAt(0).toUpperCase() + offer.targetTier.slice(1);
    account.membershipPrice = offer.targetPrice;
  }
  if (offer.type === "pause") {
    account.status = "paused";
    account.billingDate = addMonths(account.billingDate, offer.durationMonths || 1);
  }
  if (offer.type === "discount") {
    account.nextRenewalPrice = Math.round(account.membershipPrice * (1 - offer.discountPercent / 100));
  }
  return {
    success: true,
    offer,
    account: {
      tier: account.membershipTierLabel,
      price: account.membershipPrice,
      status: account.status,
      nextBillingDate: account.billingDate,
      nextRenewalPrice: account.nextRenewalPrice ?? account.membershipPrice,
    },
  };
}

function processCancellation(userId, reason) {
  const account = accounts[userId];
  if (!account) return { success: false, message: "Account not found." };
  if (account.status === "cancelled") return { success: false, message: "Account is already cancelled." };
  // v1 bug: effective date was "today + 30 days", unrelated to the plan.
  // Annual plans stay active until the end of the period already paid for.
  account.status = "cancelled";
  account.cancelReason = reason;
  account.cancellationEffectiveDate = account.billingDate;
  return { success: true, effectiveDate: account.billingDate, renews: false };
}

function flagForEscalation(userId, handoff) {
  const account = accounts[userId];
  if (!account) return { success: false, message: "Account not found." };
  account.escalated = true;
  account.escalationHandoff = handoff;
  return { success: true, handoff };
}

module.exports = { 
  getAccount, 
  getAvailableOffers, 
  applyOffer, 
  processCancellation, 
  flagForEscalation 
};