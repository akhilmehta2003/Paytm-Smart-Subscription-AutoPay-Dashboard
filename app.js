// Paytm Smart Subscription & AutoPay Dashboard Application Logic

let appState = {
  profile: { ...PAYTM_DATA.profile },
  subscriptions: JSON.parse(JSON.stringify(PAYTM_DATA.subscriptions)),
  insights: JSON.parse(JSON.stringify(PAYTM_DATA.insights)),
  alerts: JSON.parse(JSON.stringify(PAYTM_DATA.alerts)),
  financialHealth: JSON.parse(JSON.stringify(PAYTM_DATA.financialHealth)),
  aiInsights: JSON.parse(JSON.stringify(PAYTM_DATA.aiInsights)),
  activeCategory: "Utilities", // Default selected category for Donut chart
  selectedSubToCancel: null
};

// Routing History Stack
let routingStack = ["screen-home"];

document.addEventListener("DOMContentLoaded", () => {
  initApp();
});

// Initialization
function initApp() {
  // Setup Android Status Bar Time
  updateStatusBarTime();
  setInterval(updateStatusBarTime, 60000);
  adjustDeviceScale();

  // Setup click listeners for Screen 1 Buttons
  document.getElementById("btnPromoCard").addEventListener("click", () => navigateTo("screen-dashboard"));
  document.getElementById("btnHomeScan").addEventListener("click", () => navigateTo("screen-scan"));
  document.getElementById("avatarIcon").addEventListener("click", () => navigateTo("screen-profile"));
  document.getElementById("btnStaticBannerCta").addEventListener("click", () => navigateTo("screen-manage-autopay"));
  document.getElementById("homePassbookBtn").addEventListener("click", () => navigateTo("screen-history"));

  // Floating Action Button
  document.getElementById("fabAiAssistant").addEventListener("click", () => navigateTo("screen-ai-insights"));

  // Bottom Navigation tab clicks
  document.querySelectorAll(".bottom-nav .nav-item").forEach(tab => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-target");
      if (target) {
        navigateTo(target);
      }
    });
  });

  // Screen-specific routing bindings in Profile Screen
  document.getElementById("btnProfilePmShowcase").addEventListener("click", () => navigateTo("screen-pm-showcase"));
  document.getElementById("btnProfileAutoPay").addEventListener("click", () => navigateTo("screen-manage-autopay"));
  document.getElementById("btnProfileInsights").addEventListener("click", () => navigateTo("screen-insights"));

  // Bind confirmation bottom sheet buttons
  document.getElementById("btnCancelSheetDismiss").addEventListener("click", hideCancelSheet);
  document.getElementById("btnCancelSheetConfirm").addEventListener("click", confirmCancelMandate);

  // Bind Success Dismiss button
  document.getElementById("btnSuccessDismiss").addEventListener("click", hideSuccessOverlay);

  // Add click events for back buttons
  document.querySelectorAll(".back-btn").forEach(btn => {
    btn.addEventListener("click", navigateBack);
  });

  // Render initial screen states
  updateUI();
}

// ----------------------------------------------------
// ROUTING ENGINE
// ----------------------------------------------------
function navigateTo(screenId) {
  const currentScreenId = routingStack[routingStack.length - 1];
  if (currentScreenId === screenId) return;

  // For tab navigation, if it's one of the main tabs, reset stack to home first if needed, 
  // or just replace current to avoid endless loops.
  const mainTabs = ["screen-home", "screen-history", "screen-scan", "screen-services", "screen-profile"];
  if (mainTabs.includes(screenId)) {
    // If navigating to home, reset history
    if (screenId === "screen-home") {
      routingStack = ["screen-home"];
      showScreen("screen-home", "backward");
      return;
    }
    // Otherwise clean previous history tabs to keep stack flat
    routingStack = routingStack.filter(s => !mainTabs.includes(s));
    routingStack.push(screenId);
    showScreen(screenId, "forward");
    return;
  }

  routingStack.push(screenId);
  showScreen(screenId, "forward");
}

function navigateBack() {
  if (routingStack.length <= 1) return;
  routingStack.pop();
  const previousScreenId = routingStack[routingStack.length - 1];
  showScreen(previousScreenId, "backward");
}

