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
  billingDate: "2026-05-15",
  tenure: 2,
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
  billingDate: "2026-06-10",
  tenure: 3,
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
  billingDate: "2026-05-25",
  tenure: 27,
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

const offers = {
  "user_sofia": [
    {
      id: "offer_pause_sofia",
      type: "pause",
      label: "Pause Membership 1 Month",
      description: "Take a one month break — no charge, your data and streaks stay intact and you can resume anytime.",
      durationMonths: 1,
    },
    {
      id: "offer_downgrade_sofia",
      type: "downgrade",
      label: "Downgrade to One — $199/yr",
      description: "Drop to the One plan and save $40 a year. You keep sleep tracking, recovery, and strain — the core features you use most.",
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
      label: "20% Off for 3 Months",
      description: "Stay on the One plan at 20% off — just $159/yr equivalent for the next 3 months while you keep building momentum.",
      discountPercent: 20,
      durationMonths: 3,
    },
    {
      id: "offer_pause_marcus",
      type: "pause",
      label: "Pause Membership 1 Month",
      description: "Pause for a month at no charge — your streak and data stay exactly where they are.",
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
  return accounts[userId] || null;
}

function getAvailableOffers(userId) {
  return offers[userId] || [];
}

function applyOffer(userId, offerId) {
  const offer = (offers[userId] || []).find((o) => o.id === offerId);
  if (!offer) return { success: false, message: "Offer not found." };
  accounts[userId].appliedOffer = offer;
  if (offer.type === "downgrade") {
    accounts[userId].plan = offer.targetPlan;
    accounts[userId].monthlyPrice = offer.targetPrice;
  }
  if (offer.type === "pause") {
    accounts[userId].status = "paused";
  }
  return { success: true, offer };
}

function processCancellation(userId, reason) {
  if (!accounts[userId]) return { success: false, message: "Account not found." };
  accounts[userId].status = "cancelled";
  accounts[userId].cancelReason = reason;
  return {
    success: true,
    effectiveDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      .toISOString().split("T")[0],
  };
}

function flagForEscalation(userId, reason) {
  if (!accounts[userId]) return { success: false };
  accounts[userId].escalated = true;
  accounts[userId].escalationReason = reason;
  return { success: true };
}

module.exports = { 
  getAccount, 
  getAvailableOffers, 
  applyOffer, 
  processCancellation, 
  flagForEscalation 
};