"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import "./style.scss"
import * as apiService from "../../../services/api.service"
import { useAuthStore } from "../../../services/useAuthStore"

const SignUpPage = () => {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.fullName) {
      newErrors.fullName = "Full name is required"
    } else if (formData.fullName.length < 2) {
      newErrors.fullName = "Name must be at least 2 characters"
    }

    if (!formData.email) {
      newErrors.email = "Email is required"
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid"
    }

    if (!formData.password) {
      newErrors.password = "Password is required"
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters"
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password"
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match"
    }

    return newErrors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const newErrors = validateForm()
    if (Object.keys(newErrors).length === 0) {
      setLoading(true)
      try {
        const username = formData.fullName.split(" ")[0].toLowerCase()
        const response = await apiService.authAPI.signup(username, formData.email, formData.password)
        console.log("[v0] Signup successful:", response.data)

        if (response.data.result?.token) {
          localStorage.setItem("token", response.data.result.token)
          localStorage.setItem("user", JSON.stringify(response.data.result.user))
        }

        const { login } = useAuthStore.getState()
        await login(username, formData.password)

        navigate("/conversations")
      } catch (error) {
        console.error("[v0] Signup error:", error)
        setErrors({ submit: error.response?.data?.message || "Signup failed" })
      } finally {
        setLoading(false)
      }
    } else {
      setErrors(newErrors)
    }
  }

  const MessageCircleIcon = () => (
    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
    </svg>
  )

  const UserIcon = () => (
    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
      <circle cx="12" cy="7" r="4"></circle>
    </svg>
  )

  const MailIcon = () => (
    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
      <polyline points="22,6 12,13 2,6"></polyline>
    </svg>
  )

  const LockIcon = () => (
    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
    </svg>
  )

  const EyeIcon = () => (
    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
      <circle cx="12" cy="12" r="3"></circle>
    </svg>
  )

  const EyeOffIcon = () => (
    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
      <line x1="1" y1="1" x2="23" y2="23"></line>
    </svg>
  )

  return (
    <div className="signup-page">
      <div className="signup-wrapper">
        <div className="logo-section">
          <div className="logo-container">
            <MessageCircleIcon />
          </div>
          <h1>Sign Up</h1>
        </div>

        <div className="signup-card">
          <form onSubmit={handleSubmit}>
            {errors.submit && <p className="error-message">{errors.submit}</p>}

            {/* Full Name */}
            <div className="form-group">
              <div className="form-field">
                <label htmlFor="fullName">Full Name</label>
                <div className="input-container">
                  <div className="input-icon"><UserIcon /></div>
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className={errors.fullName ? "error" : ""}
                    placeholder="Enter your full name"
                  />
                </div>
                {errors.fullName && <p className="error-message">{errors.fullName}</p>}
              </div>
            </div>

            {/* Email */}
            <div className="form-group">
              <div className="form-field">
                <label htmlFor="email">Email Address</label>
                <div className="input-container">
                  <div className="input-icon"><MailIcon /></div>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={errors.email ? "error" : ""}
                    placeholder="Enter your email"
                  />
                </div>
                {errors.email && <p className="error-message">{errors.email}</p>}
              </div>
            </div>

            {/* Password */}
            <div className="form-group">
              <div className="form-field">
                <label htmlFor="password">Password</label>
                <div className="input-container">
                  <div className="input-icon"><LockIcon /></div>
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className={errors.password ? "error" : ""}
                    placeholder="Create a password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="password-toggle"
                  >
                    {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </div>
                {errors.password && <p className="error-message">{errors.password}</p>}
              </div>
            </div>

            {/* Confirm Password */}
            <div className="form-group">
              <div className="form-field">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <div className="input-container">
                  <div className="input-icon"><LockIcon /></div>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className={errors.confirmPassword ? "error" : ""}
                    placeholder="Confirm your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="password-toggle"
                  >
                    {showConfirmPassword ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="error-message">{errors.confirmPassword}</p>}
              </div>
            </div>

            <div className="form-group">
              <button type="submit" className="btn-signup" disabled={loading}>
                {loading ? "Creating Account..." : "Create Account"}
              </button>
            </div>

            <p className="login-link">
              Already have an account? <a href="/">Log in</a>
            </p>
          </form>
        </div>

        <p className="footer">© 2025 ChatApp. All rights reserved.</p>
      </div>
    </div>
  )
}

export default SignUpPage
