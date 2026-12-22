
import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Plus,
  Search,
  Bell,
  Menu,
  X,
  Pencil,
  Trash2,
  CalendarDays,
  ArrowUpRight,
  ArrowDownRight,
  ReceiptText,
  ChartPie,
  Settings,
  CircleDollarSign,
  ChevronDown,
  LogOut,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import "./App.css";
import Auth from "./Auth";

// Always return a valid local YYYY-MM-DD date
const getLocalISODate = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const initialForm = {
  expenseId: "",
  type: "expense",
  amount: "",
  category: "",
  description: "",
  date: getLocalISODate(),
};

const categories = [
  "Salary",
  "Food",
  "Transport",
  "Shopping",
  "Entertainment",
  "Bills",
  "Health",
  "Education",
  "Other",
];

const chartColors = [
  "#6366f1",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#06b6d4",
  "#8b5cf6",
  "#ec4899",
  "#64748b",
];

// Each account has separate localStorage data
const getTransactionsKey = (email) =>
  `transactions_${String(email || "").trim().toLowerCase()}`;

const readUserTransactions = (email) => {
  if (!email) return [];

  const storageKey = getTransactionsKey(email);

  try {
    const saved = localStorage.getItem(storageKey);

    if (saved !== null) {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    }

    // Migrate old transactions one time
    const oldTransactions = localStorage.getItem("transactions");

    if (oldTransactions !== null) {
      const parsed = JSON.parse(oldTransactions);
      const safeTransactions = Array.isArray(parsed) ? parsed : [];

      localStorage.setItem(
        storageKey,
        JSON.stringify(safeTransactions)
      );

      localStorage.removeItem("transactions");

      return safeTransactions;
    }
  } catch (error) {
    console.error("Unable to read saved transactions:", error);
  }

  return [];
};

const writeUserTransactions = (email, items) => {
  if (!email) {
    throw new Error("Please login before saving transactions.");
  }

  localStorage.setItem(
    getTransactionsKey(email),
    JSON.stringify(items)
  );
};

