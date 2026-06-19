import { useState } from 'react';
import { Sparkles, User, Lock, ArrowRight, UserPlus, ShieldAlert, X } from 'lucide-react';

export default function Auth({ onLogin }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');

  // Get last user for display if needed
  const [lastUser, setLastUser] = useState(() => {
    return localStorage.getItem('dtm_last_user') || '';
  });

  const handleUsernameChange = (e) => {
    setUsername(e.target.value);
  };



  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedUsername = username.trim();
    if (!trimmedUsername) {
      setError('Username is required');
      return;
    }

    // Get existing users database
    const usersJson = localStorage.getItem('dtm_users');
    const users = usersJson ? JSON.parse(usersJson) : {};

    if (isSignUp) {
      if (pin !== confirmPin) {
        setError('PINs do not match');
        return;
      }
      if (users[trimmedUsername.toLowerCase()]) {
        setError('Username is already taken');
        return;
      }
      
      // Save new user
      users[trimmedUsername.toLowerCase()] = {
        username: trimmedUsername,
        pin: pin
      };
      localStorage.setItem('dtm_users', JSON.stringify(users));

      onLogin(trimmedUsername);
    } else {
      const existingUser = users[trimmedUsername.toLowerCase()];
      if (!existingUser || existingUser.pin !== pin) {
        setError('Invalid username or PIN');
        return;
      }
      onLogin(existingUser.username);
    }
  };

  const handleToggleMode = () => {
    setIsSignUp(!isSignUp);
    setError('');
    setUsername('');
    setPin('');
    setConfirmPin('');
  };

  return (
    <div className="auth-page">
      <div className="auth-card glass-panel">
        <div className="auth-logo">
          <div className="auth-logo-icon">
            <Sparkles size={28} color="white" />
          </div>
        </div>

        <h1 className="auth-title">TaskFlow</h1>
        <p className="auth-subtitle">
          {isSignUp ? 'Create your account to get started.' : 'Organize your day. Achieve your goals.'}
        </p>

        {error && (
          <div className="auth-error animate-fade-in">
            <ShieldAlert size={14} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} />
            {error}
          </div>
        )}



        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="auth-username">Username</label>
            <div className="input-wrapper">
              <User size={18} className="input-icon" />
              <input
                type="text"
                id="auth-username"
                value={username}
                onChange={handleUsernameChange}
                placeholder="Enter username"
                autoComplete="username"
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="auth-password">PIN</label>
            <div className="input-with-action">
              <div className="input-wrapper" style={{ flex: 1 }}>
                <Lock size={18} className="input-icon" />
                <input
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  id="auth-password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="Enter numeric PIN"
                  autoComplete={isSignUp ? 'new-password' : 'current-password'}
                  required
                />
              </div>
            </div>
          </div>

          {isSignUp && (
            <>
              <div className="input-group">
                <label htmlFor="auth-confirm-password">Confirm PIN</label>
                <div className="input-wrapper">
                  <Lock size={18} className="input-icon" />
                  <input
                    type="password"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    id="auth-confirm-password"
                    value={confirmPin}
                    onChange={(e) => setConfirmPin(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="Confirm numeric PIN"
                    autoComplete="new-password"
                    required
                  />
                </div>
              </div>
            </>
          )}

          <button type="submit" className="auth-btn">
            {isSignUp ? 'Create Account' : 'Sign In'}
            {isSignUp ? <UserPlus size={18} /> : <ArrowRight size={18} />}
          </button>
        </form>

        <div className="auth-toggle">
          {isSignUp ? (
            <>
              Already have an account?{' '}
              <button type="button" onClick={handleToggleMode}>
                Sign In
              </button>
            </>
          ) : (
            <>
              Don't have an account?{' '}
              <button type="button" onClick={handleToggleMode}>
                Create Account
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
