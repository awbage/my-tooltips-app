'use client'

import { useState } from 'react'
import Header from '../components/header'
import { colors } from '../styles/shared'

export default function ContactPage() {
  const [copied, setCopied] = useState(false)
  const email = 'iclarus.dev@gmail.com'

  const handleCopy = () => {
    navigator.clipboard.writeText(email)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <>
      <Header />

      <main style={styles.main}>
        <h1 style={styles.title}>Contact Us</h1>
        <p style={styles.text}>
          If you have any questions, feel free to reach out to us via email:
        </p>

        <div style={styles.emailWrapper}>
          <span style={styles.email}>{email}</span>
          <button onClick={handleCopy} style={styles.copyButton}>
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </main>
    </>
  )
}

const styles = {
  main: {
    maxWidth: '600px',
    margin: '80px auto 40px auto',
    padding: '0 20px',
    textAlign: 'center' as const,
    background: '#f9f9f9',
    borderRadius: '12px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.05)',
    paddingTop: '60px',
    paddingBottom: '60px',
  },
  title: {
    fontSize: '36px',
    fontWeight: '700',
    marginBottom: '20px',
    color: colors.text,
  },
  text: {
    fontSize: '16px',
    marginBottom: '20px',
    color: colors.textLight,
  },
  emailWrapper: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '12px',
  },
  email: {
    fontSize: '18px',
    fontWeight: '600',
    color: colors.primary,
    background: '#fff',
    padding: '8px 16px',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
  },
  copyButton: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#fff',
    background: colors.primary,
    border: 'none',
    borderRadius: '8px',
    padding: '8px 16px',
    cursor: 'pointer',
    transition: 'all 0.2s ease-in-out',
  },
}
