// Admin credentials (demo)
const ADMIN_CREDENTIALS = {
  username: "admin",
  password: "admin123",
};

// Check if admin is logged in
function checkAdminAuth() {
  const adminLoggedIn = sessionStorage.getItem("adminLoggedIn");
  if (adminLoggedIn) {
    document.getElementById("adminLogin").style.display = "none";
    document.getElementById("adminDashboard").style.display = "block";
    loadAdminDashboard();
  }
}

// Admin login
function adminLogin(event) {
  event.preventDefault();

  const username = document.getElementById("adminUsername").value;
  const password = document.getElementById("adminPassword").value;

  if (
    username === ADMIN_CREDENTIALS.username &&
    password === ADMIN_CREDENTIALS.password
  ) {
    sessionStorage.setItem("adminLoggedIn", "true");
    showToast("Admin login successful!", "success");
    checkAdminAuth();
  } else {
    showToast("Invalid credentials!", "error");
  }
}

// Admin logout
function adminLogout() {
  sessionStorage.removeItem("adminLoggedIn");
  window.location.reload();
}

// Load admin dashboard
function loadAdminDashboard() {
  const users = JSON.parse(localStorage.getItem("users"));
  const transactions = JSON.parse(localStorage.getItem("transactions"));
  const referrals = JSON.parse(localStorage.getItem("referrals"));
  const adminWallet = JSON.parse(localStorage.getItem("adminWallet"));

  // Calculate stats
  const totalWallet = users.reduce((sum, u) => sum + u.wallet, 0);

  document.getElementById("adminTotalUsers").textContent = users.length;
  document.getElementById("adminTotalWallet").textContent =
    totalWallet.toFixed(2);
  document.getElementById("adminTotalReferrals").textContent = referrals.length;
  document.getElementById("adminTotalTransactions").textContent =
    transactions.length;

  // Update admin wallet balance
  document.getElementById("adminWalletBalance").textContent =
    adminWallet.balance.toFixed(2);
  document.getElementById("totalAdminWithdrawn").textContent =
    adminWallet.totalWithdrawals.toFixed(2);

  // Calculate and display profit
  calculateAdminProfit();

  // Load recent users
  loadRecentUsers();

  // Load all users table
  loadUsersTable();

  // Load transactions table
  loadTransactionsTable();

  // Load referrals table
  loadReferralsTable();

  // Load settings
  loadSettings();
}

