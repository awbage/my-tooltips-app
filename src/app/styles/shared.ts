export const colors = {
    primary: '#667eea',
    primaryDark: '#764ba2',
    text: '#1a202c',
    textLight: '#718096',
    textMuted: '#a0aec0',
    border: '#e2e8f0',
    background: '#f7fafc',
    danger: '#e53e3e',
    success: '#48bb78',
    white: '#ffffff'
  }
  
  export const commonStyles = {
    container: {
      minHeight: '100vh',
      background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)`,
    },
    card: {
      background: colors.white,
      borderRadius: '16px',
      padding: '40px',
      boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
    },
    button: {
      padding: '12px 24px',
      fontSize: '16px',
      fontWeight: '600',
      border: 'none',
      borderRadius: '10px',
      cursor: 'pointer',
      transition: 'all 0.2s',
    },
    buttonPrimary: {
      color: colors.white,
      background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)`,
    },
    buttonSecondary: {
      color: colors.textLight,
      background: 'transparent',
      border: `1px solid ${colors.border}`,
    },
    input: {
      padding: '12px 16px',
      fontSize: '16px',
      border: `2px solid ${colors.border}`,
      borderRadius: '8px',
      outline: 'none',
      transition: 'border-color 0.2s',
    },
    title: {
      fontSize: '28px',
      fontWeight: 'bold',
      margin: '0 0 10px 0',
      color: colors.text,
    },
    subtitle: {
      fontSize: '16px',
      color: colors.textLight,
      margin: '0',
    }
  }