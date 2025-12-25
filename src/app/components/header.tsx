'use client'

import { useEffect, useState } from 'react'
import { createClient } from '../lib/supabase'
import { User } from '@supabase/supabase-js'
import { useRouter } from 'next/navigation'
import { colors } from '../styles/shared'

export default function Header() {
  const [user, setUser] = useState<User | null>(null)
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
    router.push('/')
  }

  return (
    <header style={styles.header}>
      <div style={styles.container}>
        <div style={styles.logo} onClick={() => router.push('/')}>
          <span style={styles.logoIcon}>⚡</span>
          <span style={styles.logoText}>iClarus.dev</span>
        </div>
        
        <nav style={styles.nav}>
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
      </div>
    </header>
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
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '20px 40px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    cursor: 'pointer',
  },
  logoIcon: {
    fontSize: '28px',
  },
  logoText: {
    fontSize: '22px',
    fontWeight: 'bold',
    color: colors.text,
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
  },
  navLink: {
    background: 'none',
    border: 'none',
    color: colors.text,
    fontSize: '16px',
    cursor: 'pointer',
    fontWeight: '500',
  },
  userEmail: {
    fontSize: '14px',
    color: colors.textLight,
  },
  signOutButton: {
    padding: '8px 16px',
    fontSize: '14px',
    color: colors.textLight,
    background: 'transparent',
    border: `1px solid ${colors.border}`,
    borderRadius: '8px',
    cursor: 'pointer',
  },
  loginButton: {
    padding: '10px 24px',
    fontSize: '16px',
    fontWeight: '600',
    color: colors.white,
    background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)`,
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
  }
}