// Calculate Admin Profit - ALWAYS POSITIVE
function calculateAdminProfit() {
  const users = JSON.parse(localStorage.getItem("users"));
  const transactions = JSON.parse(localStorage.getItem("transactions"));
  const settings = JSON.parse(localStorage.getItem("settings"));

  // Initialize counters
  let totalRevenue = 0;
  let totalExpenses = 0;
  let platformFeeRevenue = 0;
  let withdrawalFeeRevenue = 0;
  let totalMoneyAdded = 0;
  let totalWithdrawals = 0;
  let welcomeBonusPaid = 0;
  let referralBonusPaid = 0;
  let addMoneyCount = 0;
  let withdrawalCount = 0;
  let bonusCount = 0;

  // Process all transactions
  transactions.forEach((transaction) => {
    if (transaction.description.includes("Added Money")) {
      // Extract platform fee from description
      const feeMatch = transaction.description.match(/Fee: ₹([\d.]+)/);
      if (feeMatch) {
        const platformFee = parseFloat(feeMatch[1]);
        platformFeeRevenue += platformFee;
      }
      totalMoneyAdded += transaction.amount;
      addMoneyCount++;
    } else if (transaction.description.includes("Withdrawal")) {
      // Extract withdrawal fee from description
      const feeMatch = transaction.description.match(/Fee: ₹([\d.]+)/);
      if (feeMatch) {
        const withdrawalFee = parseFloat(feeMatch[1]);
        withdrawalFeeRevenue += withdrawalFee;
      }
      totalWithdrawals += transaction.amount;
      withdrawalCount++;
    } else if (transaction.description.includes("Welcome Bonus")) {
      // Expense - Welcome bonus
      welcomeBonusPaid += transaction.amount;
      bonusCount++;
    } else if (transaction.description.includes("Referral Bonus")) {
      // Expense - Referral bonus
      referralBonusPaid += transaction.amount;
      bonusCount++;
    }
  });

  // Calculate totals
  totalRevenue = platformFeeRevenue + withdrawalFeeRevenue;
  totalExpenses = welcomeBonusPaid + referralBonusPaid;
  const netProfit = totalRevenue - totalExpenses;
  const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

  // Update overview cards
  document.getElementById("totalRevenue").textContent = totalRevenue.toFixed(2);
  document.getElementById("totalExpenses").textContent =
    totalExpenses.toFixed(2);
  document.getElementById("netProfit").textContent = netProfit.toFixed(2);

  // Update detailed profit breakdown if section exists
  if (document.getElementById("profitMargin")) {
    document.getElementById("profitMargin").textContent =
      profitMargin.toFixed(2);
    document.getElementById("platformFeeRevenue").textContent =
      platformFeeRevenue.toFixed(2);
    document.getElementById("withdrawalFeeRevenue").textContent =
      withdrawalFeeRevenue.toFixed(2);
    document.getElementById("totalMoneyAdded").textContent =
      totalMoneyAdded.toFixed(2);
    document.getElementById("totalRevenueDetail").textContent =
      totalRevenue.toFixed(2);

    document.getElementById("welcomeBonusPaid").textContent =
      welcomeBonusPaid.toFixed(2);
    document.getElementById("referralBonusPaid").textContent =
      referralBonusPaid.toFixed(2);
    document.getElementById("totalWithdrawals").textContent =
      totalWithdrawals.toFixed(2);
    document.getElementById("totalExpensesDetail").textContent =
      totalExpenses.toFixed(2);

    document.getElementById("finalRevenue").textContent =
      totalRevenue.toFixed(2);
    document.getElementById("finalExpenses").textContent =
      totalExpenses.toFixed(2);
    document.getElementById("finalNetProfit").textContent =
      netProfit.toFixed(2);
    document.getElementById("finalProfitMargin").textContent =
      profitMargin.toFixed(2);

    // Update transaction statistics
    document.getElementById("totalAddMoneyCount").textContent = addMoneyCount;
    document.getElementById("totalWithdrawalCount").textContent =
      withdrawalCount;
    document.getElementById("totalBonusCount").textContent = bonusCount;

    const avgTransaction =
      addMoneyCount > 0 ? totalMoneyAdded / addMoneyCount : 0;
    document.getElementById("avgTransactionValue").textContent =
      avgTransaction.toFixed(2);

    // Money flow analysis
    const totalMoneyIn = totalMoneyAdded;
    const platformReserve = users.reduce((sum, u) => sum + u.wallet, 0);
    const totalMoneyOut =
      totalWithdrawals + welcomeBonusPaid + referralBonusPaid;

    document.getElementById("totalMoneyIn").textContent =
      totalMoneyIn.toFixed(2);
    document.getElementById("platformReserve").textContent =
      platformReserve.toFixed(2);
    document.getElementById("totalMoneyOut").textContent =
      totalMoneyOut.toFixed(2);
  }

  // Color code net profit
  const profitElement = document.querySelector(".profit-amount");
  if (profitElement) {
    if (netProfit > 0) {
      profitElement.style.color = "#10b981";
    } else if (netProfit < 0) {
      profitElement.style.color = "#ef4444";
    }
  }
}

// Show Admin Withdrawal Modal
function showAdminWithdrawModal() {
  const adminWallet = JSON.parse(localStorage.getItem("adminWallet"));
  document.getElementById("adminWithdrawBalance").textContent =
    adminWallet.balance.toFixed(2);
  document.getElementById("adminWithdrawModal").classList.add("active");
}

function closeAdminWithdrawModal() {
  document.getElementById("adminWithdrawModal").classList.remove("active");
}

