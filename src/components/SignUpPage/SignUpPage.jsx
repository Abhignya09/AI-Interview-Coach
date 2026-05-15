// src/SignupPage.js
import React, { useState, useEffect } from "react";
import { FcGoogle } from "react-icons/fc";
import { auth, provider } from "../Firebase/Firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import "./SignUpPage.css";

function SignupPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const handleEmailAuth = async () => {
    if (!email || !password) {
      setMessageType("error");
      setMessage("Please enter both email and password.");
      return;
    }

    setIsLoading(true);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
        const user = auth.currentUser;
        const token = await user.getIdToken();
        Cookies.set("authToken", token, { expires: 7 });
        navigate("/Home", { replace: true });
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
        setMessageType("success");
        setMessage("Account created successfully!");
      }
    } catch (error) {
      let userMessage = "Something went wrong.";
      switch (error.code) {
        case "auth/user-not-found":
          userMessage = "Account not found.";
          break;
        case "auth/wrong-password":
          userMessage = "Incorrect password.";
          break;
        case "auth/email-already-in-use":
          userMessage = "Email already in use. Please login instead.";
          break;
        case "auth/invalid-email":
          userMessage = "Invalid email format.";
          break;
        case "auth/weak-password":
          userMessage = "Password should be at least 6 characters.";
          break;
        default:
          userMessage = "Error: " + error.message;
      }
      setMessageType("error");
      setMessage(userMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      const token = await user.getIdToken();
      Cookies.set("authToken", token, { expires: 7 });
      navigate("/Home", { replace: true });
    } catch (error) {
      let userMessage = "Google sign-in failed.";
      switch (error.code) {
        case "auth/popup-closed-by-user":
          userMessage = "Popup closed before sign-in.";
          break;
        case "auth/cancelled-popup-request":
          userMessage = "Another popup was already open.";
          break;
        case "auth/popup-blocked":
          userMessage = "Popup was blocked by the browser.";
          break;
        default:
          userMessage = error.message;
      }
      setMessageType("error");
      setMessage(userMessage);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const token = Cookies.get("authToken");
    if (token) {
      navigate("/Home", { replace: true });
    }
  });

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleEmailAuth();
  };

  return (
    <div className="auth-root">
      {/* Animated background orbs */}
      <div className="bg-orb orb-1" />
      <div className="bg-orb orb-2" />
      <div className="bg-orb orb-3" />

      <div className="auth-card">
        {/* Logo / Brand mark */}
        <div className="brand-mark">
          <div className="brand-icon">
            <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="14" stroke="url(#grad)" strokeWidth="2.5" />
              <path d="M10 16 L14 20 L22 12" stroke="url(#grad)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#818cf8"/>
                  <stop offset="1" stopColor="#38bdf8"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <span className="brand-name">SmartHire</span>
        </div>

        {/* Tab switcher */}
        <div className="tab-switcher">
          <button
            className={`tab-btn ${isLogin ? "active" : ""}`}
            onClick={() => { setIsLogin(true); setMessage(""); }}
          >
            Sign In
          </button>
          <button
            className={`tab-btn ${!isLogin ? "active" : ""}`}
            onClick={() => { setIsLogin(false); setMessage(""); }}
          >
            Sign Up
          </button>
          <div className={`tab-slider ${isLogin ? "left" : "right"}`} />
        </div>

        <h2 className="auth-heading">
          {isLogin ? "Welcome back" : "Create your account"}
        </h2>
        <p className="auth-subheading">
          {isLogin
            ? "Enter your credentials to continue"
            : "Start your journey with us today"}
        </p>

        {/* Google Button */}
        <button
          className="google-btn"
          onClick={handleGoogleLogin}
          disabled={isLoading}
        >
          <FcGoogle size={20} />
          <span>Continue with Google</span>
        </button>

        <div className="divider">
          <span>or</span>
        </div>

        {/* Email field */}
        <div className="field-group">
          <label className="field-label">Email address</label>
          <div className="input-wrapper">
            <svg className="input-icon" viewBox="0 0 20 20" fill="none">
              <path d="M2.5 5.5A1.5 1.5 0 014 4h12a1.5 1.5 0 011.5 1.5v9A1.5 1.5 0 0116 16H4a1.5 1.5 0 01-1.5-1.5v-9z" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M2.5 6l7.5 5 7.5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <input
              type="email"
              className="auth-input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
        </div>

        {/* Password field */}
        <div className="field-group">
          <label className="field-label">Password</label>
          <div className="input-wrapper">
            <svg className="input-icon" viewBox="0 0 20 20" fill="none">
              <rect x="3" y="9" width="14" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M6.5 9V6.5a3.5 3.5 0 017 0V9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <input
              type="password"
              className="auth-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
        </div>

        {/* Submit */}
        <button
          className={`primary-btn ${isLoading ? "loading" : ""}`}
          onClick={handleEmailAuth}
          disabled={isLoading}
        >
          {isLoading ? (
            <span className="spinner" />
          ) : (
            isLogin ? "Sign In" : "Create Account"
          )}
        </button>

        {/* Message */}
        {message && (
          <div className={`auth-message ${messageType}`}>
            {messageType === "error" ? (
              <svg viewBox="0 0 20 20" fill="none" width="16" height="16">
                <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M10 6v4M10 13h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            ) : (
              <svg viewBox="0 0 20 20" fill="none" width="16" height="16">
                <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M7 10l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
            {message}
          </div>
        )}

        <p className="switch-text">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <button
            className="switch-link"
            onClick={() => { setIsLogin(!isLogin); setMessage(""); }}
          >
            {isLogin ? "Sign Up" : "Sign In"}
          </button>
        </p>
      </div>
    </div>
  );
}

export default SignupPage;