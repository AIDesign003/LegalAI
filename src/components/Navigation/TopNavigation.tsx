import { useAuth } from '../../contexts/AuthContext';
import { Scale, LogOut, User, Home, FileText, Users, Library, BookOpen, Settings as SettingsIcon, ChevronDown, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { NavigationPage } from '../../types/navigation';

interface TopNavigationProps {
  currentPage: NavigationPage;
  onPageChange: (page: NavigationPage) => void;
  onSettingsClick: () => void;
}

export default function TopNavigation({ currentPage, onPageChange, onSettingsClick }: TopNavigationProps) {
  const { company, userProfile, signOut } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const navigationItems = [
    { id: 'dashboard' as NavigationPage, label: 'Dashboard', icon: Home },
    { id: 'drafts' as NavigationPage, label: 'Drafts', icon: FileText },
    { id: 'clients' as NavigationPage, label: 'Clients', icon: Users },
    { id: 'templates' as NavigationPage, label: 'Templates', icon: Library },
    { id: 'clause-library' as NavigationPage, label: 'Clause Library', icon: BookOpen },
  ];

  return (
    <header className="sloth-card border-b border-neutral-border-subtle sticky top-0 z-50" style={{ borderRadius: 0, boxShadow: 'var(--sloth-shadow-soft)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Company */}
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 sloth-gradient-primary rounded-lg shadow-lg">
              <Scale className="w-6 h-6 text-neutral-text-inverse" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-neutral-text-primary">LegalAI</h1>
              <p className="sloth-caption">{company?.name || 'My Company'}</p>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="hidden md:flex items-center space-x-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => onPageChange(item.id)}
                  className={`sloth-nav-item ${
                    isActive
                      ? 'active'
                      : ''
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* User Menu & AI Button */}
          <div className="flex items-center gap-4">
            <button
               onClick={() => window.dispatchEvent(new CustomEvent('open-ai-studio'))}
               className="hidden md:flex items-center gap-2 px-4 py-2 bg-sloth-primary text-white rounded-xl shadow-lg shadow-sloth-primary/20 hover:shadow-sloth-primary/40 hover:-translate-y-0.5 transition-all text-sm font-bold"
            >
               <Sparkles className="w-4 h-4" />
               <span>AI Studio</span>
            </button>

            {userProfile && (
              <div className="hidden sm:block sloth-badge sloth-badge-primary">
                <span className="capitalize">
                  {userProfile.subscription_tier}
                </span>
                {userProfile.subscription_tier === 'free' && (
                  <span className="ml-1">
                    {userProfile.contracts_this_month}/3
                  </span>
                )}
              </div>
            )}

            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-neutral-bg-surface-subtle transition-all duration-normal"
              >
                <div className="w-8 h-8 bg-neutral-border-subtle rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-neutral-icon-default" />
                </div>
                <ChevronDown className="w-4 h-4 text-neutral-icon-default" />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-48 sloth-card py-2 z-10">
                  <button 
                    onClick={() => {
                      onSettingsClick();
                      setShowUserMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 sloth-body hover:bg-neutral-bg-surface-subtle transition-all duration-fast rounded-lg mx-2"
                  >
                    <SettingsIcon className="w-4 h-4" />
                    Settings
                  </button>
                  <button
                    onClick={signOut}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-state-error hover:bg-red-50 transition-all duration-fast rounded-lg mx-2"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden border-t border-neutral-border-subtle py-2">
          <div className="flex items-center space-x-1 overflow-x-auto">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => onPageChange(item.id)}
                  className={`flex items-center gap-1 px-3 py-2 rounded-lg font-medium transition-all duration-normal whitespace-nowrap ${
                    isActive
                      ? 'sloth-gradient-primary text-neutral-text-inverse'
                      : 'text-neutral-text-secondary hover:text-neutral-text-primary hover:bg-neutral-bg-surface-subtle'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="sloth-caption">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}