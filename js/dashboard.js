// Check authentication
let currentUser = JSON.parse(localStorage.getItem("currentUser"));

if (!currentUser) {
  window.location.href = "index.html";
}

// Load dashboard data
function loadDashboard() {
  const users = JSON.parse(localStorage.getItem("users"));
  currentUser = users.find((u) => u.id === currentUser.id);
  localStorage.setItem("currentUser", JSON.stringify(currentUser));

  // Update user name
  document.getElementById("userName").textContent = currentUser.name;

  // Update stats
  document.getElementById("walletBalance").textContent =
    currentUser.wallet.toFixed(2);
  document.getElementById("walletBalanceBig").textContent =
    currentUser.wallet.toFixed(2);
  document.getElementById("totalReferrals").textContent =
    currentUser.referrals.length;
  document.getElementById("totalEarnings").textContent =
    currentUser.totalEarnings.toFixed(2);
  document.getElementById("pendingReferrals").textContent = 0;

  // Update referral code
  document.getElementById("referralCode").textContent =
    currentUser.referralCode;
  const referralLink = `${window.location.origin}/index.html?ref=${currentUser.referralCode}`;
  document.getElementById("referralLink").value = referralLink;

  // Load transactions
  loadTransactions();

  // Load referrals
  loadReferrals();

  // Update profile
  updateProfile();

  // Calculate totals
  calculateTotals();
}

// Calculate transaction totals
function calculateTotals() {
  const transactions = JSON.parse(localStorage.getItem("transactions"));
  const userTransactions = transactions.filter(
    (t) => t.userId === currentUser.id
  );

  const totalCredits = userTransactions
    .filter((t) => t.type === "credit")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalDebits = userTransactions
    .filter((t) => t.type === "debit")
    .reduce((sum, t) => sum + t.amount, 0);

  document.getElementById("totalCredits").textContent = totalCredits.toFixed(2);
  document.getElementById("totalDebits").textContent = totalDebits.toFixed(2);
}

// Load transactions
function loadTransactions(filter = "all") {
  const transactions = JSON.parse(localStorage.getItem("transactions"));
  let userTransactions = transactions.filter(
    (t) => t.userId === currentUser.id
  );

  if (filter !== "all") {
    userTransactions = userTransactions.filter((t) => t.type === filter);
  }

  userTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));

  // Recent transactions (last 5)
  const recentList = document.getElementById("recentTransactionsList");
  const recent = userTransactions.slice(0, 5);

  if (recent.length === 0) {
    recentList.innerHTML =
      '<div class="empty-state"><i class="fas fa-inbox"></i><p>No transactions yet</p></div>';
  } else {
    recentList.innerHTML = recent
      .map(
        (t) => `
            <div class="transaction-item">
                <div style="display: flex; align-items: center;">
                    <div class="transaction-icon ${t.type}">
                        <i class="fas fa-${
                          t.type === "credit" ? "arrow-down" : "arrow-up"
                        }"></i>
                    </div>
                    <div class="transaction-info">
                        <h4>${t.description}</h4>
                        <p>${new Date(t.date).toLocaleString()}</p>
                    </div>
                </div>
                <div class="transaction-amount ${t.type}">
                    ${t.type === "credit" ? "+" : "-"}₹${t.amount.toFixed(2)}
                </div>
            </div>
        `
      )
      .join("");
  }

  // All transactions
  const transactionsList = document.getElementById("transactionsList");
  if (userTransactions.length === 0) {
    transactionsList.innerHTML =
      '<div class="empty-state"><i class="fas fa-inbox"></i><p>No transactions found</p></div>';
  } else {
    transactionsList.innerHTML = userTransactions
      .map(
        (t) => `
            <div class="transaction-item">
                <div style="display: flex; align-items: center;">
                    <div class="transaction-icon ${t.type}">
                        <i class="fas fa-${
                          t.type === "credit" ? "arrow-down" : "arrow-up"
                        }"></i>
                    </div>
                    <div class="transaction-info">
                        <h4>${t.description}</h4>
                        <p>${new Date(t.date).toLocaleString()}</p>
                    </div>
                </div>
                <div class="transaction-amount ${t.type}">
                    ${t.type === "credit" ? "+" : "-"}₹${t.amount.toFixed(2)}
                </div>
            </div>
        `
      )
      .join("");
  }
}