function showScreen(screenId, direction = "forward") {
  const currentActive = document.querySelector(".screen.active");
  const targetScreen = document.getElementById(screenId);
  
  if (!targetScreen || currentActive === targetScreen) return;

  // Clear previous slide classes from all screens
  document.querySelectorAll(".screen").forEach(s => {
    s.classList.remove("slide-in", "slide-out", "slide-in-back", "slide-out-back");
  });

  // Trigger page transition using keyframe classes
  if (direction === "forward") {
    if (currentActive) {
      currentActive.classList.remove("active");
      currentActive.classList.add("slide-out");
    }
    targetScreen.classList.add("active", "slide-in");
  } else {
    if (currentActive) {
      currentActive.classList.remove("active");
      currentActive.classList.add("slide-out-back");
    }
    targetScreen.classList.add("active", "slide-in-back");
  }

  // Update navbar styling
  document.querySelectorAll(".bottom-nav .nav-item").forEach(item => {
    item.classList.remove("active");
    if (item.getAttribute("data-target") === screenId) {
      item.classList.add("active");
    }
  });

  // Toggle status bar styling based on screen headers
  const statusBar = document.getElementById("statusBar");
  if (screenId === "screen-home") {
    statusBar.classList.add("dark-mode");
  } else {
    statusBar.classList.remove("dark-mode");
  }

  // AI Assistant trigger button visibility
  const fab = document.getElementById("fabAiAssistant");
  if (screenId === "screen-ai-insights" || screenId === "screen-pm-showcase") {
    fab.style.opacity = "0";
    fab.style.pointerEvents = "none";
  } else {
    fab.style.opacity = "1";
    fab.style.pointerEvents = "auto";
  }

  // Setup callbacks when specific screens load
  if (screenId === "screen-dashboard") {
    setTimeout(renderDonutChart, 100);
  } else if (screenId === "screen-insights") {
    setTimeout(renderLineChart, 100);
  } else if (screenId === "screen-financial-health") {
    setTimeout(animateHealthGauge, 100);
  } else if (screenId === "screen-ai-insights") {
    setTimeout(renderAiChat, 100);
  }

  // Clean transition classes after animation completes (350ms matching CSS duration)
  setTimeout(() => {
    document.querySelectorAll(".screen").forEach(s => {
      if (!s.classList.contains("active")) {
        s.classList.remove("slide-out", "slide-out-back");
      } else {
        s.classList.remove("slide-in", "slide-in-back");
      }
    });
  }, 360);
}

