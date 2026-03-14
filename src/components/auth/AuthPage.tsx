import { useState } from 'react';
import LoginPage from './LoginPage';
import SignupPage from './SignupPage';

export default function AuthPage() {
  const [showSignup, setShowSignup] = useState(false);

  if (showSignup) {
    return <SignupPage onSwitchToLogin={() => setShowSignup(false)} />;
  }

  return <LoginPage onSwitchToSignup={() => setShowSignup(true)} />;
}
