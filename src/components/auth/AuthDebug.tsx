import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

export default function AuthDebug() {
  const [debugInfo, setDebugInfo] = useState<any>({});

  useEffect(() => {
    const checkAuth = async () => {
      const session = await supabase.auth.getSession();
      const user = session.data.session?.user;

      const info = {
        hasSession: !!session.data.session,
        userId: user?.id,
        userEmail: user?.email,
        emailConfirmed: user?.email_confirmed_at,
        supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
        hasAnonKey: !!import.meta.env.VITE_SUPABASE_ANON_KEY,
      };

      setDebugInfo(info);
    };

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('Auth state changed:', event, session?.user?.email);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (import.meta.env.PROD) return null;

  return (
    <div className="fixed bottom-4 right-4 bg-slate-900 text-white p-4 rounded-lg text-xs font-mono max-w-sm">
      <div className="font-bold mb-2">Auth Debug</div>
      <div className="space-y-1">
        <div>Session: {debugInfo.hasSession ? '✓' : '✗'}</div>
        <div>User ID: {debugInfo.userId ? `${debugInfo.userId.slice(0, 8)}...` : 'None'}</div>
        <div>Email: {debugInfo.userEmail || 'None'}</div>
        <div>Confirmed: {debugInfo.emailConfirmed ? '✓' : '✗'}</div>
        <div>Supabase: {debugInfo.hasAnonKey ? '✓' : '✗'}</div>
      </div>
    </div>
  );
}