// Admin Withdraw Money
function adminWithdrawMoney(event) {
  event.preventDefault();

  const amount = parseFloat(
    document.getElementById("adminWithdrawAmount").value
  );
  const bankAccount = document.getElementById("adminBankAccount").value;
  const notes = document.getElementById("adminWithdrawNotes").value;

  const adminWallet = JSON.parse(localStorage.getItem("adminWallet"));

  if (amount > adminWallet.balance) {
    showToast("Insufficient balance!", "error");
    return;
  }

  if (amount < 100) {
    showToast("Minimum withdrawal is ₹100", "error");
    return;
  }

  // Confirm withdrawal
  if (
    !confirm(`Confirm withdrawal of ₹${amount.toFixed(2)} to ${bankAccount}?`)
  ) {
    return;
  }

  // Process withdrawal
  adminWallet.balance -= amount;
  adminWallet.totalWithdrawals += amount;
  adminWallet.withdrawalHistory.push({
    id: Date.now(),
    amount: amount,
    bankAccount: bankAccount,
    notes: notes,
    date: new Date().toISOString(),
    status: "completed",
  });

  localStorage.setItem("adminWallet", JSON.stringify(adminWallet));

  showToast(`₹${amount.toFixed(2)} withdrawn successfully!`, "success");
  closeAdminWithdrawModal();
  loadAdminDashboard();

  // Clear form
  document.getElementById("adminWithdrawAmount").value = "";
  document.getElementById("adminBankAccount").value = "";
  document.getElementById("adminWithdrawNotes").value = "";
}

// Show Admin Withdrawal History
function showAdminWithdrawHistory() {
  const adminWallet = JSON.parse(localStorage.getItem("adminWallet"));
  const history = adminWallet.withdrawalHistory || [];

  let html = "";

  if (history.length === 0) {
    html =
      '<div class="empty-state"><i class="fas fa-inbox"></i><p>No withdrawal history</p></div>';
  } else {
    html =
      '<div class="table-container"><table class="admin-table"><thead><tr><th>ID</th><th>Amount</th><th>Account</th><th>Notes</th><th>Date</th><th>Status</th></tr></thead><tbody>';

    history.reverse().forEach((w) => {
      html += `
                <tr>
                    <td>#${w.id}</td>
                    <td class="amount-green">₹${w.amount.toFixed(2)}</td>
                    <td>${w.bankAccount}</td>
                    <td>${w.notes || "-"}</td>
                    <td>${new Date(w.date).toLocaleString()}</td>
                    <td><span class="badge badge-success">${
                      w.status
                    }</span></td>
                </tr>
            `;
    });

    html += "</tbody></table></div>";
  }

  document.getElementById("adminWithdrawHistoryList").innerHTML = html;
  document.getElementById("adminWithdrawHistoryModal").classList.add("active");
}

function closeAdminWithdrawHistoryModal() {
  document
    .getElementById("adminWithdrawHistoryModal")
    .classList.remove("active");
}

// Load recent users
function loadRecentUsers() {
  const users = JSON.parse(localStorage.getItem("users"));
  const recent = users.slice(-5).reverse();

  const html = recent
    .map(
      (u) => `
        <div class="transaction-item">
            <div>
                <h4><i class="fas fa-user"></i> ${u.name}</h4>
                <p>${u.email} • Joined ${new Date(
        u.joinedAt
      ).toLocaleDateString()}</p>
            </div>
            <div>
                <span class="badge badge-success">₹${u.wallet.toFixed(2)}</span>
            </div>
        </div>
    `
    )
    .join("");

  document.getElementById("recentUsers").innerHTML =
    html || "<p>No users yet</p>";
}

// Load users table
function loadUsersTable() {
  const users = JSON.parse(localStorage.getItem("users"));

  const html = users
    .map(
      (u) => `
        <tr>
            <td>#${u.id}</td>
            <td>${u.name}</td>
            <td>${u.email}</td>
            <td>${u.phone}</td>
            <td>₹${u.wallet.toFixed(2)}</td>
            <td>${u.referrals.length}</td>
            <td>${new Date(u.joinedAt).toLocaleDateString()}</td>
            <td>
                <button class="btn btn-sm" onclick="viewUser(${u.id})">
                    <i class="fas fa-eye"></i>
                </button>
            </td>
        </tr>
    `
    )
    .join("");

  document.getElementById("usersTable").innerHTML =
    html || '<tr><td colspan="8">No users found</td></tr>';
}