// ----------------------------------------------------
// UI RENDERING & DATA MANAGEMENT
// ----------------------------------------------------
function updateUI() {
  // 1. Paytm Home
  document.getElementById("homeBalance").innerText = appState.profile.balance;
  
  const upcomingCount = appState.alerts.filter(a => a.type === "warning").length;
  const activeSubsCount = appState.subscriptions.filter(s => s.status === "Active").length;
  
  document.getElementById("promoStatUpcoming").innerText = `${upcomingCount} Due`;
  document.getElementById("promoStatTotal").innerText = `₹${formatNumber(appState.insights.thisMonth)}`;
  document.getElementById("promoStatAutoPay").innerText = `${activeSubsCount} Active`;

  // 2. Subscription Dashboard Total
  document.getElementById("dashboardTotalAmount").innerText = `₹${formatNumber(appState.insights.thisMonth)}`;

  // Populate Dashboard Subscriptions
  const subsContainer = document.getElementById("subscriptionCardsContainer");
  subsContainer.innerHTML = "";
  
  appState.subscriptions.forEach(sub => {
    const card = document.createElement("div");
    card.className = "subscription-card";
    card.addEventListener("click", () => {
      navigateTo("screen-manage-autopay");
    });
    
    card.innerHTML = `
      <div class="merchant-logo-frame" style="background: ${sub.color};">
        ${sub.name.charAt(0)}
      </div>
      <div class="card-info">
        <div class="merchant-name">${sub.name}</div>
        <div class="payment-date-label">Next payment: ${sub.nextPayment}</div>
      </div>
      <div class="card-amount-status">
        <div class="sub-amount">₹${formatNumber(sub.cost)}</div>
        <span class="status-badge ${sub.status.toLowerCase()}">${sub.status}</span>
      </div>
    `;
    subsContainer.appendChild(card);
  });

  // 3. Monthly Insights
  document.getElementById("insightsThisMonth").innerText = `₹${formatNumber(appState.insights.thisMonth)}`;
  document.getElementById("insightsDifference").innerText = `+₹${appState.insights.difference}`;
  
  document.getElementById("insightLargestSubName").innerText = appState.insights.largestSubscription.name;
  document.getElementById("insightLargestSubCost").innerText = `₹${formatNumber(appState.insights.largestSubscription.cost)} this month`;
  
  document.getElementById("insightUpcomingSubName").innerText = appState.insights.upcomingPayment.name;
  document.getElementById("insightUpcomingSubCost").innerText = `₹${formatNumber(appState.insights.upcomingPayment.cost)} ${appState.insights.upcomingPayment.date}`;

  document.getElementById("insightHighestCategoryName").innerText = appState.insights.highestCategory.name;
  document.getElementById("insightHighestCategoryPercent").innerText = `${appState.insights.highestCategory.percentage}% of total recurring`;

  // 4. Populate Smart Alerts
  const alertsContainer = document.getElementById("alertsListContainer");
  alertsContainer.innerHTML = "";
  
  appState.alerts.forEach(alert => {
    const card = document.createElement("div");
    card.className = `alert-item-card ${alert.type}`;
    
    let actionButtons = "";
    alert.actions.forEach(act => {
      let btnClass = "secondary-btn";
      if (act.type === "primary") btnClass = alert.type === "danger" ? "danger-btn" : "primary-btn";
      actionButtons += `<button class="alert-btn ${btnClass}" data-alert-id="${alert.id}" data-action="${act.action}">${act.label}</button>`;
    });

    card.innerHTML = `
      <div class="alert-card-header">
        <div class="alert-title-row">
          <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
          ${alert.title}
        </div>
        <span class="alert-badge-due">${alert.due}</span>
      </div>
      <div class="alert-content-row">
        <div>
          <div class="alert-merchant-name">${alert.merchant}</div>
          <div class="alert-subtext">${alert.description}</div>
        </div>
        <div class="alert-amount-text">${alert.amount}</div>
      </div>
      <div class="alert-actions-row">
        ${actionButtons}
      </div>
    `;
    alertsContainer.appendChild(card);
  });

  // Bind alert action button click listeners
  alertsContainer.querySelectorAll(".alert-btn").forEach(btn => {
    btn.addEventListener("click", handleAlertAction);
  });

  // 5. Manage AutoPay mandates
  const mandatesContainer = document.getElementById("autopayMandatesContainer");
  mandatesContainer.innerHTML = "";

  appState.subscriptions.forEach(sub => {
    const container = document.createElement("div");
    container.className = "mandate-swipe-container";
    container.setAttribute("data-sub-id", sub.id);

    container.innerHTML = `
      <div class="mandate-swipe-bg" data-sub-id="${sub.id}">
        <svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
        Cancel
      </div>
      <div class="mandate-card-front">
        <div class="mandate-top">
          <div class="mandate-logo" style="background: ${sub.color};">
            ${sub.name.charAt(0)}
          </div>
          <div class="mandate-title-info">
            <div class="mandate-merchant">${sub.name}</div>
            <div class="mandate-payment-info">
              <svg viewBox="0 0 24 24"><path d="M17 1.01L7 1c-1.1 0-2 .9-2 2v18c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V3c0-1.1-.9-1.99-2-1.99zM17 19H7V5h10v14z"/></svg>
              ${sub.method}
            </div>
          </div>
          <div class="mandate-price-box">
            <div class="mandate-price">₹${formatNumber(sub.cost)}/mo</div>
            <div class="mandate-date">Renews ${sub.nextPayment}</div>
          </div>
        </div>
        <div class="mandate-actions">
          <button class="mandate-action-btn pause-btn ${sub.status === 'Paused' ? 'paused' : ''}" data-sub-id="${sub.id}">
            ${sub.status === 'Paused' ? 'Resume' : 'Pause'}
          </button>
          <button class="mandate-action-btn edit-btn" data-sub-id="${sub.id}">Edit</button>
          <button class="mandate-action-btn detail-btn" data-sub-id="${sub.id}">Details</button>
          <button class="mandate-action-btn cancel-btn" data-sub-id="${sub.id}">Cancel</button>
        </div>
      </div>
    `;
    mandatesContainer.appendChild(container);
  });

  // Bind mandate swipe gesture events & action button events
  setupSwipeGestures();
  bindMandateActions();

  // 6. Financial Health recommendations
  const recommendationsContainer = document.getElementById("healthSuggestionsContainer");
  recommendationsContainer.innerHTML = "";
  
  appState.financialHealth.suggestions.forEach(sug => {
    const item = document.createElement("div");
    item.className = "suggestion-item-row";
    
    // Choose icon
    let svgIcon = '<svg viewBox="0 0 24 24"><path d="M7 10l5 5 5-5z"/></svg>';
    if (sug.icon === "trending-down") {
      svgIcon = '<svg viewBox="0 0 24 24"><path d="M16 18l2.29-2.29-4.88-4.88-4 4L2 7.41 3.41 6l6 6 4-4 6.3 6.29L22 12v6z"/></svg>';
    } else if (sug.icon === "savings") {
      svgIcon = '<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H7c0-2.76 2.24-5 5-5s5 2.24 5 5c0 1.04-.42 1.99-1.07 2.75z"/></svg>';
    } else if (sug.icon === "wallet") {
      svgIcon = '<svg viewBox="0 0 24 24"><path d="M21 18v1c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V5c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v1h-9c-1.11 0-2 .9-2 2v8c0 1.1.89 2 2 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg>';
    }

    item.innerHTML = `
      <div class="suggestion-icon-circle">${svgIcon}</div>
      <div class="suggestion-text">${sug.text}</div>
    `;
    recommendationsContainer.appendChild(item);
  });
}

// ----------------------------------------------------
// DYNAMIC SVG CHARTS RENDERING
// ----------------------------------------------------