// Load referrals
function loadReferrals() {
  const referralsList = document.getElementById("referralsList");

  if (currentUser.referrals.length === 0) {
    referralsList.innerHTML =
      '<div class="empty-state"><i class="fas fa-users"></i><p>No referrals yet. Start sharing your code!</p></div>';
  } else {
    referralsList.innerHTML = currentUser.referrals
      .map(
        (r) => `
            <div class="referral-item">
                <div>
                    <h4><i class="fas fa-user"></i> ${r.name}</h4>
                    <p>${new Date(r.date).toLocaleString()}</p>
                </div>
                <div class="transaction-amount credit">
                    +₹${r.bonus.toFixed(2)}
                </div>
            </div>
        `
      )
      .join("");
  }
}

// Update profile
function updateProfile() {
  document.getElementById("profileName").textContent = currentUser.name;
  document.getElementById("profileEmail").textContent = currentUser.email;
  document.getElementById("profilePhone").textContent = currentUser.phone;
  document.getElementById("profileJoined").textContent = new Date(
    currentUser.joinedAt
  ).toLocaleDateString();
  document.getElementById("profileReferralCode").textContent =
    currentUser.referralCode;

  if (currentUser.referredBy) {
    const users = JSON.parse(localStorage.getItem("users"));
    const referrer = users.find(
      (u) => u.referralCode === currentUser.referredBy
    );
    if (referrer) {
      document.getElementById("profileReferredBy").textContent = referrer.name;
    }
  }
}

// Show sections
function showSection(sectionId) {
  document.querySelectorAll(".content-section").forEach((section) => {
    section.classList.remove("active");
  });
  document.getElementById(sectionId).classList.add("active");

  document.querySelectorAll(".sidebar-menu li").forEach((li) => {
    li.classList.remove("active");
  });
  event.target.classList.add("active");
}

// Copy referral code
function copyReferralCode() {
  const code = currentUser.referralCode;
  navigator.clipboard.writeText(code);
  showToast("Referral code copied!", "success");
}

// Copy referral link
function copyReferralLink() {
  const link = document.getElementById("referralLink").value;
  navigator.clipboard.writeText(link);
  showToast("Referral link copied!", "success");
}

// Share functions
function shareWhatsApp() {
  const text = `Join ReferEarn and get ₹50 welcome bonus! Use my referral code: ${currentUser.referralCode}`;
  const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
  window.open(url, "_blank");
}

function shareFacebook() {
  const url = `${window.location.origin}/index.html?ref=${currentUser.referralCode}`;
  const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    url
  )}`;
  window.open(fbUrl, "_blank");
}

function shareTwitter() {
  const text = `Join ReferEarn and get ₹50 welcome bonus! Use my referral code: ${currentUser.referralCode}`;
  const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    text
  )}`;
  window.open(url, "_blank");
}

// Add money modal
function showAddMoneyModal() {
  document.getElementById("addMoneyModal").classList.add("active");
}

function closeAddMoneyModal() {
  document.getElementById("addMoneyModal").classList.remove("active");
}

function setAmount(amount) {
  document.getElementById("addMoneyAmount").value = amount;
}

// Add money function - USERS PAY PLATFORM FEE SEPARATELY
function addMoney(event) {
  event.preventDefault();

  const amount = parseFloat(document.getElementById("addMoneyAmount").value);
  const settings = JSON.parse(localStorage.getItem("settings"));

  if (amount < settings.minAddMoney) {
    showToast(`Minimum add money amount is ₹${settings.minAddMoney}`, "error");
    return;
  }

  // Calculate platform fee (user pays extra)
  const platformFee = (amount * settings.platformFeePercent) / 100;
  const totalToPay = amount + platformFee;

  // Show confirmation
  if (
    !confirm(
      `Amount to add: ₹${amount}\nPlatform Fee (${
        settings.platformFeePercent
      }%): ₹${platformFee.toFixed(2)}\n\nTotal to Pay: ₹${totalToPay.toFixed(
        2
      )}\n\nProceed with payment?`
    )
  ) {
    return;
  }

  // Simulate payment gateway
  showToast("Processing payment...", "warning");

  setTimeout(() => {
    // Update user wallet (full amount)
    const users = JSON.parse(localStorage.getItem("users"));
    const user = users.find((u) => u.id === currentUser.id);
    user.wallet += amount;
    localStorage.setItem("users", JSON.stringify(users));

    // Add platform fee to admin wallet
    const adminWallet = JSON.parse(localStorage.getItem("adminWallet"));
    adminWallet.balance += platformFee;
    adminWallet.totalEarnings += platformFee;
    localStorage.setItem("adminWallet", JSON.stringify(adminWallet));

    // Add transaction for user
    addTransaction(
      currentUser.id,
      "credit",
      amount,
      `Added Money (Fee: ₹${platformFee.toFixed(2)})`
    );

    showToast(
      `₹${amount} added successfully! (Paid ₹${totalToPay.toFixed(
        2
      )} including fee)`,
      "success"
    );
    closeAddMoneyModal();
    loadDashboard();

    document.getElementById("addMoneyAmount").value = "";
  }, 2000);
}

