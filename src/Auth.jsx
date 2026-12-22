import { useState } from "react";
import { Wallet, Eye, EyeOff } from "lucide-react";
import "./Auth.css";

function Auth({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    let users = [];
    try {
      users = JSON.parse(localStorage.getItem("expenseUsers") || "[]");
      if (!Array.isArray(users)) users = [];
    } catch {
      users = [];
    }

    const email = form.email.trim().toLowerCase();

    if (isRegister) {
      if (!form.name.trim()) {
        alert("Please enter your name");
        return;
      }

      if (form.password.length < 6) {
        alert("Password must contain at least 6 characters");
        return;
      }

      if (form.password !== form.confirmPassword) {
        alert("Passwords do not match");
        return;
      }

      const alreadyExists = users.some((user) => user.email === email);
      if (alreadyExists) {
        alert("Email already registered. Please login.");
        return;
      }

      const newUser = {
        name: form.name.trim(),
        email,
        password: form.password,
      };

      localStorage.setItem("expenseUsers", JSON.stringify([...users, newUser]));
      alert("Registration successful! Please login.");

      setIsRegister(false);
      setForm({
        name: "",
        email,
        password: "",
        confirmPassword: "",
      });
      return;
    }

    const user = users.find(
      (item) => item.email === email && item.password === form.password
    );

    if (!user) {
      alert("Invalid email or password. Please register if you are a new user.");
      return;
    }

    onLogin(user);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <Wallet size={30} />
        </div>

        <h1>FinTrack</h1>
        <p className="auth-subtitle">
          {isRegister
            ? "Create your account to get started"
            : "Welcome back! Login to manage your money"}
        </p>

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div className="auth-field">
              <label htmlFor="auth-name">Full Name</label>
              <input
                id="auth-name"
                type="text"
                name="name"
                placeholder="Enter your name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
          )}

          <div className="auth-field">
            <label htmlFor="auth-email">Email Address</label>
            <input
              id="auth-email"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="auth-password">Password</label>
            <div className="password-wrapper">
              <input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter password"
                value={form.password}
                onChange={handleChange}
                autoComplete={isRegister ? "new-password" : "current-password"}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {isRegister && (
            <div className="auth-field">
              <label htmlFor="auth-confirm-password">Confirm Password</label>
              <input
                id="auth-confirm-password"
                type="password"
                name="confirmPassword"
                placeholder="Confirm your password"
                value={form.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
            </div>
          )}

          <button type="submit" className="auth-submit">
            {isRegister ? "Create Account" : "Login"}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister ? "Already have an account?" : "Don't have an account?"}
          <button
            type="button"
            onClick={() => {
              setIsRegister((previous) => !previous);
              setShowPassword(false);
              setForm({
                name: "",
                email: "",
                password: "",
                confirmPassword: "",
              });
            }}
          >
            {isRegister ? "Login" : "Register"}
          </button>
        </p>
      </div>
    </div>
  );
}

export default Auth;
