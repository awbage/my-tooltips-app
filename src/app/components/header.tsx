'use client'

import { useEffect, useState } from 'react'
import { createClient } from '../lib/supabase'
import { User } from '@supabase/supabase-js'
import { useRouter } from 'next/navigation'
import { colors } from '../styles/shared'

export default function Header() {
  const [user, setUser] = useState<User | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    checkUser()
  }, [])

  async function checkUser() {
    const { data: { user } } = await supabase.auth.getUser()
    setUser(user)
  }

  async function signOut() {
    await supabase.auth.signOut()
    setUser(null)
    setMobileMenuOpen(false)
    router.push('/')
  }

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen)
  }

  const closeMobileMenu = () => {
    setMobileMenuOpen(false)
  }

  return (
    <>
      <header style={styles.header}>
        <div style={styles.container}>
          <div style={styles.logo} onClick={() => router.push('/')}>
            <span style={styles.logoIcon}>⚡</span>
            <span style={styles.logoText}>iClarus.dev</span>
          </div>

          {/* Desktop Navigation */}
          <nav style={styles.desktopNav}>
            {user ? (
              <>
                <button 
                  onClick={() => router.push('/dashboard')} 
                  style={styles.navLink}
                >
                  Dashboard
                </button>
                <span style={styles.userEmail}>{user.email}</span>
                <button onClick={signOut} style={styles.signOutButton}>
                  Sign Out
                </button>
              </>
            ) : (
              <button 
                onClick={() => router.push('/#login')} 
                style={styles.loginButton}
              >
                Sign In
              </button>
            )}
          </nav>

          {/* Mobile Hamburger */}
          <button 
            style={styles.mobileMenuButton} 
            onClick={toggleMobileMenu}
            aria-label="Toggle menu"
          >
            <span style={styles.hamburgerLine}></span>
            <span style={styles.hamburgerLine}></span>
            <span style={styles.hamburgerLine}></span>
          </button>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div style={styles.mobileOverlay} onClick={closeMobileMenu}>
          <div style={styles.mobileMenu} onClick={(e) => e.stopPropagation()}>
            {user ? (
              <>
                <div style={styles.mobileUserSection}>
                  <span style={styles.mobileUserEmail}>{user.email}</span>
                </div>
                <button 
                  onClick={() => {
                    router.push('/dashboard')
                    closeMobileMenu()
                  }} 
                  style={styles.mobileNavLink}
                >
                  Dashboard
                </button>
                <button onClick={signOut} style={styles.mobileSignOutButton}>
                  Sign Out
                </button>
              </>
            ) : (
              <button 
                onClick={() => {
                  router.push('/#login')
                  closeMobileMenu()
                }} 
                style={styles.mobileLoginButton}
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      )}
    </>
  )
}

const styles = {
  header: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    borderBottom: `1px solid ${colors.border}`,
    position: 'sticky' as const,
    top: 0,
    zIndex: 1000,
  },
  container: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '16px 20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    cursor: 'pointer',
    fontSize: '20px',
  },
  logoIcon: {
    fontSize: '32px',
  },
  logoText: {
    fontSize: '22px',
    fontWeight: 'bold' as const,
    color: colors.text,
  },
  desktopNav: {
    display: 'none',
    alignItems: 'center',
    gap: '24px',
    '@media (min-width: 768px)': {
      display: 'flex' as const,
    },
  },
  navLink: {
    background: 'none',
    border: 'none',
    color: colors.text,
    fontSize: '16px',
    cursor: 'pointer',
    fontWeight: '500' as const,
    padding: '8px 0',
  },
  userEmail: {
    fontSize: '14px',
    color: colors.textLight,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: '200px',
  },
  signOutButton: {
    padding: '8px 16px',
    fontSize: '14px',
    color: colors.textLight,
    background: 'transparent',
    border: `1px solid ${colors.border}`,
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  loginButton: {
    padding: '10px 24px',
    fontSize: '16px',
    fontWeight: '600' as const,
    color: colors.white,
    background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)`,
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
  },
  mobileMenuButton: {
    display: 'block',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '8px',
    '@media (min-width: 768px)': {
      display: 'none' as const,
    },
  },
  hamburgerLine: {
    display: 'block',
    width: '24px',
    height: '3px',
    background: colors.text,
    margin: '5px 0',
    borderRadius: '2px',
    transition: 'all 0.3s',
  },
  mobileOverlay: {
    position: 'fixed' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.5)',
    zIndex: 2000,
    display: 'flex',
    justifyContent: 'flex-end',
    alignItems: 'flex-start',
  },
  mobileMenu: {
    background: colors.white,
    width: '280px',
    maxWidth: '80vw',
    height: '100vh',
    padding: '24px',
    boxShadow: '-4px 0 20px rgba(0,0,0,0.15)',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '32px',
  },
  mobileUserSection: {
    paddingBottom: '16px',
    borderBottom: `1px solid ${colors.border}`,
  },
  mobileUserEmail: {
    fontSize: '16px',
    color: colors.textLight,
    wordBreak: 'break-all' as const,
  },
  mobileNavLink: {
    background: 'none',
    border: 'none',
    color: colors.text,
    fontSize: '18px',
    fontWeight: '500' as const,
    cursor: 'pointer',
    textAlign: 'left' as const,
    padding: '12px 0',
  },
  mobileSignOutButton: {
    padding: '14px 20px',
    fontSize: '16px',
    color: colors.textLight,
    background: 'transparent',
    border: `2px solid ${colors.border}`,
    borderRadius: '12px',
    cursor: 'pointer',
    marginTop: 'auto',
  },
  mobileLoginButton: {
    padding: '16px 20px',
    fontSize: '18px',
    fontWeight: '600' as const,
    color: colors.white,
    background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)`,
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    marginTop: '32px',
  },
}