// Withdraw modal
function showWithdrawModal() {
  document.getElementById("availableBalance").textContent =
    currentUser.wallet.toFixed(2);
  document.getElementById("withdrawModal").classList.add("active");
}

function closeWithdrawModal() {
  document.getElementById("withdrawModal").classList.remove("active");
}

// Withdraw function - ADMIN EARNS FEE
function withdrawMoney(event) {
  event.preventDefault();

  const amount = parseFloat(document.getElementById("withdrawAmount").value);
  const account = document.getElementById("withdrawAccount").value;
  const settings = JSON.parse(localStorage.getItem("settings"));

  if (amount < settings.minWithdrawal) {
    showToast(
      `Minimum withdrawal amount is ₹${settings.minWithdrawal}`,
      "error"
    );
    return;
  }

  // Calculate withdrawal fee
  const withdrawalFee = Math.max(
    (amount * settings.withdrawalFeePercent) / 100,
    settings.minWithdrawalFee
  );

  const totalDeduction = amount + withdrawalFee;

  if (totalDeduction > currentUser.wallet) {
    showToast(
      `Insufficient balance! You need ₹${totalDeduction.toFixed(
        2
      )} (Amount + Fee: ₹${withdrawalFee.toFixed(2)})`,
      "error"
    );
    return;
  }

  // Show confirmation
  if (
    !confirm(
      `Withdrawal Amount: ₹${amount}\nProcessing Fee (${
        settings.withdrawalFeePercent
      }%): ₹${withdrawalFee.toFixed(
        2
      )}\n\nTotal Deduction: ₹${totalDeduction.toFixed(
        2
      )}\n\nYou will receive: ₹${amount}\n\nConfirm withdrawal?`
    )
  ) {
    return;
  }

  // Update user wallet
  const users = JSON.parse(localStorage.getItem("users"));
  const user = users.find((u) => u.id === currentUser.id);
  user.wallet -= totalDeduction;
  localStorage.setItem("users", JSON.stringify(users));

  // Add withdrawal fee to admin wallet
  const adminWallet = JSON.parse(localStorage.getItem("adminWallet"));
  adminWallet.balance += withdrawalFee;
  adminWallet.totalEarnings += withdrawalFee;
  localStorage.setItem("adminWallet", JSON.stringify(adminWallet));

  // Add transaction
  addTransaction(
    currentUser.id,
    "debit",
    totalDeduction,
    `Withdrawal to ${account} (Fee: ₹${withdrawalFee.toFixed(2)})`
  );

  showToast("Withdrawal request submitted!", "success");
  closeWithdrawModal();
  loadDashboard();

  document.getElementById("withdrawAmount").value = "";
  document.getElementById("withdrawAccount").value = "";
}

// Filter transactions
function filterTransactions(type) {
  loadTransactions(type);

  document.querySelectorAll(".filter-tab").forEach((tab) => {
    tab.classList.remove("active");
  });
  event.target.classList.add("active");
}

// Logout
function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "index.html";
}

// Toast function
function showToast(message, type = "success") {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.className = `toast ${type} show`;

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// Add transaction helper
function addTransaction(userId, type, amount, description) {
  const transactions = JSON.parse(localStorage.getItem("transactions"));
  transactions.push({
    id: Date.now(),
    userId,
    type,
    amount,
    description,
    date: new Date().toISOString(),
    status: "completed",
  });
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

// Load dashboard on page load
window.addEventListener("load", loadDashboard);

// Auto-fill referral code from URL
window.addEventListener("load", () => {
  const urlParams = new URLSearchParams(window.location.search);
  const refCode = urlParams.get("ref");
  if (refCode) {
    document.getElementById("signupReferral").value = refCode;
    showSignup();
  }
});