// Donut Chart - Screen 2
function renderDonutChart() {
  const container = document.getElementById("donutChartSvg");
  container.innerHTML = ""; 
  const centerPercentEl = document.getElementById("chartCenterPercent");
  const centerLabelEl = document.getElementById("chartCenterLabel");

  const radius = 56;
  const strokeWidth = 14;
  const cx = 80;
  const cy = 80;
  const circumference = 2 * Math.PI * radius; // ~351.85

  let accumulatedAngle = -90; // Start at top center

  // Build the list of categories dynamically based on active subscriptions
  const categorySummary = {};
  let totalCost = 0;

  appState.subscriptions.forEach(sub => {
    if (sub.status === "Active") {
      categorySummary[sub.category] = (categorySummary[sub.category] || 0) + sub.cost;
      totalCost += sub.cost;
    }
  });

  const categories = Object.keys(categorySummary).map(cat => {
    const cost = categorySummary[cat];
    const percent = totalCost > 0 ? Math.round((cost / totalCost) * 100) : 0;
    
    // Fetch matching data colors from original state
    const templateCat = appState.insights.categories.find(c => c.name === cat) || { color: "#718096" };
    return {
      name: cat,
      cost: cost,
      percentage: percent,
      color: templateCat.color
    };
  });

  // Sort categories descending so chart layout stays structured
  categories.sort((a, b) => b.percentage - a.percentage);

  // If there are no active subscriptions
  if (categories.length === 0) {
    container.innerHTML = `<circle cx="80" cy="80" r="${radius}" fill="none" stroke="#E2E8F0" stroke-width="${strokeWidth}"></circle>`;
    centerPercentEl.innerText = "0%";
    centerLabelEl.innerText = "No Active Sub";
    return;
  }

  // Adjust percentage rounding error to make it sum exactly to 100%
  let percentSum = 0;
  categories.forEach((cat, idx) => {
    if (idx === categories.length - 1) {
      cat.percentage = 100 - percentSum;
    } else {
      percentSum += cat.percentage;
    }
  });

  // Set default center text to the largest category
  const activeCategoryData = categories.find(c => c.name === appState.activeCategory) || categories[0];
  appState.activeCategory = activeCategoryData.name;
  centerPercentEl.innerText = `${activeCategoryData.percentage}%`;
  centerLabelEl.innerText = activeCategoryData.name;

  // Render donut layers
  categories.forEach(cat => {
    const strokeDashoffset = circumference - (cat.percentage * circumference / 100);
    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    
    circle.setAttribute("cx", cx);
    circle.setAttribute("cy", cy);
    circle.setAttribute("r", radius);
    circle.setAttribute("fill", "none");
    circle.setAttribute("stroke", cat.color);
    circle.setAttribute("stroke-width", strokeWidth);
    circle.setAttribute("stroke-dasharray", circumference);
    circle.setAttribute("stroke-dashoffset", strokeDashoffset);
    circle.setAttribute("transform", `rotate(${accumulatedAngle} ${cx} ${cy})`);
    circle.setAttribute("stroke-linecap", cat.percentage < 100 ? "round" : "butt");
    circle.style.cursor = "pointer";
    circle.style.transition = "stroke-width 0.2s, filter 0.2s";

    // Highlight active category
    if (cat.name === appState.activeCategory) {
      circle.setAttribute("stroke-width", strokeWidth + 3);
      circle.setAttribute("filter", "drop-shadow(0 2px 4px rgba(0,0,0,0.15))");
    }

    // Interactions
    circle.addEventListener("click", () => {
      appState.activeCategory = cat.name;
      renderDonutChart(); // Redraw with highlighted category
    });

    circle.addEventListener("mouseover", () => {
      centerPercentEl.innerText = `${cat.percentage}%`;
      centerLabelEl.innerText = cat.name;
    });

    circle.addEventListener("mouseleave", () => {
      const activeData = categories.find(c => c.name === appState.activeCategory) || categories[0];
      if (activeData) {
        centerPercentEl.innerText = `${activeData.percentage}%`;
        centerLabelEl.innerText = activeData.name;
      }
    });

    container.appendChild(circle);
    accumulatedAngle += (cat.percentage / 100) * 360;
  });

  // Populate Legend
  const legendGrid = document.getElementById("dashboardLegendGrid");
  legendGrid.innerHTML = "";

  categories.forEach(cat => {
    const item = document.createElement("div");
    item.className = `legend-item ${cat.name === appState.activeCategory ? 'active' : ''}`;
    item.addEventListener("click", () => {
      appState.activeCategory = cat.name;
      renderDonutChart();
    });

    item.innerHTML = `
      <span class="legend-dot" style="background: ${cat.color};"></span>
      <span>${cat.name}</span>
      <span class="legend-val">₹${formatNumber(cat.cost)}</span>
    `;
    legendGrid.appendChild(item);
  });
}

