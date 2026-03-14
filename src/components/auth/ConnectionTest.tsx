import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';

export default function ConnectionTest() {
  const [testing, setTesting] = useState(false);
  const [results, setResults] = useState<any>(null);

  const testConnection = async () => {
    setTesting(true);
    const tests: any = {
      envVars: {
        hasUrl: !!import.meta.env.VITE_SUPABASE_URL,
        hasKey: !!import.meta.env.VITE_SUPABASE_ANON_KEY,
        url: import.meta.env.VITE_SUPABASE_URL,
      },
      connection: null,
    };

    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      tests.connection = {
        success: !error,
        authenticated: !!session,
        error: error?.message,
      };
    } catch (err: any) {
      tests.connection = {
        success: false,
        error: err.message,
      };
    }

    setResults(tests);
    setTesting(false);
  };

  if (import.meta.env.PROD) return null;

  return (
    <div className="fixed top-4 right-4 bg-white border-2 border-slate-200 rounded-lg p-4 shadow-lg max-w-sm z-50">
      <h3 className="font-bold text-sm mb-3">Connection Test</h3>

      <button
        onClick={testConnection}
        disabled={testing}
        className="w-full bg-blue-900 text-white px-3 py-2 rounded text-sm font-medium hover:bg-blue-800 disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {testing ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Testing...
          </>
        ) : (
          'Test Connection'
        )}
      </button>

      {results && (
        <div className="mt-3 space-y-2 text-xs">
          <div className="border-t pt-2">
            <div className="font-semibold mb-1">Environment:</div>
            <div className="flex items-center gap-2">
              {results.envVars.hasUrl ? (
                <CheckCircle2 className="w-4 h-4 text-green-600" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600" />
              )}
              <span>URL: {results.envVars.hasUrl ? 'Set' : 'Missing'}</span>
            </div>
            <div className="flex items-center gap-2">
              {results.envVars.hasKey ? (
                <CheckCircle2 className="w-4 h-4 text-green-600" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600" />
              )}
              <span>Key: {results.envVars.hasKey ? 'Set' : 'Missing'}</span>
            </div>
          </div>

          <div className="border-t pt-2">
            <div className="font-semibold mb-1">Supabase Connection:</div>
            {results.connection.error ? (
              <div className="flex items-start gap-2 text-red-600">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span className="break-all">{results.connection.error}</span>
              </div>
            ) : (
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Connected</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600 text-xs">
                  {results.connection.authenticated ? (
                    <>
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Authenticated</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-3 h-3" />
                      <span>Not authenticated</span>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="border-t pt-2 text-slate-600">
            <div className="font-semibold mb-1">Supabase URL:</div>
            <div className="break-all text-xs">{results.envVars.url}</div>
          </div>
        </div>
      )}
    </div>
  );
}