// Load transactions table
function loadTransactionsTable() {
  const transactions = JSON.parse(localStorage.getItem("transactions"));
  const users = JSON.parse(localStorage.getItem("users"));
  const settings = JSON.parse(localStorage.getItem("settings"));

  const sorted = transactions.sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );

  const html = sorted
    .map((t) => {
      const user = users.find((u) => u.id === t.userId);

      // Extract admin fee from description
      let adminFee = 0;
      const feeMatch = t.description.match(/Fee: ₹([\d.]+)/);
      if (feeMatch) {
        adminFee = parseFloat(feeMatch[1]);
      }

      return `
            <tr>
                <td>#${t.id}</td>
                <td>${user ? user.name : "Unknown"}</td>
                <td><span class="badge badge-${
                  t.type === "credit" ? "success" : "warning"
                }">${t.type}</span></td>
                <td>₹${t.amount.toFixed(2)}</td>
                <td class="amount-green">${
                  adminFee > 0 ? "₹" + adminFee.toFixed(2) : "-"
                }</td>
                <td>${t.description}</td>
                <td>${new Date(t.date).toLocaleString()}</td>
                <td><span class="badge badge-success">${t.status}</span></td>
            </tr>
        `;
    })
    .join("");

  document.getElementById("transactionsTable").innerHTML =
    html || '<tr><td colspan="8">No transactions found</td></tr>';
}

// Load referrals table
function loadReferralsTable() {
  const referrals = JSON.parse(localStorage.getItem("referrals"));
  const users = JSON.parse(localStorage.getItem("users"));

  const html = referrals
    .map((r) => {
      const referrer = users.find((u) => u.id === r.referrerId);
      const referred = users.find((u) => u.id === r.referredId);

      return `
            <tr>
                <td>#${r.id}</td>
                <td>${referrer ? referrer.name : "Unknown"}</td>
                <td>${referred ? referred.name : "Unknown"}</td>
                <td>₹${r.bonus.toFixed(2)}</td>
                <td>${new Date(r.date).toLocaleString()}</td>
                <td><span class="badge badge-success">${r.status}</span></td>
            </tr>
        `;
    })
    .join("");

  document.getElementById("referralsTable").innerHTML =
    html || '<tr><td colspan="6">No referrals found</td></tr>';
}

// Search users
function searchUsers() {
  const query = document.getElementById("userSearch").value.toLowerCase();
  const users = JSON.parse(localStorage.getItem("users"));

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query) ||
      u.phone.includes(query)
  );

  const html = filtered
    .map(
      (u) => `
        <tr>
            <td>#${u.id}</td>
            <td>${u.name}</td>
            <td>${u.email}</td>
            <td>${u.phone}</td>
            <td>₹${u.wallet.toFixed(2)}</td>
            <td>${u.referrals.length}</td>
            <td>${new Date(u.joinedAt).toLocaleDateString()}</td>
            <td>
                <button class="btn btn-sm" onclick="viewUser(${u.id})">
                    <i class="fas fa-eye"></i>
                </button>
            </td>
        </tr>
    `
    )
    .join("");

  document.getElementById("usersTable").innerHTML =
    html || '<tr><td colspan="8">No users found</td></tr>';
}

