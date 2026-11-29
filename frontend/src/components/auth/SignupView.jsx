import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function SignupView({ onSwitchToLogin }) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user',
    agreeTerms: false,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signup } = useAuth();
  const { showToast } = useToast();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.fullName.trim()) {
      showToast('Full name is required', 'error');
      return;
    }
    if (!formData.email.trim()) {
      showToast('Email is required', 'error');
      return;
    }
    if (formData.password.length < 8) {
      showToast('Password must be at least 8 characters long', 'error');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }
    if (!formData.agreeTerms) {
      showToast('You must agree to the Terms & Conditions', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await signup({
        full_name: formData.fullName.trim(),
        username: formData.email.trim(),
        email: formData.email.trim(),
        password: formData.password,
        confirm_password: formData.confirmPassword,
        role: formData.role,
      });

      showToast('Account created successfully! Redirecting to login...', 'success');
      setTimeout(() => {
        onSwitchToLogin();
      }, 1500);
    } catch (err) {
      showToast(err.message || 'Signup failed', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen w-full bg-white overflow-y-auto">
      {/* Left Branding Panel */}
      <div className="md:w-1/2 bg-[#5b7cfa] text-white p-8 md:p-14 flex flex-col justify-between">
        <div className="flex items-center gap-3">
          <span className="text-4xl">🛰️</span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">AstroLink</h1>
            <p className="text-xs text-blue-100 font-medium tracking-wide">Space Operations Hub</p>
          </div>
        </div>

        <div className="my-auto py-8">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
            Join AstroLink Agency
          </h2>
          <p className="text-blue-100 text-sm md:text-base leading-relaxed mb-8">
            Create your account and gain access to the most advanced space operations management platform. Control missions, monitor satellites, and manage ground stations all from one place.
          </p>

          <div className="space-y-5">
            <div className="flex items-start gap-4">
              <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold text-sm">
                ✓
              </span>
              <div>
                <h3 className="text-base font-semibold text-white">Instant Access</h3>
                <p className="text-xs md:text-sm text-blue-100">Get started immediately after sign up</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <span className="text-2xl">🔒</span>
              <div>
                <h3 className="text-base font-semibold text-white">Secure Platform</h3>
                <p className="text-xs md:text-sm text-blue-100">Enterprise-grade security for your data</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <span className="text-2xl">👥</span>
              <div>
                <h3 className="text-base font-semibold text-white">Team Collaboration</h3>
                <p className="text-xs md:text-sm text-blue-100">Work with your team in real-time</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <span className="text-2xl">📊</span>
              <div>
                <h3 className="text-base font-semibold text-white">Advanced Analytics</h3>
                <p className="text-xs md:text-sm text-blue-100">Comprehensive insights into your operations</p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-xs text-blue-200">
          © AstroLink Agency — Space Operations System
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="md:w-1/2 flex items-center justify-center p-8 md:p-12 bg-[#f8f9fb] overflow-y-auto">
        <div className="w-full max-w-md bg-white p-8 md:p-10 rounded-2xl shadow-sm border border-slate-200 my-auto">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-slate-800">Create Account</h2>
            <p className="text-slate-500 text-sm mt-1">Join AstroLink Agency today</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="John Doe"
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#5b7cfa] text-sm bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#5b7cfa] text-sm bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Min 8 characters"
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#5b7cfa] text-sm bg-white"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Include uppercase, lowercase, number, and special character
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Confirm Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#5b7cfa] text-sm bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Role
              </label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#5b7cfa] text-sm bg-white"
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="agreeTerms"
                name="agreeTerms"
                checked={formData.agreeTerms}
                onChange={handleChange}
                required
                className="rounded border-slate-300 text-[#5b7cfa] focus:ring-[#5b7cfa]"
              />
              <label htmlFor="agreeTerms" className="text-xs text-slate-600 cursor-pointer">
                I agree to the Terms & Conditions
              </label>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-[#5b7cfa] hover:bg-[#4a6be6] text-white font-semibold rounded-lg shadow-md transition duration-200 disabled:opacity-50 text-sm tracking-wide mt-2"
            >
              {isSubmitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-200 text-center text-sm text-slate-600">
            <p>
              Already have an account?{' '}
              <button
                type="button"
                onClick={onSwitchToLogin}
                className="text-[#5b7cfa] font-semibold hover:underline"
              >
                Login here
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
