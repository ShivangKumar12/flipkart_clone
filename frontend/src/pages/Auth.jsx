import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Phone, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login, signup } = useAuth();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        await login(form.email, form.password);
      } else {
        if (!form.name.trim()) {
          setError('Name is required');
          setLoading(false);
          return;
        }
        await signup(form.name, form.email, form.password, form.phone);
      }
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setError('');
    setForm({ name: '', email: '', password: '', phone: '' });
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        {/* Left Panel */}
        <div className="auth-left">
          <h2>{isLogin ? 'Login' : 'Looks like you\'re new here!'}</h2>
          <p>
            {isLogin
              ? 'Get access to your Orders, Wishlist and Recommendations.'
              : 'Sign up with your email to get started'}
          </p>
          <div className="auth-illustration">
            <img
              src="https://static-assets-web.flixcart.com/batman-returns/batman-returns/p/images/login_img-c461f5.png"
              alt="Login"
              className="auth-img"
            />
          </div>
        </div>

        {/* Right Panel - Form */}
        <div className="auth-right">
          <form onSubmit={handleSubmit} className="auth-form">
            {!isLogin && (
              <div className="auth-field">
                <User size={18} className="auth-field-icon" />
                <input
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  value={form.name}
                  onChange={handleChange}
                  className="auth-input"
                  autoComplete="name"
                />
              </div>
            )}

            <div className="auth-field">
              <Mail size={18} className="auth-field-icon" />
              <input
                type="email"
                name="email"
                placeholder="Enter Email"
                value={form.email}
                onChange={handleChange}
                className="auth-input"
                required
                autoComplete="email"
              />
            </div>

            <div className="auth-field">
              <Lock size={18} className="auth-field-icon" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Enter Password"
                value={form.password}
                onChange={handleChange}
                className="auth-input"
                required
                minLength={6}
                autoComplete={isLogin ? 'current-password' : 'new-password'}
              />
              <button
                type="button"
                className="auth-eye-btn"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {!isLogin && (
              <div className="auth-field">
                <Phone size={18} className="auth-field-icon" />
                <input
                  type="tel"
                  name="phone"
                  placeholder="Enter Mobile Number (Optional)"
                  value={form.phone}
                  onChange={handleChange}
                  className="auth-input"
                  maxLength={10}
                  autoComplete="tel"
                />
              </div>
            )}

            {error && (
              <div className="auth-error">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <div className="auth-terms">
              By continuing, you agree to Flipkart's{' '}
              <a href="#">Terms of Use</a> and <a href="#">Privacy Policy</a>.
            </div>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? 'Please wait...' : isLogin ? 'Login' : 'Create Account'}
            </button>

            <div className="auth-switch">
              {isLogin ? (
                <button type="button" className="auth-switch-btn" onClick={switchMode}>
                  New to Flipkart? Create an account
                </button>
              ) : (
                <button type="button" className="auth-switch-btn" onClick={switchMode}>
                  Existing User? Log in
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Auth;
