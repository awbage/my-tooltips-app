'use client'

import Header from '../components/header'
import { colors } from '../styles/shared'

export default function PrivacyPage() {
  return (
    <>
      <Header />

      <main style={styles.main}>
        <h1 style={styles.title}>Privacy Policy</h1>
        <p style={styles.updated}>Last updated: January 2026</p>

        <section style={styles.section}>
          <h2 style={styles.h2}>1. Introduction</h2>
          <p style={styles.p}>
            iClarus (“we”, “our”, or “the product”) provides tooltips, announcements, and onboarding tours for websites. This Privacy Policy describes how we collect, use, and disclose information when you use our website (iClarus.dev), the iClarus Chrome extension, and related services. By using our product, you agree to this policy.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.h2}>2. Data We Collect</h2>
          <h3 style={styles.h3}>Website and dashboard</h3>
          <ul style={styles.ul}>
            <li><strong>Account data:</strong> When you sign in with Google, we receive your email address and a unique user identifier from Google (via Supabase Auth). We use this to associate your account with your projects.</li>
            <li><strong>Project data:</strong> For each project you create we store: project ID, website URL, configuration (tooltips, banners, onboarding tours - selectors, content, placement, steps), and an optional plugin authorization code used to link the Chrome extension to your project.</li>
          </ul>
          <h3 style={styles.h3}>Chrome extension</h3>
          <ul style={styles.ul}>
            <li><strong>Local storage:</strong> The extension stores in your browser (Chrome local storage) the project identifier and related data needed to load and save your tooltip configuration. No browsing history or general web activity is collected or sent to our servers.</li>
            <li><strong>Configuration:</strong> When you use the extension, it fetches and updates your project’s tooltip/banner/flow configuration via our backend (Supabase). This is the same data you manage in the dashboard.</li>
          </ul>
          <h3 style={styles.h3}>Embedded script (SDK on your site)</h3>
          <p style={styles.p}>
            When you embed our script on your website, it loads the published tooltip/announcement/onboarding configuration for your project by project ID. We do not collect personal data from your site’s visitors through this script. Any data about how you configure tooltips is covered under “Project data” above.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.h2}>3. How We Use Your Data</h2>
          <ul style={styles.ul}>
            <li>To provide and operate the service (dashboard, extension, and SDK).</li>
            <li>To associate your projects with your account and to sync configuration across the dashboard and the Chrome extension.</li>
            <li>To allow you to manage tooltips, announcements, and onboarding tours for your websites.</li>
            <li>We do not use your data for advertising, and we do not sell or rent your data to third parties, data brokers, or advertisers.</li>
          </ul>
        </section>

        <section style={styles.section}>
          <h2 style={styles.h2}>4. Where Data Is Stored</h2>
          <p style={styles.p}>
            Account and project data (including configuration) are stored on infrastructure provided by <strong>Supabase</strong> (supabase.com). Authentication is handled by Supabase Auth; when you sign in with Google, Google’s OAuth flow is used in accordance with Google’s policies. The Chrome extension also uses Chrome’s local storage on your device to keep project linkage and related data needed for the extension to function.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.h2}>5. Third Parties</h2>
          <ul style={styles.ul}>
            <li><strong>Supabase:</strong> Hosting of our database and authentication. See Supabase’s privacy policy for their practices.</li>
            <li><strong>Google:</strong> Used for sign-in (OAuth). We receive only the information Google provides when you choose to sign in with Google.</li>
          </ul>
          <p style={styles.p}>
            We do not share your data with advertisers, data brokers, or other third parties for their marketing or other purposes.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.h2}>6. Chrome Web Store - User Data and Limited Use</h2>
          <p style={styles.p}>
            Our use of information received from Google APIs (if any) and our handling of user data in the iClarus Chrome extension adhere to the Chrome Web Store User Data Policy, including the <strong>Limited Use</strong> requirements. We use data only to provide and improve the single purpose of the extension: managing tooltips, announcements, and onboarding tours on websites you control. We do not use data for personalized advertising, and we do not transfer or sell user data to third parties for advertising or similar purposes.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.h2}>7. Data Retention and Your Choices</h2>
          <p style={styles.p}>
            We retain your account and project data for as long as your account exists or as needed to provide the service. You can delete your project data by removing projects in the dashboard. You can sign out and revoke access via your Google account settings. Uninstalling the Chrome extension will remove data stored locally by the extension; server-side project data remains until you or we delete it.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.h2}>8. Security</h2>
          <p style={styles.p}>
            We rely on Supabase and standard practices (HTTPS, authentication) to protect your data. The plugin authorization code gives access only to the project it is linked to; keep it confidential.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.h2}>9. Changes to This Policy</h2>
          <p style={styles.p}>
            We may update this Privacy Policy from time to time. The “Last updated” date at the top will be revised when we do. Continued use of the product after changes constitutes acceptance of the updated policy.
          </p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.h2}>10. Contact</h2>
          <p style={styles.p}>
            For questions about this Privacy Policy or our data practices, contact us at{' '}
            <a href="mailto:iclarus.dev@gmail.com" style={styles.link}>iclarus.dev@gmail.com</a> or via the{' '}
            <a href="/contact" style={styles.link}>Contact</a> page.
          </p>
        </section>
      </main>
    </>
  )
}

const styles: Record<string, React.CSSProperties> = {
  main: {
    maxWidth: '720px',
    margin: '0 auto 48px',
    padding: '80px 24px 48px',
  },
  title: {
    fontSize: '32px',
    fontWeight: '700',
    marginBottom: '8px',
    color: colors.text,
  },
  updated: {
    fontSize: '14px',
    color: colors.textLight,
    marginBottom: '32px',
  },
  section: {
    marginBottom: '28px',
  },
  h2: {
    fontSize: '20px',
    fontWeight: '600',
    marginBottom: '12px',
    color: colors.text,
  },
  h3: {
    fontSize: '16px',
    fontWeight: '600',
    marginTop: '12px',
    marginBottom: '8px',
    color: colors.text,
  },
  p: {
    fontSize: '15px',
    lineHeight: 1.65,
    color: colors.text,
    marginBottom: '12px',
  },
  ul: {
    marginBottom: '12px',
    paddingLeft: '24px',
    fontSize: '15px',
    lineHeight: 1.65,
    color: colors.text,
  },
  link: {
    color: colors.primary,
    fontWeight: 600,
    textDecoration: 'none',
  },
}