// Line Chart - Screen 3
function renderLineChart() {
  const svg = document.getElementById("lineChartSvg");
  
  // Clear everything except the static HTML <defs> tag
  const defs = svg.querySelector("defs");
  svg.innerHTML = "";
  if (defs) svg.appendChild(defs);

  const width = 350;
  const height = 100;
  
  // Spend history (Jan to Jun)
  const historyData = [
    { month: "Jan", val: 3200 },
    { month: "Feb", val: 3400 },
    { month: "Mar", val: 3300 },
    { month: "Apr", val: 3500 },
    { month: "May", val: 3540 },
    { month: "Jun", val: appState.insights.thisMonth } // Link directly to state
  ];

  const minVal = 3000;
  const maxVal = 3800;

  // Map values to coordinates
  const points = historyData.map((d, index) => {
    const x = 25 + (index * (width - 50) / (historyData.length - 1));
    const y = (height - 20) - ((d.val - minVal) * (height - 35) / (maxVal - minVal));
    return { x, y, ...d };
  });

  // Build the line path string (smooth cubic bezier curve)
  let linePathD = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const cpX1 = points[i].x + (points[i+1].x - points[i].x) / 2;
    const cpY1 = points[i].y;
    const cpX2 = points[i].x + (points[i+1].x - points[i].x) / 2;
    const cpY2 = points[i+1].y;
    linePathD += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${points[i+1].x} ${points[i+1].y}`;
  }

  // Draw Area under path
  const areaPathD = `${linePathD} L ${points[points.length - 1].x} ${height - 15} L ${points[0].x} ${height - 15} Z`;
  const areaPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
  areaPath.setAttribute("d", areaPathD);
  areaPath.setAttribute("fill", "url(#areaGradient)");
  svg.appendChild(areaPath);

  // Draw Line
  const linePath = document.createElementNS("http://www.w3.org/2000/svg", "path");
  linePath.setAttribute("d", linePathD);
  linePath.setAttribute("fill", "none");
  linePath.setAttribute("stroke", "var(--paytm-blue)");
  linePath.setAttribute("stroke-width", "3");
  svg.appendChild(linePath);

  // Draw horizontal grids
  const gridY = [height - 15, height / 2 - 5, 20];
  gridY.forEach(y => {
    const grid = document.createElementNS("http://www.w3.org/2000/svg", "line");
    grid.setAttribute("x1", 20);
    grid.setAttribute("y1", y);
    grid.setAttribute("x2", width - 20);
    grid.setAttribute("y2", y);
    grid.setAttribute("stroke", "#EDF2F7");
    grid.setAttribute("stroke-width", "1");
    grid.setAttribute("stroke-dasharray", "4");
    svg.insertBefore(grid, areaPath);
  });

  // Draw points (and register tooltips)
  points.forEach((p, i) => {
    // Circle point
    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("cx", p.x);
    circle.setAttribute("cy", p.y);
    circle.setAttribute("r", i === points.length - 1 ? "5" : "4");
    circle.setAttribute("fill", i === points.length - 1 ? "var(--paytm-accent)" : "white");
    circle.setAttribute("stroke", "var(--paytm-blue)");
    circle.setAttribute("stroke-width", "2");
    
    // Value tooltip on click
    circle.addEventListener("click", () => {
      showToast(`${p.month} spend: ₹${formatNumber(p.val)}`);
    });
    
    svg.appendChild(circle);
  });
}

// Score Gauge - Screen 6
function animateHealthGauge() {
  const arc = document.getElementById("gaugeScoreArc");
  const valEl = document.getElementById("healthGaugeScoreVal");
  const statusGradeEl = document.getElementById("healthStatusGrade");
  const statusDescEl = document.getElementById("healthStatusDesc");

  const score = appState.financialHealth.score;
  const radius = 65;
  const circumference = 2 * Math.PI * radius; // 408.4

  // Set standard stroke-dasharray
  arc.setAttribute("stroke-dasharray", circumference);

  // Dynamic status styling depending on the score
  let strokeColor = "var(--paytm-success)";
  let grade = "Excellent";
  let desc = "Your recurring payments are well managed and your commitment score is high.";

  if (score < 50) {
    strokeColor = "var(--paytm-danger)";
    grade = "Needs Attention";
    desc = "High ratio of recurring commitments. Review cancellations soon.";
  } else if (score < 80) {
    strokeColor = "var(--paytm-warning)";
    grade = "Good";
    desc = "AutoPay is steady. Optimize entertainment to reach an excellent score.";
  }

  arc.setAttribute("stroke", strokeColor);
  statusGradeEl.innerText = grade;
  statusGradeEl.style.color = strokeColor;
  statusGradeEl.style.backgroundColor = strokeColor.replace(")", ", 0.12)");
  statusDescEl.innerText = desc;

  // Reset offset to full circumference first
  arc.style.strokeDashoffset = circumference;

  // Animate values
  let count = 0;
  const interval = setInterval(() => {
    if (count >= score) {
      clearInterval(interval);
      valEl.innerText = score;
      // Final transition snap
      const targetOffset = circumference - (score * circumference / 100);
      arc.style.transition = "stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1)";
      arc.style.strokeDashoffset = targetOffset;
    } else {
      count++;
      valEl.innerText = count;
    }
  }, 12);
}

// ----------------------------------------------------
// AI ASSISTANT SPEECH (Screen 7)
// ----------------------------------------------------
let aiChatTimeouts = [];
function renderAiChat() {
  const container = document.getElementById("aiChatConversationContainer");
  container.innerHTML = ""; // Clear existing

  // Cancel any previous pending AI message delays to avoid duplicates on fast tab changes
  aiChatTimeouts.forEach(t => clearTimeout(t));
  aiChatTimeouts = [];

  // We will staggered render bubbles for high fidelity
  appState.aiInsights.forEach((chat, idx) => {
    const tId = setTimeout(() => {
      const bubble = document.createElement("div");
      bubble.className = "chat-bubble-card";
      
      let quickBtns = "";
      if (idx === 0) {
        quickBtns = `
          <div class="ai-quick-options">
            <button class="ai-action-btn" id="btnAiOptEntertainment">
              Optimize Spending
              <svg viewBox="0 0 24 24"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>
            </button>
          </div>
        `;
      } else if (idx === 1) {
        quickBtns = `
          <div class="ai-quick-options">
            <button class="ai-action-btn" id="btnAiShowGymSavings">
              Show Savings
              <svg viewBox="0 0 24 24"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>
            </button>
          </div>
        `;
      } else if (idx === 2) {
        quickBtns = `
          <div class="ai-quick-options">
            <button class="ai-action-btn" id="btnAiReviewUnused">
              Review Unused Subscriptions
              <svg viewBox="0 0 24 24"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>
            </button>
          </div>
        `;
      }

      bubble.innerHTML = `
        <span class="chat-badge">${chat.badge}</span>
        <div class="chat-text">${chat.text}</div>
        ${quickBtns}
      `;

      container.appendChild(bubble);

      // Scroll inside screen content smoothly to follow chat growth
      const screen = document.getElementById("screen-ai-insights");
      screen.scrollTo({ top: screen.scrollHeight, behavior: "smooth" });

      // Bind dynamic AI bubble buttons
      if (idx === 0) {
        const btn = document.getElementById("btnAiOptEntertainment");
        if (btn) btn.addEventListener("click", () => navigateTo("screen-dashboard"));
      } else if (idx === 1) {
        const btn = document.getElementById("btnAiShowGymSavings");
        if (btn) btn.addEventListener("click", () => navigateTo("screen-insights"));
      } else if (idx === 2) {
        const btn = document.getElementById("btnAiReviewUnused");
        if (btn) btn.addEventListener("click", () => navigateTo("screen-alerts"));
      }

    }, idx * 600); // 600ms gap looks like AI is reading/thinking
    aiChatTimeouts.push(tId);
  });
}

// ----------------------------------------------------
// ACTIONS HANDLERS
// ----------------------------------------------------
function handleAlertAction(e) {
  const alertId = e.currentTarget.getAttribute("data-alert-id");
  const action = e.currentTarget.getAttribute("data-action");
  
  if (action === "pay") {
    // Pay Action Netflix
    showToast("Processing Payment via UPI...");
    e.currentTarget.disabled = true;
    e.currentTarget.innerText = "Processing...";
    
    setTimeout(() => {
      showToast("Payment Successful!");
      appState.alerts = appState.alerts.filter(a => a.id !== alertId);
      updateUI();
    }, 1500);
  } else if (action === "recharge") {
    // Load cash SBI Wallet
    showToast("Processing Wallet Recharge...");
    e.currentTarget.disabled = true;
    e.currentTarget.innerText = "Recharging...";

    setTimeout(() => {
      // Add balance
      appState.profile.balance = "₹15,250.50";
      appState.profile.walletBalance = "₹5,820.00";
      showToast("₹1,000 Recharge Successful!");
      // Resolve alerts
      appState.alerts = appState.alerts.filter(a => a.id !== alertId);
      updateUI();
    }, 1500);
  } else if (action === "review") {
    navigateTo("screen-manage-autopay");
  } else {
    // Standard dismiss
    appState.alerts = appState.alerts.filter(a => a.id !== alertId);
    updateUI();
    showToast("Alert Dismissed");
  }
}

// Pauses / Edits AutoPay from Screen 5 list
function bindMandateActions() {
  const container = document.getElementById("autopayMandatesContainer");

  // Pause Mandate Toggle
  container.querySelectorAll(".pause-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const subId = btn.getAttribute("data-sub-id");
      const targetSub = appState.subscriptions.find(s => s.id === subId);
      
      if (targetSub) {
        if (targetSub.status === "Active") {
          targetSub.status = "Paused";
          showToast(`${targetSub.name} Mandate Paused`);
        } else {
          targetSub.status = "Active";
          showToast(`${targetSub.name} Mandate Active`);
        }
        updateUI();
      }
    });
  });

  // Edit Mandate Trigger
  container.querySelectorAll(".edit-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const subId = btn.getAttribute("data-sub-id");
      const targetSub = appState.subscriptions.find(s => s.id === subId);
      showToast(`Editing mandate details for ${targetSub.name}`);
    });
  });

  // View details Mandate Trigger
  container.querySelectorAll(".detail-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const subId = btn.getAttribute("data-sub-id");
      const targetSub = appState.subscriptions.find(s => s.id === subId);
      showToast(`${targetSub.name}: Mandate cost ₹${targetSub.cost}/mo via ${targetSub.method}`);
    });
  });

  // Cancel Mandate Trigger (Open confirm bottom sheet)
  container.querySelectorAll(".cancel-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const subId = btn.getAttribute("data-sub-id");
      openCancelSheet(subId);
    });
  });
}

// Confirmation Bottom Sheet open/close
function openCancelSheet(subId) {
  const sub = appState.subscriptions.find(s => s.id === subId);
  if (!sub) return;

  appState.selectedSubToCancel = sub;
  
  const descEl = document.getElementById("cancelSheetMerchantDesc");
  descEl.innerHTML = `Are you sure you want to cancel the <strong>${sub.name}</strong> AutoPay mandate of <strong>₹${sub.cost}/mo</strong>? This will stop upcoming recurring payments.`;

  const overlay = document.getElementById("cancelMandateSheetOverlay");
  overlay.classList.add("active");
}

function hideCancelSheet() {
  const overlay = document.getElementById("cancelMandateSheetOverlay");
  overlay.classList.remove("active");
  appState.selectedSubToCancel = null;
}

// Confirm cancellation trigger success checkmark
function confirmCancelMandate() {
  const sub = appState.selectedSubToCancel;
  if (!sub) return;

  hideCancelSheet();

  // Perform Cancellation: Remove/Deactivate subscription in state
  appState.subscriptions = appState.subscriptions.filter(s => s.id !== sub.id);

  // Clear related alerts
  appState.alerts = appState.alerts.filter(a => 
    !a.merchant.toLowerCase().includes(sub.name.toLowerCase()) && 
    !a.description.toLowerCase().includes(sub.name.toLowerCase())
  );

  // Clear related AI insights
  appState.aiInsights = appState.aiInsights.filter(ai => 
    !ai.text.toLowerCase().includes(sub.name.toLowerCase())
  );

  // Recalculate insights totals
  appState.insights.thisMonth -= sub.cost;
  appState.insights.difference = appState.insights.thisMonth - appState.insights.lastMonth;
  
  // Recalculate largest and categories
  const activeSubs = appState.subscriptions.filter(s => s.status === "Active");
  if (activeSubs.length > 0) {
    // Sort to find largest
    const sorted = [...activeSubs].sort((a,b) => b.cost - a.cost);
    appState.insights.largestSubscription = {
      name: sorted[0].name,
      cost: sorted[0].cost
    };
  } else {
    appState.insights.largestSubscription = { name: "None", cost: 0 };
  }

  // Adjust financial health score positively (since we cleared commitments!)
  appState.financialHealth.score = Math.min(100, appState.financialHealth.score + 5);

  // Update lists and home promo counts
  updateUI();

  // Show Success Overlay & trigger Confetti
  showSuccessOverlay(sub);
}

function showSuccessOverlay(cancelledSub) {
  const overlay = document.getElementById("successOverlay");
  const desc = document.getElementById("successCancellationDesc");
  const monthlySavingsEl = document.getElementById("successSavedMonthly");
  const annualSavingsEl = document.getElementById("successSavedAnnual");

  desc.innerHTML = `You will save <strong>₹${cancelledSub.cost}</strong> every month on your bills by cancelling the AutoPay mandate.`;
  monthlySavingsEl.innerText = `₹${formatNumber(cancelledSub.cost)}`;
  annualSavingsEl.innerText = `Annual Savings: ₹${formatNumber(cancelledSub.cost * 12)}`;

  overlay.classList.add("active");
  
  // Fire Confetti Canvas Animation
  startConfetti();
}

function hideSuccessOverlay() {
  const overlay = document.getElementById("successOverlay");
  overlay.classList.remove("active");
  stopConfetti();
  showToast("Mandate successfully cancelled");
}

// ----------------------------------------------------
// MANDATE SWIPE GESTURE ENGINE
// ----------------------------------------------------
function setupSwipeGestures() {
  const containers = document.querySelectorAll(".mandate-swipe-container");

  containers.forEach(container => {
    const cardFront = container.querySelector(".mandate-card-front");
    const swipeBg = container.querySelector(".mandate-swipe-bg");
    const subId = container.getAttribute("data-sub-id");
    
    let startX = 0;
    let currentX = 0;
    let isSwiping = false;
    let initialTranslateX = 0;

    // touch start
    cardFront.addEventListener("touchstart", (e) => {
      startX = e.touches[0].clientX;
      isSwiping = true;
      cardFront.style.transition = "none";
      
      // Parse current translation
      const style = window.getComputedStyle(cardFront);
      const matrix = new WebKitCSSMatrix(style.transform || style.webkitTransform);
      initialTranslateX = matrix.m41 || 0;
    }, { passive: true });

    // touch move
    cardFront.addEventListener("touchmove", (e) => {
      if (!isSwiping) return;
      const deltaX = e.touches[0].clientX - startX;
      currentX = initialTranslateX + deltaX;
      
      // Clamp drag offset between -90 and 0
      const drag = Math.max(-90, Math.min(0, currentX));
      cardFront.style.transform = `translateX(${drag}px)`;
    }, { passive: true });

    // touch end
    cardFront.addEventListener("touchend", () => {
      isSwiping = false;
      cardFront.style.transition = "transform 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275)";
      
      // Snap logic based on current visual state
      const style = window.getComputedStyle(cardFront);
      const matrix = new WebKitCSSMatrix(style.transform || style.webkitTransform);
      const finalX = matrix.m41 || 0;
      
      if (finalX < -45) {
        cardFront.style.transform = "translateX(-90px)";
      } else {
        cardFront.style.transform = "translateX(0)";
      }
    });

    // Tap background cancel drawer to cancel mandate
    swipeBg.addEventListener("click", () => {
      openCancelSheet(subId);
      cardFront.style.transform = "translateX(0)";
    });

    // Action button listeners
    cardFront.querySelector(".pause-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      const targetSub = appState.subscriptions.find(s => s.id === subId);
      if (targetSub) {
        if (targetSub.status === "Active") {
          targetSub.status = "Paused";
          showToast(`${targetSub.name} Mandate Paused`);
        } else {
          targetSub.status = "Active";
          showToast(`${targetSub.name} Mandate Active`);
        }
        updateUI();
      }
    });

    cardFront.querySelector(".edit-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      const targetSub = appState.subscriptions.find(s => s.id === subId);
      showToast(`Editing mandate details for ${targetSub.name}`);
    });

    cardFront.querySelector(".detail-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      const targetSub = appState.subscriptions.find(s => s.id === subId);
      showToast(`${targetSub.name}: Mandate cost ₹${targetSub.cost}/mo via ${targetSub.method}`);
    });

    cardFront.querySelector(".cancel-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      openCancelSheet(subId);
    });
  });
}

// ----------------------------------------------------
// CONFETTI CANVAS ENGINE
// ----------------------------------------------------
let confettiAnimationId = null;
function startConfetti() {
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  
  canvas.width = canvas.parentElement.clientWidth;
  canvas.height = canvas.parentElement.clientHeight;

  const colors = ["#00BAF2", "#002E6E", "#00B55B", "#FF9900", "#FD3C4A", "#E50914", "#1DB954"];
  const particles = [];

  for (let i = 0; i < 100; i++) {
    particles.push({
      x: canvas.width / 2,
      y: canvas.height / 2 - 20,
      r: Math.random() * 4 + 3,
      d: Math.random() * canvas.height,
      color: colors[Math.floor(Math.random() * colors.length)],
      tilt: Math.random() * 10 - 5,
      tiltAngleIncremental: Math.random() * 0.07 + 0.02,
      tiltAngle: 0,
      vx: Math.random() * 8 - 4,
      vy: Math.random() * -12 - 4
    });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    let activeParticles = 0;
    particles.forEach(p => {
      p.tiltAngle += p.tiltAngleIncremental;
      p.y += (Math.cos(p.tiltAngle) + 3 + p.r / 2) / 2 + p.vy * 0.05;
      p.x += p.vx * 0.95;
      p.vy += 0.25; // gravity

      // Draw particle
      ctx.beginPath();
      ctx.lineWidth = p.r;
      ctx.strokeStyle = p.color;
      ctx.moveTo(p.x + p.tilt + p.r / 2, p.y);
      ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 2);
      ctx.stroke();

      if (p.y < canvas.height && p.x > 0 && p.x < canvas.width) {
        activeParticles++;
      }
    });

    if (activeParticles > 0) {
      confettiAnimationId = requestAnimationFrame(draw);
    }
  }

  // Cancel any existing run
  if (confettiAnimationId) cancelAnimationFrame(confettiAnimationId);
  draw();
}

function stopConfetti() {
  if (confettiAnimationId) {
    cancelAnimationFrame(confettiAnimationId);
    confettiAnimationId = null;
  }
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// ----------------------------------------------------
// HELPER UTILITIES
// ----------------------------------------------------
function formatNumber(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function updateStatusBarTime() {
  const now = new Date();
  let hours = now.getHours();
  let minutes = now.getMinutes();
  minutes = minutes < 10 ? "0" + minutes : minutes;
  document.getElementById("statusTime").innerText = `${hours}:${minutes}`;
}

function showToast(message) {
  const toast = document.getElementById("toastMessage");
  toast.innerText = message;
  toast.classList.add("show");
  
  // Auto dismiss after 2.5 seconds
  setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

function adjustDeviceScale() {
  const container = document.querySelector(".device-container");
  if (!container) return;
  const viewportHeight = window.innerHeight;
  const viewportWidth = window.innerWidth;
  const targetHeight = 890;
  const targetWidth = 430;
  
  let scaleHeight = viewportHeight / targetHeight;
  let scaleWidth = viewportWidth / targetWidth;
  let finalScale = Math.min(1, Math.min(scaleHeight, scaleWidth)) * 0.98;
  
  container.style.transform = `scale(${finalScale})`;
  container.style.transformOrigin = "center center";
}

window.addEventListener("resize", adjustDeviceScale);
window.addEventListener("load", adjustDeviceScale);