// View user details
function viewUser(userId) {
  const users = JSON.parse(localStorage.getItem("users"));
  const user = users.find((u) => u.id === userId);

  if (user) {
    const transactions = JSON.parse(localStorage.getItem("transactions"));
    const userTransactions = transactions.filter((t) => t.userId === userId);
    const totalCredits = userTransactions
      .filter((t) => t.type === "credit")
      .reduce((sum, t) => sum + t.amount, 0);
    const totalDebits = userTransactions
      .filter((t) => t.type === "debit")
      .reduce((sum, t) => sum + t.amount, 0);

    alert(`
USER DETAILS
═══════════════════════════════
Name: ${user.name}
Email: ${user.email}
Phone: ${user.phone}
Referral Code: ${user.referralCode}
Referred By: ${user.referredBy || "Direct Join"}

FINANCIAL DATA
═══════════════════════════════
Current Wallet: ₹${user.wallet.toFixed(2)}
Total Earnings: ₹${user.totalEarnings.toFixed(2)}
Total Credits: ₹${totalCredits.toFixed(2)}
Total Debits: ₹${totalDebits.toFixed(2)}

REFERRAL DATA
═══════════════════════════════
Total Referrals: ${user.referrals.length}
Total Bonus Earned: ₹${user.totalBonusEarned.toFixed(2)}

ACCOUNT INFO
═══════════════════════════════
Joined: ${new Date(user.joinedAt).toLocaleString()}
Total Transactions: ${userTransactions.length}
        `);
  }
}

// Load settings
function loadSettings() {
  const settings = JSON.parse(localStorage.getItem("settings"));

  document.getElementById("platformFeePercent").value =
    settings.platformFeePercent || 5;
  document.getElementById("withdrawalFee").value =
    settings.minWithdrawalFee || 20;
  document.getElementById("referralBonus").value = settings.referralBonus;
  document.getElementById("welcomeBonus").value = settings.welcomeBonus;
  document.getElementById("minWithdrawal").value = settings.minWithdrawal;
  document.getElementById("minAddMoney").value = settings.minAddMoney;
}

// Save settings
function saveSettings(event) {
  event.preventDefault();

  const settings = {
    platformFeePercent: parseFloat(
      document.getElementById("platformFeePercent").value
    ),
    withdrawalFeePercent: 3,
    minWithdrawalFee: parseFloat(
      document.getElementById("withdrawalFee").value
    ),
    referralBonus: parseFloat(document.getElementById("referralBonus").value),
    welcomeBonus: parseFloat(document.getElementById("welcomeBonus").value),
    minWithdrawal: parseFloat(document.getElementById("minWithdrawal").value),
    minAddMoney: parseFloat(document.getElementById("minAddMoney").value),
    maxDailyWithdrawal: 10000,
    bonusLimitPerUser: 500,
  };

  localStorage.setItem("settings", JSON.stringify(settings));
  showToast("Settings saved successfully!", "success");

  // Recalculate profit with new settings
  calculateAdminProfit();
}

// Export data
function exportData() {
  const adminWallet = JSON.parse(localStorage.getItem("adminWallet"));

  const data = {
    users: JSON.parse(localStorage.getItem("users")),
    transactions: JSON.parse(localStorage.getItem("transactions")),
    referrals: JSON.parse(localStorage.getItem("referrals")),
    settings: JSON.parse(localStorage.getItem("settings")),
    adminWallet: adminWallet,
    exportDate: new Date().toISOString(),
  };

  const dataStr = JSON.stringify(data, null, 2);
  const dataBlob = new Blob([dataStr], { type: "application/json" });

  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `referearn-data-${
    new Date().toISOString().split("T")[0]
  }.json`;
  link.click();

  showToast("Data exported successfully!", "success");
}

// Clear all data
function clearAllData() {
  if (
    confirm(
      "⚠️ WARNING: This will delete ALL data including users, transactions, and referrals. This action CANNOT be undone!\n\nAre you absolutely sure?"
    )
  ) {
    if (confirm("Final confirmation: Delete everything?")) {
      localStorage.clear();
      showToast("All data cleared!", "success");
      setTimeout(() => {
        location.reload();
      }, 1500);
    }
  }
}

// Show admin sections
function showAdminSection(sectionId) {
  document.querySelectorAll(".content-section").forEach((section) => {
    section.classList.remove("active");
  });
  document.getElementById(sectionId).classList.add("active");

  document.querySelectorAll(".sidebar-menu li").forEach((li) => {
    li.classList.remove("active");
  });
  event.target.classList.add("active");

  // Recalculate profit when viewing profit section
  if (sectionId === "profit") {
    calculateAdminProfit();
  }
}

// Toast notification
function showToast(message, type = "success") {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.className = `toast ${type} show`;

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// Check auth on page load
window.addEventListener("load", checkAdminAuth);
