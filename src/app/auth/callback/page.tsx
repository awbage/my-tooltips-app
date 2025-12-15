'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '../../lib/supabase'
import { colors } from '../../styles/shared'

export default function AuthCallbackPage() {
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    // После возврата с OAuth Supabase сам обрабатывает код/хэш
    // Нам нужно только проверить, появился ли пользователь, и отправить его дальше
    const handleAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        router.replace('/dashboard')
      } else {
        // Если что-то пошло не так — вернём на главную
        router.replace('/')
      }
    }

    handleAuth()
  }, [router, supabase])

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <div style={styles.spinner} />
        <h1 style={styles.title}>Signing you in…</h1>
        <p style={styles.text}>
          Please wait a moment while we complete your Google login and redirect you to your dashboard.
        </p>
      </div>
    </div>
  )
}

const styles = {
  wrapper: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: colors.background,
    padding: '20px',
  },
  card: {
    maxWidth: '480px',
    width: '100%',
    background: colors.white,
    borderRadius: '16px',
    padding: '40px 32px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
    textAlign: 'center' as const,
  },
  spinner: {
    width: '56px',
    height: '56px',
    margin: '0 auto 24px',
    borderRadius: '50%',
    border: `4px solid ${colors.border}`,
    borderTopColor: colors.primary,
    animation: 'spin 1s linear infinite',
  },
  title: {
    fontSize: '24px',
    fontWeight: 'bold',
    margin: '0 0 12px 0',
    color: colors.text,
  },
  text: {
    fontSize: '15px',
    color: colors.textLight,
    margin: 0,
    lineHeight: 1.6,
  },
}


