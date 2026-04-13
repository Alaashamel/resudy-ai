"use client";
import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase/client';
import { signOut } from 'firebase/auth';
import { AIChatView } from '@/features/ai-chat/AIChatView';
import { C, PLAN_COLORS } from '@/utils/constants';
import { Tag } from '@/components/ui';
import type { Profile } from '@/types';

const NAV = [
  { href: '/dashboard', icon: '📊', label: 'Dashboard' },
  { href: '/analyzer', icon: '🧠', label: 'AI Analyzer' },
  { href: '/cover-letter', icon: '✉️', label: 'Cover Letter' },
  { href: '/interview', icon: '🎤', label: 'Interview Prep' },
  { href: '/job-tracker', icon: '📋', label: 'Job Tracker' },
  { href: '/resume-builder', icon: '🔨', label: 'Resume Builder' },
  { href: '/recommendations', icon: '💡', label: 'Recommendations' },
  { href: '/analytics', icon: '📈', label: 'Analytics' },
  { href: '/export', icon: '💾', label: 'Export Data' },
  { href: '/settings', icon: '⚙️', label: 'Settings' },
  { href: '/pricing', icon: '💳', label: 'Upgrade Plan' },
];

export function DashboardShell({ children, profile }: { children: React.ReactNode; profile: Profile | null; }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);

  const logout = async () => {
    await signOut(auth);
    document.cookie = `auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
    router.push('/login');
    router.refresh();
  };

  const plan = profile?.plan || 'free';

  return (
    <>
      <AIChatView />
      <div className="flex min-h-screen bg-background">
        {/* Sidebar */}
        <aside style={{ 
          width: collapsed ? 64 : 220, 
          flexShrink: 0, 
          background: C.surface, 
          borderRight: `1px solid ${C.border}`, 
          display: 'flex', 
          flexDirection: 'column', 
          transition: 'width .25s ease', 
          overflow: 'hidden', 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          bottom: 0, 
          zIndex: 50 
        }}>
          {/* Logo */}
          <div style={{ 
            padding: '18px 16px', 
            borderBottom: `1px solid ${C.border}`, 
            display: 'flex', 
            alignItems: 'center', 
            gap: 10, 
            flexShrink: 0 
          }}>
            <div style={{ 
              width: 34, 
              height: 34, 
              borderRadius: 10, 
              background: `linear-gradient(135deg,${C.accent},${C.teal})`, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              fontSize: 16, 
              fontWeight: 900, 
              color: '#fff', 
              flexShrink: 0, 
              boxShadow: `0 0 14px ${C.accent}44` 
            }}>R</div>
            {!collapsed && (
              <span style={{ 
                fontWeight: 900, 
                fontSize: 18, 
                letterSpacing: '-.02em', 
                whiteSpace: 'nowrap' 
              }}>
                Resu<span style={{ color: C.accent }}>AI</span>
              </span>
            )}
          </div>

          {/* Nav items */}
          <nav style={{ 
            flex: 1, 
            padding: '10px 8px', 
            overflowY: 'auto' 
          }}>
            {NAV.map(({ href, icon, label }) => {
              const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
              return (
                <Link 
                  key={href} 
                  href={href}
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 12, 
                    padding: '10px 12px', 
                    borderRadius: 10, 
                    marginBottom: 2, 
                    background: active ? C.accentLo : 'transparent',
                    color: active ? C.accent : C.muted, 
                    fontWeight: active ? 700 : 500, 
                    fontSize: 14, 
                    textDecoration: 'none', 
                    transition: 'all .15s', 
                    whiteSpace: 'nowrap', 
                    overflow: 'hidden' 
                  }}
                >
                  <span style={{ fontSize: 18, flexShrink: 0 }}>{icon}</span>
                  {!collapsed && label}
                </Link>
              );
            })}
          </nav>

          {/* User section */}
          <div style={{ 
            padding: '12px 8px', 
            borderTop: `1px solid ${C.border}` 
          }}>
            {!collapsed && (
              <div style={{ 
                padding: '10px 12px', 
                marginBottom: 6, 
                background: C.card, 
                borderRadius: 10, 
                border: `1px solid ${C.border}` 
              }}>
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 8, 
                  marginBottom: 6 
                }}>
                  <div style={{ 
                    width: 28, 
                    height: 28, 
                    borderRadius: '50%', 
                    background: `linear-gradient(135deg,${C.accent},${C.rose})`, 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    fontSize: 11, 
                    fontWeight: 800, 
                    color: '#fff', 
                    flexShrink: 0 
                  }}>
                    {(profile?.full_name || profile?.email || 'U')[0].toUpperCase()}
                  </div>
                  <div style={{ overflow: 'hidden' }}>
                    <div style={{ 
                      fontSize: 12, 
                      fontWeight: 700, 
                      color: C.text, 
                      overflow: 'hidden', 
                      textOverflow: 'ellipsis', 
                      whiteSpace: 'nowrap' 
                    }}>
                      {profile?.full_name || 'User'}
                    </div>
                    <div style={{ 
                      fontSize: 10, 
                      color: C.muted, 
                      overflow: 'hidden', 
                      textOverflow: 'ellipsis', 
                      whiteSpace: 'nowrap' 
                    }}>
                      {profile?.email}
                    </div>
                  </div>
                </div>
                <Tag color={PLAN_COLORS[plan]}>{plan.toUpperCase()}</Tag>
              </div>
            )}
            <button onClick={() => setCollapsed(!collapsed)} style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 10, 
              width: '100%', 
              padding: '9px 12px', 
              borderRadius: 9, 
              background: 'transparent', 
              border: 'none', 
              color: C.muted, 
              fontSize: 13, 
              fontWeight: 600, 
              marginBottom: 4 
            }}>
              <span>{collapsed ? '→' : '←'}</span>
              {!collapsed && 'Collapse'}
            </button>
            <button onClick={logout} style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 10, 
              width: '100%', 
              padding: '9px 12px', 
              borderRadius: 9, 
              background: 'transparent', 
              border: 'none', 
              color: C.muted, 
              fontSize: 13, 
              fontWeight: 600 
            }}>
              <span>🚪</span>
              {!collapsed && 'Log out'}
            </button>
          </div>
        </aside>

        {/* Main */}
        <main style={{ 
          marginLeft: collapsed ? 64 : 220, 
          flex: 1, 
          transition: 'margin-left .25s ease', 
          minHeight: '100vh' 
        }}>
          {/* Top bar */}
          <header style={{ 
            position: 'sticky', 
            top: 0, 
            zIndex: 40, 
            background: `${C.bg}e8`, 
            backdropFilter: 'blur(20px)', 
            borderBottom: `1px solid ${C.border}`, 
            padding: '0 28px', 
            height: 56, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between' 
          }}>
            <div style={{ 
              fontSize: 14, 
              color: C.muted, 
              fontWeight: 500 
            }}>
              {NAV.find(n => pathname === n.href || (n.href !== '/dashboard' && pathname.startsWith(n.href)))?.label || 'Dashboard'}
            </div>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 12 
            }}>
              <span style={{ 
                fontSize: 12, 
                color: C.muted 
              }}>{profile?.analyses_used || 0} analyses used</span>
              <Tag color={PLAN_COLORS[plan]}>{plan.toUpperCase()}</Tag>
            </div>
          </header>

          {/* Page content */}
          <div style={{ 
            padding: '32px 28px', 
            maxWidth: 1200, 
            margin: '0 auto' 
          }}>
            {children}
          </div>
        </main>
      </div>
    </>
  );
}

