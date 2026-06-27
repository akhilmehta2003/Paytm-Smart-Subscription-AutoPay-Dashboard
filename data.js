const PAYTM_DATA = {
  profile: {
    name: "Aarav Sharma",
    phone: "+91 98765 43210",
    balance: "₹14,250.50",
    walletBalance: "₹4,820.00"
  },
  subscriptions: [
    {
      id: "sub-1",
      name: "Netflix",
      cost: 649,
      category: "Entertainment",
      nextPayment: "28 Jun 2026",
      status: "Active",
      method: "Paytm Wallet",
      logoType: "netflix",
      color: "#E50914"
    },
    {
      id: "sub-2",
      name: "Spotify",
      cost: 119,
      category: "Entertainment",
      nextPayment: "30 Jun 2026",
      status: "Active",
      method: "SBI Card AutoPay",
      logoType: "spotify",
      color: "#1DB954"
    },
    {
      id: "sub-3",
      name: "Electricity Bill",
      cost: 1580,
      category: "Utilities",
      nextPayment: "02 Jul 2026",
      status: "Active",
      method: "Paytm Payments Bank",
      logoType: "utilities",
      color: "#FF9900"
    },
    {
      id: "sub-4",
      name: "Gym Membership",
      cost: 1200,
      category: "Health",
      nextPayment: "05 Jul 2026",
      status: "Active",
      method: "HDFC Debit Card",
      logoType: "health",
      color: "#4A90E2"
    },
    {
      id: "sub-5",
      name: "Google One",
      cost: 130,
      category: "Cloud Services",
      nextPayment: "08 Jul 2026",
      status: "Active",
      method: "Paytm Wallet",
      logoType: "googleone",
      color: "#34A853"
    }
  ],
  insights: {
    thisMonth: 3678,
    lastMonth: 3540,
    difference: 138,
    largestSubscription: {
      name: "Electricity Bill",
      cost: 1580
    },
    upcomingPayment: {
      name: "Netflix",
      cost: 649,
      date: "Tomorrow"
    },
    highestCategory: {
      name: "Utilities",
      cost: 1580,
      percentage: 43
    },
    moneySaved: {
      thisMonth: 350,
      annualPotential: 4200
    },
    categories: [
      { name: "Entertainment", cost: 768, percentage: 21, color: "#9c27b0" },
      { name: "Utilities", cost: 1580, percentage: 43, color: "#ff9800" },
      { name: "Health", cost: 1200, percentage: 33, color: "#2196f3" },
      { name: "Cloud Services", cost: 130, percentage: 3, color: "#4caf50" }
    ]
  },
  alerts: [
    {
      id: "alert-1",
      type: "warning",
      title: "Upcoming Payment",
      merchant: "Netflix",
      amount: "₹649",
      due: "Tomorrow",
      description: "AutoPay will be processed via Paytm Wallet.",
      actions: [
        { label: "Pay Now", type: "primary", action: "pay" },
        { label: "Remind Later", type: "secondary", action: "dismiss" }
      ]
    },
    {
      id: "alert-2",
      type: "danger",
      title: "Low Balance Alert",
      merchant: "AutoPay Forecast",
      amount: "Insufficient",
      due: "Next 3 Days",
      description: "Your wallet balance may not be sufficient for Netflix and Spotify AutoPay.",
      actions: [
        { label: "Recharge Now", type: "primary", action: "recharge" },
        { label: "Dismiss", type: "secondary", action: "dismiss" }
      ]
    },
    {
      id: "alert-3",
      type: "info",
      title: "Subscription Insight",
      merchant: "Spotify Premium",
      amount: "₹119/mo",
      due: "Inactive 45 days",
      description: "You haven't used Spotify Premium for 45 days. Review subscription to save money.",
      actions: [
        { label: "Review", type: "primary", action: "review" },
        { label: "Keep", type: "secondary", action: "dismiss" }
      ]
    }
  ],
  financialHealth: {
    score: 87,
    level: "Excellent",
    message: "Your recurring payments are well managed and your commitment score is high.",
    suggestions: [
      { id: "sug-1", text: "Reduce entertainment spending by combining platforms.", icon: "trending-down" },
      { id: "sug-2", text: "Switch Gym Membership to annual subscription to save ₹2,400/year.", icon: "savings" },
      { id: "sug-3", text: "Set a low balance reminder for Paytm Wallet to avoid AutoPay failures.", icon: "wallet" }
    ]
  },
  aiInsights: [
    {
      id: "ai-1",
      text: "You are spending ₹768 every month on entertainment platforms. Consider reviewing them.",
      badge: "Spending Tip"
    },
    {
      id: "ai-2",
      text: "Switching to annual plans for Gym Membership could save you ₹2,400 this year.",
      badge: "Savings Recommendation"
    },
    {
      id: "ai-3",
      text: "We detected that you haven't opened Spotify in 45 days. Do you want to pause AutoPay?",
      badge: "Unused Service"
    }
  ]
};
