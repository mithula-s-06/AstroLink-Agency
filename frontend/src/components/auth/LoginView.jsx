import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function LoginView({ onSwitchToSignup }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const { showToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Please enter both email and password', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email, password);
      showToast('Login successful! Welcome back.', 'success');
    } catch (err) {
      showToast(err.message || 'Login failed', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen w-full bg-white">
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
            Welcome to AstroLink Agency
          </h2>
          <p className="text-blue-100 text-sm md:text-base leading-relaxed mb-8">
            Your premier platform for managing space missions, satellites, and ground station operations. Real-time monitoring and control of all your space assets in one unified dashboard.
          </p>

          <div className="space-y-5">
            <div className="flex items-start gap-4">
              <span className="text-2xl">🚀</span>
              <div>
                <h3 className="text-base font-semibold text-white">Mission Management</h3>
                <p className="text-xs md:text-sm text-blue-100">Plan, monitor, and control space missions with precision</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <span className="text-2xl">🛰️</span>
              <div>
                <h3 className="text-base font-semibold text-white">Satellite Tracking</h3>
                <p className="text-xs md:text-sm text-blue-100">Real-time tracking of all orbital satellites</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <span className="text-2xl">📡</span>
              <div>
                <h3 className="text-base font-semibold text-white">Ground Stations</h3>
                <p className="text-xs md:text-sm text-blue-100">Manage communication with ground stations worldwide</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <span className="text-2xl">⚠️</span>
              <div>
                <h3 className="text-base font-semibold text-white">Anomaly Detection</h3>
                <p className="text-xs md:text-sm text-blue-100">Instant alerts for system anomalies and issues</p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-xs text-blue-200">
          © AstroLink Agency — Space Operations System
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="md:w-1/2 flex items-center justify-center p-8 md:p-16 bg-[#f8f9fb]">
        <div className="w-full max-w-md bg-white p-8 md:p-10 rounded-2xl shadow-sm border border-slate-200">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-slate-800">Login</h2>
            <p className="text-slate-500 text-sm mt-1">Welcome back! Please enter your credentials</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#5b7cfa] focus:border-transparent text-sm bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#5b7cfa] focus:border-transparent text-sm bg-white"
              />
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer text-slate-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-[#5b7cfa] focus:ring-[#5b7cfa]"
                />
                Remember me
              </label>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 bg-[#5b7cfa] hover:bg-[#4a6be6] text-white font-semibold rounded-lg shadow-md transition duration-200 disabled:opacity-50 text-sm tracking-wide"
            >
              {isSubmitting ? 'Signing in...' : 'Login'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-200 text-center text-sm text-slate-600">
            <p>
              Don't have an account?{' '}
              <button
                type="button"
                onClick={onSwitchToSignup}
                className="text-[#5b7cfa] font-semibold hover:underline"
              >
                Create one
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
