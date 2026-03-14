import { useAuth } from '../../contexts/AuthContext';
import { Scale, LogOut, User, Settings } from 'lucide-react';
import { useState } from 'react';

export default function DashboardHeader() {
  const { company, userProfile, signOut } = useAuth();
  const [showMenu, setShowMenu] = useState(false);

  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 bg-blue-900 rounded-lg">
              <Scale className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">LegalAI</h1>
              <p className="text-xs text-slate-500">{company?.name || 'My Company'}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {userProfile && (
              <div className="hidden sm:block px-3 py-1 bg-blue-50 border border-blue-200 rounded-full">
                <span className="text-sm font-medium text-blue-900 capitalize">
                  {userProfile.subscription_tier}
                </span>
                {userProfile.subscription_tier === 'free' && (
                  <span className="text-xs text-blue-700 ml-2">
                    {userProfile.contracts_this_month}/3
                  </span>
                )}
              </div>
            )}

            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-slate-600" />
                </div>
              </button>

              {showMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-10">
                  <button className="w-full flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                    <Settings className="w-4 h-4" />
                    Settings
                  </button>
                  <button
                    onClick={signOut}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