function App() {
  // Logged-in user session
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("expenseSession") || "null"
      );
    } catch {
      return null;
    }
  });

  // Transaction form
  const [transaction, setTransaction] = useState(initialForm);

  // User transactions
  const [transactions, setTransactions] = useState(() => {
    try {
      const session = JSON.parse(
        localStorage.getItem("expenseSession") || "null"
      );

      if (session?.email) {
        return readUserTransactions(session.email);
      }

      const saved = localStorage.getItem("transactions");
      const parsed = saved ? JSON.parse(saved) : [];

      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error("Unable to load transactions:", error);
      return [];
    }
  });

  const [editId, setEditId] = useState(null);

  // Search states
  const [searchType, setSearchType] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Dashboard states
  const [selectedMonth, setSelectedMonth] = useState(
    getLocalISODate().slice(0, 7)
  );

  const [activePage, setActivePage] = useState("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);

  // Notification and settings states
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Dark mode
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("fintrack-dark-mode") === "true";
  });

  // Login
  const handleLogin = (user) => {
    const safeUser = {
      name: user.name,
      email: user.email,
    };

    localStorage.setItem(
      "expenseSession",
      JSON.stringify(safeUser)
    );

    setCurrentUser(safeUser);
    setTransactions(readUserTransactions(safeUser.email));

    setTransaction({
      ...initialForm,
      date: getLocalISODate(),
    });

    setEditId(null);
  };

  // Logout
  const handleLogout = () => {
    const confirmed = window.confirm(
      "Are you sure you want to logout?"
    );

    if (!confirmed) return;

    localStorage.removeItem("expenseSession");

    setCurrentUser(null);
    setTransactions([]);
    setTransaction({
      ...initialForm,
      date: getLocalISODate(),
    });

    setEditId(null);
    setShowNotifications(false);
    setShowSettings(false);
    setActivePage("dashboard");
  };

  // Apply dark mode
  useEffect(() => {
    document.body.classList.toggle("dark-mode", darkMode);

    localStorage.setItem(
      "fintrack-dark-mode",
      String(darkMode)
    );
  }, [darkMode]);

  // Format amount
  const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    });
  };

  // Form input change
  const handleChange = (e) => {
    const { name, value } = e.target;

    setTransaction((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Add or update transaction
  const handleSubmit = (e) => {
    e.preventDefault();

    const expenseId = transaction.expenseId.trim();
    const amount = Number(transaction.amount);
    const category = transaction.category.trim();
    const description = transaction.description.trim();
    const date = transaction.date;

    // Expense ID validation
    if (!expenseId) {
      alert("Please enter Expense ID");
      return;
    }

    // Duplicate ID validation
    const duplicateId = transactions.some(
      (item) =>
        String(item.expenseId ?? "").toLowerCase() ===
          expenseId.toLowerCase() &&
        item.id !== editId
    );

    if (duplicateId) {
      alert("Expense ID already exists!");
      return;
    }

    // Amount validation
    if (
      transaction.amount === "" ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      alert("Amount must be greater than zero");
      return;
    }

    // Category validation
    if (!category) {
      alert("Please select a category");
      return;
    }

    // Description validation
    if (!description) {
      alert("Please enter description");
      return;
    }

    // Date format validation
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      alert("Please enter a valid date");
      return;
    }

    // Validate actual calendar date without timezone conversion
    const [year, month, day] = date.split("-").map(Number);

    const selectedDate = new Date(year, month - 1, day);

    if (
      selectedDate.getFullYear() !== year ||
      selectedDate.getMonth() !== month - 1 ||
      selectedDate.getDate() !== day
    ) {
      alert("Please enter a valid date");
      return;
    }

    // Future date validation
    if (date > getLocalISODate()) {
      alert("Future dates are not allowed");
      return;
    }

    // Complete transaction data
    const transactionData = {
      ...transaction,
      expenseId,
      type: transaction.type === "income" ? "income" : "expense",
      amount,
      category,
      description,
      date,
    };

    // Add or update
    const nextTransactions =
      editId !== null
        ? transactions.map((item) =>
            item.id === editId
              ? { ...item, ...transactionData }
              : item
          )
        : [
            ...transactions,
            {
              id: Date.now(),
              ...transactionData,
            },
          ];

    // Save before showing success message
    try {
      writeUserTransactions(
        currentUser?.email,
        nextTransactions
      );

      setTransactions(nextTransactions);
    } catch (error) {
      console.error("Unable to save transaction:", error);

      alert(
        "Transaction could not be saved. Please check browser storage and try again."
      );

      return;
    }

    // Success message
    if (editId !== null) {
      alert("Transaction updated successfully!");
    } else {
      alert("Transaction added successfully!");
    }

    // Reset form
    setTransaction({
      ...initialForm,
      date: getLocalISODate(),
    });

    setEditId(null);
  };

  // Edit transaction
  const handleEdit = (item) => {
    setTransaction({
      expenseId: item.expenseId ?? "",
      type: item.type === "income" ? "income" : "expense",
      amount: item.amount ?? "",
      category: item.category ?? "",
      description: item.description ?? "",
      date: item.date ?? getLocalISODate(),
    });

    setEditId(item.id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });

    setActivePage("transactions");
  };

  // Cancel edit
  const handleCancelEdit = () => {
    setEditId(null);

    setTransaction({
      ...initialForm,
      date: getLocalISODate(),
    });
  };

  // Delete transaction
  const handleDelete = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (!confirmDelete) return;

    const nextTransactions = transactions.filter(
      (item) => item.id !== id
    );

    try {
      writeUserTransactions(
        currentUser?.email,
        nextTransactions
      );

      setTransactions(nextTransactions);
    } catch (error) {
      console.error("Unable to delete transaction:", error);

      alert("Transaction could not be deleted. Please try again.");
      return;
    }

    if (editId === id) {
      handleCancelEdit();
    }
  };

  // Clear all data
  const handleClearData = () => {
    const confirmClear = window.confirm(
      "Are you sure? All transactions will be deleted permanently."
    );

    if (!confirmClear) return;

    try {
      writeUserTransactions(currentUser?.email, []);

      setTransactions([]);
    } catch (error) {
      console.error("Unable to clear transactions:", error);

      alert("Could not clear transactions. Please try again.");
      return;
    }

    handleCancelEdit();
    setShowSettings(false);
  };

  // Dashboard calculations
  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce(
      (total, item) => total + Number(item.amount || 0),
      0
    );

  const totalExpense = transactions
    .filter((item) => item.type === "expense")
    .reduce(
      (total, item) => total + Number(item.amount || 0),
      0
    );

  const totalBalance = totalIncome - totalExpense;
  const savings = totalBalance;

  // Expense transactions
  const expenseTransactions = transactions.filter(
    (item) => item.type === "expense"
  );

  // Category summary
  const categorySummary = expenseTransactions.reduce(
    (summary, item) => {
      const category = item.category || "Other";

      summary[category] =
        (summary[category] || 0) + Number(item.amount || 0);

      return summary;
    },
    {}
  );

  const categoryData = Object.entries(categorySummary).map(
    ([name, value]) => ({
      name,
      value,
    })
  );

  // Highest expense
  const highestExpense =
    expenseTransactions.length > 0
      ? expenseTransactions.reduce((highest, item) =>
          Number(item.amount) > Number(highest.amount)
            ? item
            : highest
        )
      : null;

  // Lowest expense
  const lowestExpense =
    expenseTransactions.length > 0
      ? expenseTransactions.reduce((lowest, item) =>
          Number(item.amount) < Number(lowest.amount)
            ? item
            : lowest
        )
      : null;

  // Monthly expense
  const monthlyExpenses = transactions.filter(
    (item) =>
      item.type === "expense" &&
      selectedMonth !== "" &&
      String(item.date || "").startsWith(selectedMonth)
  );

  const monthlyTotal = monthlyExpenses.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  // Search transactions
  const filteredTransactions = transactions
    .filter((item) => {
      const query = searchTerm.trim().toLowerCase();

      if (!query) return true;

      if (searchType === "id") {
        return String(item.expenseId ?? "")
          .toLowerCase()
          .includes(query);
      }

      if (searchType === "category") {
        return String(item.category ?? "")
          .toLowerCase()
          .includes(query);
      }

      if (searchType === "description") {
        return String(item.description ?? "")
          .toLowerCase()
          .includes(query);
      }

      return (
        String(item.expenseId ?? "").toLowerCase().includes(query) ||
        String(item.category ?? "").toLowerCase().includes(query) ||
        String(item.description ?? "").toLowerCase().includes(query)
      );
    })
    .sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );

  // Monthly chart data
  const monthlyChartData = useMemo(() => {
    const currentYear = new Date().getFullYear();

    return Array.from({ length: 12 }, (_, index) => {
      const month = String(index + 1).padStart(2, "0");
      const monthKey = `${currentYear}-${month}`;

      const income = transactions
        .filter(
          (item) =>
            item.type === "income" &&
            String(item.date || "").startsWith(monthKey)
        )
        .reduce(
          (total, item) => total + Number(item.amount || 0),
          0
        );

      const expense = transactions
        .filter(
          (item) =>
            item.type === "expense" &&
            String(item.date || "").startsWith(monthKey)
        )
        .reduce(
          (total, item) => total + Number(item.amount || 0),
          0
        );

      return {
        month: new Date(currentYear, index).toLocaleString(
          "en-IN",
          { month: "short" }
        ),
        income,
        expense,
      };
    });
  }, [transactions]);

  // Recent transactions
  const recentTransactions = [...transactions]
    .sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    )
    .slice(0, 5);

  // Page navigation
  const navigateTo = (page) => {
    setActivePage(page);
    setMenuOpen(false);

    if (page === "transactions") {
      setTimeout(() => {
        document
          .getElementById("transaction-history")
          ?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }

    if (page === "reports") {
      setTimeout(() => {
        document
          .getElementById("reports-section")
          ?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }

    if (page === "dashboard") {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };

  if (!currentUser) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Wallet size={23} />
          </div>

          <div>
            <h2>FinTrack</h2>
            <span>Personal Finance</span>
          </div>

          <button
            className="mobile-close"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-label">MENU</div>

        <nav className="sidebar-nav">
          <button
            className={`nav-link ${
              activePage === "dashboard" ? "active" : ""
            }`}
            onClick={() => navigateTo("dashboard")}
          >
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </button>

          <button
            className={`nav-link ${
              activePage === "transactions" ? "active" : ""
            }`}
            onClick={() => navigateTo("transactions")}
          >
            <ReceiptText size={19} />
            <span>Transactions</span>
          </button>

          <button
            className={`nav-link ${
              activePage === "reports" ? "active" : ""
            }`}
            onClick={() => navigateTo("reports")}
          >
            <ChartPie size={19} />
            <span>Reports</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-label">PREFERENCES</div>

          <button
            type="button"
            className="nav-link settings-nav-button"
            onClick={() => {
              setShowSettings(true);
              setMenuOpen(false);
            }}
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <div className="sidebar-profile">
            <div className="profile-avatar">
              {(currentUser.name || currentUser.email || "U")
                .charAt(0)
                .toUpperCase()}
            </div>

            <div className="sidebar-user-details">
              <h4>{currentUser.name || "My Account"}</h4>
              <p>{currentUser.email}</p>
            </div>

            <button
              type="button"
              className="logout-button"
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {menuOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Main */}
      <main className="main-content">
        {/* Top Navbar */}
        <header className="top-navbar">
          <div className="navbar-left">
            <button
              className="menu-button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="breadcrumb">Pages / Dashboard</p>

              <h2>
                {activePage === "dashboard"
                  ? "Dashboard"
                  : activePage === "transactions"
                    ? "Transactions"
                    : "Reports"}
              </h2>
            </div>
          </div>

          <div className="navbar-right">
            <div className="header-date">
              <CalendarDays size={16} />

              {new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </div>

            {/* Notification */}
            <div className="header-popover-wrap">
              <button
                className="notification-button"
                onClick={() =>
                  setShowNotifications((previous) => !previous)
                }
                aria-label="Notifications"
              >
                <Bell size={19} />

                {transactions.length > 0 && (
                  <span className="notification-dot" />
                )}
              </button>

              {showNotifications && (
                <div className="notification-panel">
                  <div className="popover-heading">
                    <div>
                      <h3>Notifications</h3>
                      <p>Your financial overview</p>
                    </div>

                    <button
                      onClick={() => setShowNotifications(false)}
                      aria-label="Close notifications"
                    >
                      <X size={17} />
                    </button>
                  </div>

                  <div className="notification-item">
                    <div className="notification-icon green-icon">
                      <TrendingUp size={17} />
                    </div>

                    <div>
                      <h4>Income Summary</h4>
                      <p>₹{formatAmount(totalIncome)} total income</p>
                    </div>
                  </div>

                  <div className="notification-item">
                    <div className="notification-icon red-icon">
                      <TrendingDown size={17} />
                    </div>

                    <div>
                      <h4>Expense Summary</h4>
                      <p>₹{formatAmount(totalExpense)} total expense</p>
                    </div>
                  </div>

                  <div className="notification-item">
                    <div className="notification-icon purple-icon">
                      <ReceiptText size={17} />
                    </div>

                    <div>
                      <h4>Transactions</h4>
                      <p>{transactions.length} transactions recorded</p>
                    </div>
                  </div>

                  {transactions.length === 0 && (
                    <p className="notification-empty">
                      No transactions yet. Add your first transaction!
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <section className="page-content">
          <div className="welcome-section">
            <div>
              <h1>Welcome back!</h1>
              <p>Here is what's happening with your money today.</p>
            </div>

            <button
              className="primary-button"
              onClick={() => {
                setActivePage("transactions");

                document
                  .getElementById("add-transaction")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <Plus size={18} />
              Add Transaction
            </button>
          </div>

          {/* Summary Cards */}
          <div className="summary-cards">
            <div className="stat-card balance-card">
              <div className="stat-top">
                <div className="stat-icon blue-icon">
                  <Wallet size={21} />
                </div>

                <span className="stat-label">TOTAL BALANCE</span>
              </div>

              <h2>₹{formatAmount(totalBalance)}</h2>

              <div className="stat-bottom">
                <span>Available balance</span>
                <ArrowUpRight size={17} />
              </div>
            </div>

            <div className="stat-card income-card">
              <div className="stat-top">
                <div className="stat-icon green-icon">
                  <TrendingUp size={21} />
                </div>

                <span className="stat-label">TOTAL INCOME</span>
              </div>

              <h2>₹{formatAmount(totalIncome)}</h2>

              <div className="stat-bottom">
                <span>Money received</span>
                <ArrowUpRight size={17} />
              </div>
            </div>

            <div className="stat-card expense-card">
              <div className="stat-top">
                <div className="stat-icon red-icon">
                  <TrendingDown size={21} />
                </div>

                <span className="stat-label">TOTAL EXPENSE</span>
              </div>

              <h2>₹{formatAmount(totalExpense)}</h2>

              <div className="stat-bottom">
                <span>Money spent</span>
                <ArrowDownRight size={17} />
              </div>
            </div>

            <div className="stat-card savings-card">
              <div className="stat-top">
                <div className="stat-icon purple-icon">
                  <PiggyBank size={21} />
                </div>

                <span className="stat-label">SAVINGS</span>
              </div>

              <h2>₹{formatAmount(savings)}</h2>

              <div className="stat-bottom">
                <span>Income minus expense</span>
                <ArrowUpRight size={17} />
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="charts-grid" id="reports-section">
            <div className="panel income-expense-panel">
              <div className="panel-heading">
                <div>
                  <h3>Income vs Expenses</h3>
                  <p>Monthly financial overview</p>
                </div>

                <span className="chart-period">This Year</span>
              </div>

              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyChartData}>
                    <defs>
                      <linearGradient
                        id="incomeGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#10b981"
                          stopOpacity={0.22}
                        />

                        <stop
                          offset="100%"
                          stopColor="#10b981"
                          stopOpacity={0}
                        />
                      </linearGradient>

                      <linearGradient
                        id="expenseGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#ef4444"
                          stopOpacity={0.18}
                        />

                        <stop
                          offset="100%"
                          stopColor="#ef4444"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#edf0f5"
                    />

                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#8b93a7", fontSize: 12 }}
                    />

                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#8b93a7", fontSize: 11 }}
                      tickFormatter={(value) =>
                        value >= 1000
                          ? `₹${Math.round(value / 1000)}k`
                          : `₹${value}`
                      }
                    />

                    <Tooltip
                      formatter={(value) =>
                        `₹${formatAmount(value)}`
                      }
                    />

                    <Legend />

                    <Area
                      type="monotone"
                      dataKey="income"
                      name="Income"
                      stroke="#10b981"
                      strokeWidth={2.5}
                      fill="url(#incomeGradient)"
                    />

                    <Area
                      type="monotone"
                      dataKey="expense"
                      name="Expense"
                      stroke="#ef4444"
                      strokeWidth={2.5}
                      fill="url(#expenseGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="panel category-panel">
              <div className="panel-heading">
                <div>
                  <h3>Expense by Category</h3>
                  <p>Where your money goes</p>
                </div>
              </div>

              {categoryData.length === 0 ? (
                <div className="chart-empty">
                  <ChartPie size={35} />
                  <p>No expense data available</p>
                </div>
              ) : (
                <>
                  <div className="pie-chart-container">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryData}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={62}
                          outerRadius={92}
                          paddingAngle={4}
                        >
                          {categoryData.map((entry, index) => (
                            <Cell
                              key={entry.name}
                              fill={
                                chartColors[
                                  index % chartColors.length
                                ]
                              }
                            />
                          ))}
                        </Pie>

                        <Tooltip
                          formatter={(value) =>
                            `₹${formatAmount(value)}`
                          }
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="category-legend">
                    {categoryData.map((item, index) => (
                      <div className="legend-item" key={item.name}>
                        <span
                          className="legend-dot"
                          style={{
                            backgroundColor:
                              chartColors[
                                index % chartColors.length
                              ],
                          }}
                        />

                        <span>{item.name}</span>

                        <strong>
                          ₹{formatAmount(item.value)}
                        </strong>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Transaction Form */}
          <div className="panel form-panel" id="add-transaction">
            <div className="panel-heading">
              <div>
                <h3>
                  {editId !== null
                    ? "Edit Transaction"
                    : "Add New Transaction"}
                </h3>

                <p>Enter your income or expense details</p>
              </div>
            </div>

            <form
              className="transaction-form"
              onSubmit={handleSubmit}
            >
              <div className="form-group">
                <label>Expense ID</label>

                <input
                  type="text"
                  name="expenseId"
                  placeholder="Example: 101"
                  value={transaction.expenseId}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Transaction Type</label>

                <select
                  name="type"
                  value={transaction.type}
                  onChange={handleChange}
                  required
                >
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
              </div>

              <div className="form-group">
                <label>Amount (₹)</label>

                <input
                  type="number"
                  name="amount"
                  placeholder="Enter amount"
                  value={transaction.amount}
                  onChange={handleChange}
                  min="0.01"
                  step="0.01"
                  required
                />
              </div>

              <div className="form-group">
                <label>Category</label>

                <select
                  name="category"
                  value={transaction.category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Category</option>

                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Description</label>

                <input
                  type="text"
                  name="description"
                  placeholder="Enter description"
                  value={transaction.description}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Date</label>

                <input
                  type="date"
                  name="date"
                  value={transaction.date}
                  onChange={handleChange}
                  max={getLocalISODate()}
                  required
                />
              </div>

              <div className="form-actions">
                <button
                  className="primary-button"
                  type="submit"
                >
                  <Plus size={17} />

                  {editId !== null
                    ? "Update Transaction"
                    : "Save Transaction"}
                </button>

                {editId !== null && (
                  <button
                    className="secondary-button"
                    type="button"
                    onClick={handleCancelEdit}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Transaction History */}
          <div
            className="panel recent-panel"
            id="transaction-history"
          >
            <div className="panel-heading recent-heading">
              <div>
                <h3>Transaction History</h3>
                <p>Manage all your transactions</p>
              </div>

              <div className="search-box">
                <Search size={17} />

                <input
                  type="text"
                  placeholder="Search transactions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />

                <select
                  value={searchType}
                  onChange={(e) => setSearchType(e.target.value)}
                  aria-label="Search type"
                >
                  <option value="all">All</option>
                  <option value="id">ID</option>
                  <option value="category">Category</option>
                  <option value="description">Description</option>
                </select>
              </div>
            </div>

            {filteredTransactions.length === 0 ? (
              <div className="empty-state">
                <ReceiptText size={38} />
                <h3>No transactions found</h3>
                <p>Add a transaction or change your search.</p>
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="transactions-table">
                  <thead>
                    <tr>
                      <th>Transaction</th>
                      <th>Expense ID</th>
                      <th>Category</th>
                      <th>Date</th>
                      <th>Amount</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredTransactions.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="table-description">
                            <div
                              className={`transaction-type-icon ${item.type}`}
                            >
                              {item.type === "income" ? (
                                <TrendingUp size={17} />
                              ) : (
                                <TrendingDown size={17} />
                              )}
                            </div>

                            <div>
                              <strong>{item.description}</strong>

                              <span>
                                {item.type === "income"
                                  ? "Income"
                                  : "Expense"}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td>{item.expenseId}</td>

                        <td>
                          <span className="category-badge">
                            {item.category}
                          </span>
                        </td>

                        <td>{item.date || "Not available"}</td>

                        <td className={`amount-cell ${item.type}`}>
                          {item.type === "income" ? "+" : "-"}₹
                          {formatAmount(item.amount)}
                        </td>

                        <td>
                          <div className="table-actions">
                            <button
                              className="icon-action edit-action"
                              onClick={() => handleEdit(item)}
                              aria-label="Edit transaction"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              className="icon-action delete-action"
                              onClick={() => handleDelete(item.id)}
                              aria-label="Delete transaction"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Monthly Report and Analysis */}
          <div className="bottom-grid">
            <div className="panel monthly-panel">
              <div className="panel-heading">
                <div>
                  <h3>Monthly Expense Report</h3>
                  <p>Check your monthly spending</p>
                </div>
              </div>

              <div className="form-group month-picker">
                <label>Select Month</label>

                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  max={getLocalISODate().slice(0, 7)}
                />
              </div>

              <div className="monthly-total">
                <span>Total Expense</span>
                <h2>₹{formatAmount(monthlyTotal)}</h2>
              </div>

              {monthlyExpenses.length === 0 ? (
                <p className="empty-small">
                  No expenses found for this month.
                </p>
              ) : (
                monthlyExpenses.map((item) => (
                  <div className="monthly-item" key={item.id}>
                    <div>
                      <strong>{item.description}</strong>

                      <span>
                        {item.category} · {item.date}
                      </span>
                    </div>

                    <strong className="monthly-amount">
                      ₹{formatAmount(item.amount)}
                    </strong>
                  </div>
                ))
              )}
            </div>

            <div className="panel analysis-panel">
              <div className="panel-heading">
                <div>
                  <h3>Expense Analysis</h3>
                  <p>Your highest and lowest expenses</p>
                </div>
              </div>

              {!highestExpense ? (
                <div className="chart-empty">
                  <CircleDollarSign size={35} />
                  <p>No expense data available</p>
                </div>
              ) : (
                <>
                  <div className="analysis-item highest">
                    <div className="analysis-icon">
                      <ArrowUpRight size={19} />
                    </div>

                    <div className="analysis-info">
                      <span>Highest Expense</span>

                      <h3>
                        ₹{formatAmount(highestExpense.amount)}
                      </h3>

                      <p>
                        {highestExpense.description} ·{" "}
                        {highestExpense.category}
                      </p>
                    </div>
                  </div>

                  <div className="analysis-item lowest">
                    <div className="analysis-icon">
                      <ArrowDownRight size={19} />
                    </div>

                    <div className="analysis-info">
                      <span>Lowest Expense</span>

                      <h3>
                        ₹{formatAmount(lowestExpense.amount)}
                      </h3>

                      <p>
                        {lowestExpense.description} ·{" "}
                        {lowestExpense.category}
                      </p>
                    </div>
                  </div>
                </>
              )}

              <div className="analysis-footer">
                <span>Total transactions</span>
                <strong>{transactions.length}</strong>
              </div>
            </div>
          </div>

          <footer className="app-footer">
            <p>
              © {new Date().getFullYear()} FinTrack. Personal Finance Dashboard.
            </p>

            <p>Manage your money smartly.</p>
          </footer>
        </section>
      </main>

      {/* Settings Modal */}
      {showSettings && (
        <div
          className="settings-overlay"
          onClick={() => setShowSettings(false)}
        >
          <div
            className="settings-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="popover-heading">
              <div>
                <h3>Settings</h3>
                <p>Customize your dashboard</p>
              </div>

              <button
                onClick={() => setShowSettings(false)}
                aria-label="Close settings"
              >
                <X size={19} />
              </button>
            </div>

            <div className="setting-option">
              <div>
                <h4>Dark Mode</h4>
                <p>Change dashboard appearance</p>
              </div>

              <input
                type="checkbox"
                checked={darkMode}
                onChange={(e) => setDarkMode(e.target.checked)}
              />
            </div>

            <div className="setting-option">
              <div>
                <h4>Transaction Count</h4>
                <p>Total saved transactions</p>
              </div>

              <strong>{transactions.length}</strong>
            </div>

            <div className="danger-zone">
              <h4>Clear All Data</h4>
              <p>
                Delete all saved transactions from this browser.
              </p>

              <button
                className="clear-data-button"
                onClick={handleClearData}
              >
                <Trash2 size={16} />
                Clear All Transactions
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
