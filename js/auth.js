// Initialize demo data
function initializeData() {
  if (!localStorage.getItem("users")) {
    localStorage.setItem("users", JSON.stringify([]));
  }
  if (!localStorage.getItem("transactions")) {
    localStorage.setItem("transactions", JSON.stringify([]));
  }
  if (!localStorage.getItem("referrals")) {
    localStorage.setItem("referrals", JSON.stringify([]));
  }
  if (!localStorage.getItem("adminWallet")) {
    localStorage.setItem(
      "adminWallet",
      JSON.stringify({
        balance: 0,
        totalEarnings: 0,
        totalWithdrawals: 0,
        withdrawalHistory: [],
      })
    );
  }
  if (!localStorage.getItem("settings")) {
    const defaultSettings = {
      referralBonus: 50,
      welcomeBonus: 50,
      minWithdrawal: 100,
      minAddMoney: 100, // Increased minimum
      platformFeePercent: 5, // 5% platform fee (users pay extra)
      withdrawalFeePercent: 3, // 3% withdrawal fee
      minWithdrawalFee: 20, // Minimum ₹20 withdrawal fee
      maxDailyWithdrawal: 10000, // Max user can withdraw per day
      bonusLimitPerUser: 500, // Max bonus a user can earn
    };
    localStorage.setItem("settings", JSON.stringify(defaultSettings));
  }
}

initializeData();

// Generate unique referral code
function generateReferralCode() {
  return "REF" + Math.random().toString(36).substring(2, 8).toUpperCase();
}

// Show/Hide modals
function showSignup() {
  document.getElementById("authModal").classList.add("active");
  document.getElementById("loginForm").classList.remove("active");
  document.getElementById("signupForm").classList.add("active");
}

function showLogin() {
  document.getElementById("authModal").classList.add("active");
  document.getElementById("signupForm").classList.remove("active");
  document.getElementById("loginForm").classList.add("active");
}

function closeModal() {
  document.getElementById("authModal").classList.remove("active");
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

// Add to admin wallet
function addToAdminWallet(amount, description) {
  const adminWallet = JSON.parse(localStorage.getItem("adminWallet"));
  adminWallet.balance += amount;
  adminWallet.totalEarnings += amount;
  localStorage.setItem("adminWallet", JSON.stringify(adminWallet));
}

// Signup function
function signup(event) {
  event.preventDefault();

  const name = document.getElementById("signupName").value;
  const email = document.getElementById("signupEmail").value;
  const phone = document.getElementById("signupPhone").value;
  const password = document.getElementById("signupPassword").value;
  const referralCode = document.getElementById("signupReferral").value.trim();

  // Get existing users
  const users = JSON.parse(localStorage.getItem("users"));

  // Check if email already exists
  if (users.find((u) => u.email === email)) {
    showToast("Email already registered!", "error");
    return;
  }

  // Get settings
  const settings = JSON.parse(localStorage.getItem("settings"));

  // Create new user
  const newUser = {
    id: Date.now(),
    name,
    email,
    phone,
    password,
    referralCode: generateReferralCode(),
    referredBy: referralCode || null,
    wallet: settings.welcomeBonus,
    totalEarnings: settings.welcomeBonus,
    totalBonusEarned: settings.welcomeBonus,
    referrals: [],
    joinedAt: new Date().toISOString(),
  };

  users.push(newUser);
  localStorage.setItem("users", JSON.stringify(users));

  // Add welcome bonus transaction
  addTransaction(newUser.id, "credit", settings.welcomeBonus, "Welcome Bonus");

  // Process referral if code provided
  if (referralCode) {
    const referrer = users.find((u) => u.referralCode === referralCode);
    if (referrer) {
      // Check bonus limit
      if (referrer.totalBonusEarned < settings.bonusLimitPerUser) {
        // Add bonus to referrer
        referrer.wallet += settings.referralBonus;
        referrer.totalEarnings += settings.referralBonus;
        referrer.totalBonusEarned += settings.referralBonus;
        referrer.referrals.push({
          userId: newUser.id,
          name: newUser.name,
          date: new Date().toISOString(),
          bonus: settings.referralBonus,
        });

        // Update users
        localStorage.setItem("users", JSON.stringify(users));

        // Add transaction for referrer
        addTransaction(
          referrer.id,
          "credit",
          settings.referralBonus,
          `Referral Bonus from ${name}`
        );

        // Add referral record
        addReferral(referrer.id, newUser.id, settings.referralBonus);
      }
    }
  }

  showToast("Account created successfully! Please login.", "success");

  // Switch to login
  setTimeout(() => {
    showLogin();
  }, 1500);
}

// Login function
function login(event) {
  event.preventDefault();

  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;

  const users = JSON.parse(localStorage.getItem("users"));
  const user = users.find((u) => u.email === email && u.password === password);

  if (user) {
    localStorage.setItem("currentUser", JSON.stringify(user));
    showToast("Login successful!", "success");
    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 1000);
  } else {
    showToast("Invalid email or password!", "error");
  }
}

// Add transaction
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

// Add referral record
function addReferral(referrerId, referredId, bonus) {
  const referrals = JSON.parse(localStorage.getItem("referrals"));
  referrals.push({
    id: Date.now(),
    referrerId,
    referredId,
    bonus,
    date: new Date().toISOString(),
    status: "completed",
  });
  localStorage.setItem("referrals", JSON.stringify(referrals));
}

// Auto-show login on page load
window.addEventListener("load", () => {
  // Check if user is already logged in
  const currentUser = localStorage.getItem("currentUser");
  if (currentUser && window.location.pathname.includes("index.html")) {
    window.location.href = "dashboard.html";
  }
});
