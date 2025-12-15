'use client'

import { useEffect, useState } from 'react'
import { createClient } from '../lib/supabase'
import { User } from '@supabase/supabase-js'
import { useRouter } from 'next/navigation'
import Header from '../components/header'
import { colors } from '../styles/shared'

type Placement = 'top' | 'right' | 'bottom' | 'left'

interface TooltipItem {
  id: string
  selector: string
  content: string
  placement: Placement
}

interface PageItem {
  id: string
  path: string
  tooltips: TooltipItem[]
}

interface Project {
  id: number
  user_id: string
  website_url: string | null
  config: PageItem[] | null
}

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [saveStatus, setSaveStatus] = useState('')
  const [websiteUrl, setWebsiteUrl] = useState('')
  const [pages, setPages] = useState<PageItem[]>([])
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null)
  const [newPagePath, setNewPagePath] = useState('')
  const [newTooltipSelector, setNewTooltipSelector] = useState('')
  const [newTooltipContent, setNewTooltipContent] = useState('')
  const [newTooltipPlacement, setNewTooltipPlacement] = useState<Placement>('top')
  
  const supabase = createClient()
  const router = useRouter()

  const generateId = () => Math.random().toString(36).slice(2, 10)

  const normalizeConfig = (raw: any): PageItem[] => {
    if (Array.isArray(raw)) {
      return raw as PageItem[]
    }

    // fallback: объект вида { pages: [...] }
    if (raw && typeof raw === 'object' && Array.isArray((raw as any).pages)) {
      return (raw as any).pages as PageItem[]
    }

    // ещё более старый формат { tooltips: [...] }
    if (raw && typeof raw === 'object' && Array.isArray((raw as any).tooltips)) {
      return [
        {
          id: generateId(),
          path: '/',
          tooltips: (raw as any).tooltips.map((t: any) => ({
            id: generateId(),
            selector: t.selector || '',
            content: t.text || '',
            placement: (t.placement as Placement) || 'top',
          })),
        },
      ]
    }

    return []
  }

  useEffect(() => {
    checkUser()
  }, [])

  // На всякий случай автовыбираем первый проект,
  // если он уже есть, а selectedProject почему‑то пустой.
  useEffect(() => {
    if (!selectedProject && projects.length > 0) {
      selectProject(projects[0])
    }
  }, [projects, selectedProject])

  async function checkUser() {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      router.push('/')
      return
    }
    
    setUser(user)
    await loadProjects(user.id)
    setLoading(false)
  }

  async function loadProjects(userId: string) {
    const { data } = await supabase
      .from('projects')
      .select('id, user_id, website_url, config')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    
    if (!data || data.length === 0) {
      // Автосоздаём первый проект, чтобы сразу показать UI сайта/страниц/тултипов
      const { data: created, error } = await supabase
        .from('projects')
        .insert({
          user_id: userId,
          website_url: '',
          config: [],
        })
        .select()
        .single()

      if (!error && created) {
        setProjects([created])
        setSelectedProject(created)
        setWebsiteUrl(created.website_url || '')
        const cfg = normalizeConfig(created.config)
        setPages(cfg)
        setSelectedPageId(cfg[0]?.id ?? null)
      }

      return
    }

    setProjects(data)

    // По умолчанию выбираем первый проект и инициализируем его конфиг
    const initial = data[0]
    setSelectedProject(initial)
    setWebsiteUrl(initial.website_url || '')
    const cfg = normalizeConfig(initial.config)
    setPages(cfg)
    setSelectedPageId(cfg[0]?.id ?? null)
  }

  async function createProject() {
    // В текущей версии мы не создаём проекты вручную через UI —
    // первый проект создаётся автоматически в loadProjects.
    // Функция оставлена на будущее, если понадобится поддержка нескольких проектов.
    return
  }

  async function saveTooltips() {
    if (!selectedProject) return

    const config = pages

    const { error } = await supabase
      .from('projects')
      .update({
        website_url: websiteUrl.trim(),
        config,
      })
      .eq('id', selectedProject.id)
    
    if (!error) {
      setSaveStatus('✓ Saved successfully!')
      setTimeout(() => setSaveStatus(''), 3000)
      
      const updatedProjects = projects.map(p => 
        p.id === selectedProject.id 
          ? { ...p, website_url: websiteUrl.trim(), config }
          : p
      )
      setProjects(updatedProjects)
      setSelectedProject({ ...selectedProject, website_url: websiteUrl.trim(), config })
    } else {
      setSaveStatus('✗ Failed to save configuration')
      setTimeout(() => setSaveStatus(''), 3000)
    }
  }

  async function deleteProject(projectId: number) {
    if (!confirm('Delete this project? This action cannot be undone.')) return
    
    await supabase.from('projects').delete().eq('id', Number(projectId))
    setProjects(projects.filter(p => p.id !== projectId))
    if (selectedProject && selectedProject.id === projectId) {
      setSelectedProject(null)
    }
  }

  function selectProject(project: Project) {
    setSelectedProject(project)
    setWebsiteUrl(project.website_url || '')
    const cfg = normalizeConfig(project.config)
    setPages(cfg)
    setSelectedPageId(cfg[0]?.id ?? null)
    setNewPagePath('')
    setNewTooltipSelector('')
    setNewTooltipContent('')
    setNewTooltipPlacement('top')
    setSaveStatus('')
  }

  const addPage = () => {
    const path = newPagePath.trim()
    if (!path) return

    const newPage: PageItem = {
      id: generateId(),
      path: path.startsWith('/') ? path : `/${path}`,
      tooltips: [],
    }

    const updated = [...pages, newPage]
    setPages(updated)
    setSelectedPageId(newPage.id)
    setNewPagePath('')
  }

  const removePage = (pageId: string) => {
    const updated = pages.filter(p => p.id !== pageId)
    setPages(updated)
    if (selectedPageId === pageId) {
      setSelectedPageId(updated[0]?.id ?? null)
    }
  }

  const addTooltip = () => {
    if (!selectedPageId) return
    const selector = newTooltipSelector.trim()
    const content = newTooltipContent.trim()
    if (!selector || !content) return

    const updated = pages.map(p => {
      if (p.id !== selectedPageId) return p
      const tooltip: TooltipItem = {
        id: generateId(),
        selector,
        content,
        placement: newTooltipPlacement,
      }
      return { ...p, tooltips: [...p.tooltips, tooltip] }
    })

    setPages(updated)
    setNewTooltipSelector('')
    setNewTooltipContent('')
    setNewTooltipPlacement('top')
  }

  const removeTooltip = (pageId: string, tooltipId: string) => {
    const updated = pages.map(p => {
      if (p.id !== pageId) return p
      return { ...p, tooltips: p.tooltips.filter(t => t.id !== tooltipId) }
    })
    setPages(updated)
  }

  const updateTooltipField = (
    pageId: string,
    tooltipId: string,
    field: 'selector' | 'content' | 'placement',
    value: string
  ) => {
    const updated = pages.map(p => {
      if (p.id !== pageId) return p
      return {
        ...p,
        tooltips: p.tooltips.map(t =>
          t.id === tooltipId
            ? { ...t, [field]: field === 'placement' ? (value as Placement) : value }
            : t
        ),
      }
    })
    setPages(updated)
  }

  if (loading) {
    return (
      <>
        <Header />
        <div style={styles.loadingContainer}>
          <div style={styles.spinner}></div>
          <p>Loading dashboard...</p>
        </div>
      </>
    )
  }

  return (
    <>
      <Header />
      
      <div style={styles.container}>
        <div style={styles.mainCard}>
          <div style={styles.header}>
            <div>
              <h1 style={styles.title}>My Projects</h1>
              <p style={styles.subtitle}>
                Manage tooltips for your applications
              </p>
            </div>
          </div>

          <div style={styles.layout}>
            {/* Editor – всегда показываем UI, даже без проектов в базе */}
            <div style={styles.editorPanel}>
                <div style={styles.editorHeader}>
                  <div>
                    <h2 style={styles.editorTitle}>
                      My Website
                    </h2>
                    <div style={styles.projectMeta}>
                      <span style={styles.projectId}>
                        ID: {selectedProject ? String(selectedProject.id) : 'local-preview'}
                      </span>
                      <span style={styles.tooltipCount}>
                        {pages.reduce((acc, p) => acc + p.tooltips.length, 0)} tooltip(s)
                      </span>
                    </div>
                  </div>
                  {saveStatus && (
                    <div style={{
                      ...styles.saveStatus,
                      ...(saveStatus.includes('✓') ? styles.saveStatusSuccess : styles.saveStatusError)
                    }}>
                      {saveStatus}
                    </div>
                  )}
                </div>
                
                <div style={styles.editorSection}>
                    <div style={styles.websiteSection}>
                      <label style={styles.label}>
                        Website URL
                      </label>
                      <input
                        type="text"
                        value={websiteUrl}
                        onChange={(e) => setWebsiteUrl(e.target.value)}
                        placeholder="https://www.example.com"
                        style={styles.websiteInput}
                      />
                      <p style={styles.websiteHint}>
                        One website per project. Use full domain, e.g. https://www.myapp.com
                      </p>
                    </div>

                    <div style={styles.pagesLayout}>
                      <div style={styles.pagesSidebar}>
                        <div style={styles.pagesHeader}>
                          <h3 style={styles.sectionHeading}>Pages</h3>
                          <p style={styles.sectionSubheading}>
                            Define pages of your application (e.g. /pricing, /dashboard)
                          </p>
                        </div>

                        <div style={styles.newPageRow}>
                          <input
                            type="text"
                            value={newPagePath}
                            onChange={(e) => setNewPagePath(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && addPage()}
                            placeholder="/pricing"
                            style={styles.pageInput}
                          />
                          <button style={styles.smallButton} onClick={addPage}>
                            Add page
                          </button>
                        </div>

                        <div style={styles.pagesList}>
                          {pages.map(page => (
                            <div
                              key={page.id}
                              style={{
                                ...styles.pageItem,
                                ...(selectedPageId === page.id ? styles.pageItemActive : {}),
                              }}
                              onClick={() => setSelectedPageId(page.id)}
                            >
                              <span style={styles.pagePath}>{page.path}</span>
                              <span style={styles.pageTooltipCount}>
                                {page.tooltips.length} tooltip(s)
                              </span>
                              <button
                                style={styles.pageDeleteButton}
                                onClick={(e) => {
                                  e.stopPropagation()
                                  removePage(page.id)
                                }}
                              >
                                ×
                              </button>
                            </div>
                          ))}

                          {pages.length === 0 && (
                            <div style={styles.pagesEmpty}>
                              <p style={styles.pagesEmptyText}>
                                No pages yet. Start by adding your first page above.
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      <div style={styles.tooltipsPanel}>
                        {selectedPageId ? (
                          (() => {
                            const currentPage = pages.find(p => p.id === selectedPageId)
                            if (!currentPage) return null
                            return (
                              <>
                                <div style={styles.tooltipsHeader}>
                                  <div>
                                    <h3 style={styles.sectionHeading}>
                                      Tooltips for {currentPage.path}
                                    </h3>
                                    <p style={styles.sectionSubheading}>
                                      Define CSS selectors, content, and placement for each tooltip.
                                    </p>
                                  </div>
                                </div>

                                <div style={styles.newTooltipCard}>
                                  <div style={styles.fieldRow}>
                                    <div style={styles.fieldGroup}>
                                      <label style={styles.fieldLabel}>CSS selector</label>
                                      <input
                                        type="text"
                                        value={newTooltipSelector}
                                        onChange={(e) => setNewTooltipSelector(e.target.value)}
                                        placeholder=".pricing-button"
                                        style={styles.fieldInput}
                                      />
                                    </div>
                                    <div style={styles.fieldGroup}>
                                      <label style={styles.fieldLabel}>Placement</label>
                                      <select
                                        value={newTooltipPlacement}
                                        onChange={(e) =>
                                          setNewTooltipPlacement(e.target.value as Placement)
                                        }
                                        style={styles.fieldSelect}
                                      >
                                        <option value="top">Top</option>
                                        <option value="right">Right</option>
                                        <option value="bottom">Bottom</option>
                                        <option value="left">Left</option>
                                      </select>
                                    </div>
                                  </div>

                                  <div style={styles.fieldGroup}>
                                    <label style={styles.fieldLabel}>Content</label>
                                    <textarea
                                      value={newTooltipContent}
                                      onChange={(e) => setNewTooltipContent(e.target.value)}
                                      placeholder="Explain what happens when user clicks this button…"
                                      style={styles.tooltipTextarea}
                                    />
                                  </div>

                                  <button style={styles.addTooltipButton} onClick={addTooltip}>
                                    Add tooltip
                                  </button>
                                </div>

                                <div style={styles.tooltipsList}>
                                  {currentPage.tooltips.map(tooltip => (
                                    <div key={tooltip.id} style={styles.tooltipItem}>
                                      <div style={styles.tooltipRow}>
                                        <div style={styles.tooltipTag}>
                                          {tooltip.placement.toUpperCase()}
                                        </div>
                                        <button
                                          style={styles.tooltipDeleteButton}
                                          onClick={() =>
                                            removeTooltip(currentPage.id, tooltip.id)
                                          }
                                        >
                                          Remove
                                        </button>
                                      </div>

                                      <div style={styles.fieldGroup}>
                                        <label style={styles.fieldLabel}>CSS selector</label>
                                        <input
                                          type="text"
                                          value={tooltip.selector}
                                          onChange={(e) =>
                                            updateTooltipField(
                                              currentPage.id,
                                              tooltip.id,
                                              'selector',
                                              e.target.value
                                            )
                                          }
                                          style={styles.fieldInput}
                                        />
                                      </div>

                                      <div style={styles.fieldGroup}>
                                        <label style={styles.fieldLabel}>Content</label>
                                        <textarea
                                          value={tooltip.content}
                                          onChange={(e) =>
                                            updateTooltipField(
                                              currentPage.id,
                                              tooltip.id,
                                              'content',
                                              e.target.value
                                            )
                                          }
                                          style={styles.tooltipTextarea}
                                        />
                                      </div>

                                      <div style={styles.fieldGroup}>
                                        <label style={styles.fieldLabel}>Placement</label>
                                        <select
                                          value={tooltip.placement}
                                          onChange={(e) =>
                                            updateTooltipField(
                                              currentPage.id,
                                              tooltip.id,
                                              'placement',
                                              e.target.value
                                            )
                                          }
                                          style={styles.fieldSelect}
                                        >
                                          <option value="top">Top</option>
                                          <option value="right">Right</option>
                                          <option value="bottom">Bottom</option>
                                          <option value="left">Left</option>
                                        </select>
                                      </div>
                                    </div>
                                  ))}

                                  {currentPage.tooltips.length === 0 && (
                                    <div style={styles.tooltipsEmpty}>
                                      <p style={styles.tooltipsEmptyText}>
                                        No tooltips yet. Use the form above to create your first
                                        tooltip.
                                      </p>
                                    </div>
                                  )}
                                </div>
                              </>
                            )
                          })()
                        ) : (
                          <div style={styles.tooltipsEmpty}>
                            <p style={styles.tooltipsEmptyText}>
                              Select a page or create a new one to start adding tooltips.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <button onClick={saveTooltips} style={styles.saveButton}>
                      Save configuration
                    </button>
                  </div>

                <div style={styles.apiInfo}>
                    <h3 style={styles.apiTitle}>API Integration</h3>
                    {selectedProject ? (
                      <>
                        <p style={styles.apiDescription}>
                          Use this endpoint to fetch tooltips in your application:
                        </p>
                        <code style={styles.codeBlock}>
                          GET {window.location.origin}/api/project?id={selectedProject.id}
                        </code>
                      
                        <details style={styles.exampleDetails}>
                          <summary style={styles.exampleSummary}>Show example response</summary>
                          <pre style={styles.exampleCode}>
                            {JSON.stringify(selectedProject.config ?? { pages }, null, 2)}
                          </pre>
                        </details>
                      </>
                    ) : (
                      <p style={styles.apiDescription}>
                        Connect your database to generate a project ID and API endpoint.
                      </p>
                    )}
                </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

const styles = {
  loadingContainer: {
    minHeight: '80vh',
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    gap: '20px',
  },
  spinner: {
    width: '50px',
    height: '50px',
    border: `4px solid ${colors.border}`,
    borderTop: `4px solid ${colors.primary}`,
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  container: {
    minHeight: 'calc(100vh - 73px)',
    padding: '40px 20px',
    background: colors.background,
  },
  mainCard: {
    maxWidth: '1400px',
    margin: '0 auto',
    background: colors.white,
    borderRadius: '16px',
    padding: '40px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
  },
  header: {
    marginBottom: '40px',
    paddingBottom: '30px',
    borderBottom: `2px solid ${colors.border}`,
  },
  title: {
    fontSize: '32px',
    fontWeight: 'bold',
    margin: '0 0 8px 0',
    color: colors.text,
  },
  subtitle: {
    fontSize: '16px',
    color: colors.textLight,
    margin: 0,
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: '320px 1fr',
    gap: '40px',
    minHeight: '600px',
  },
  sidebar: {
    borderRight: `2px solid ${colors.border}`,
    paddingRight: '30px',
  },
  createProjectBox: {
    display: 'flex',
    gap: '10px',
    marginBottom: '24px',
  },
  projectInput: {
    flex: 1,
    padding: '12px 16px',
    fontSize: '14px',
    border: `2px solid ${colors.border}`,
    borderRadius: '8px',
    outline: 'none',
  },
  createButton: {
    padding: '12px 20px',
    fontSize: '14px',
    fontWeight: '600',
    color: colors.white,
    background: colors.primary,
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    whiteSpace: 'nowrap' as const,
  },
  projectsList: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '8px',
  },
  projectItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '14px 16px',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    background: colors.background,
    border: '2px solid transparent',
  },
  projectItemActive: {
    background: colors.primary,
    color: colors.white,
    borderColor: colors.primaryDark,
  },
  projectName: {
    fontSize: '15px',
    fontWeight: '500',
  },
  deleteButton: {
    width: '28px',
    height: '28px',
    fontSize: '24px',
    color: colors.danger,
    background: 'rgba(229, 62, 62, 0.1)',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s',
  },
  emptyState: {
    textAlign: 'center' as const,
    padding: '40px 20px',
  },
  emptyText: {
    fontSize: '16px',
    color: colors.textMuted,
    margin: '0 0 8px 0',
  },
  emptyHint: {
    fontSize: '14px',
    color: colors.textMuted,
    margin: 0,
  },
  editorPanel: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '30px',
  },
  editorHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingBottom: '20px',
    borderBottom: `2px solid ${colors.border}`,
  },
  editorTitle: {
    fontSize: '24px',
    fontWeight: 'bold',
    margin: '0 0 8px 0',
    color: colors.text,
  },
  projectMeta: {
    display: 'flex',
    gap: '16px',
    fontSize: '13px',
  },
  projectId: {
    color: colors.textMuted,
    fontFamily: 'monospace',
  },
  tooltipCount: {
    color: colors.textLight,
    fontWeight: '500',
  },
  saveStatus: {
    padding: '8px 16px',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: '500',
  },
  saveStatusSuccess: {
    background: '#d4edda',
    color: '#155724',
  },
  saveStatusError: {
    background: '#f8d7da',
    color: '#721c24',
  },
  editorSection: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '16px',
  },
  websiteSection: {
    marginBottom: '24px',
  },
  label: {
    fontSize: '15px',
    fontWeight: '600',
    color: colors.text,
  },
  websiteInput: {
    width: '100%',
    padding: '12px 16px',
    fontSize: '14px',
    border: `2px solid ${colors.border}`,
    borderRadius: '8px',
    outline: 'none',
    boxSizing: 'border-box' as const,
  },
  websiteHint: {
    marginTop: '8px',
    fontSize: '13px',
    color: colors.textMuted,
  },
  pagesLayout: {
    display: 'grid',
    gridTemplateColumns: '320px 1fr',
    gap: '24px',
    alignItems: 'flex-start',
  },
  pagesSidebar: {
    borderRight: `1px solid ${colors.border}`,
    paddingRight: '20px',
  },
  pagesHeader: {
    marginBottom: '16px',
  },
  sectionHeading: {
    fontSize: '16px',
    fontWeight: 600,
    margin: '0 0 4px 0',
    color: colors.text,
  },
  sectionSubheading: {
    fontSize: '13px',
    color: colors.textLight,
    margin: 0,
  },
  newPageRow: {
    display: 'flex',
    gap: '8px',
    marginBottom: '16px',
  },
  pageInput: {
    flex: 1,
    padding: '10px 12px',
    fontSize: '14px',
    border: `2px solid ${colors.border}`,
    borderRadius: '8px',
    outline: 'none',
  },
  smallButton: {
    padding: '10px 14px',
    fontSize: '13px',
    fontWeight: 600,
    borderRadius: '8px',
    border: 'none',
    cursor: 'pointer',
    background: colors.primary,
    color: colors.white,
  },
  pagesList: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '8px',
  },
  pageItem: {
    display: 'grid',
    gridTemplateColumns: '1fr auto auto',
    alignItems: 'center',
    gap: '6px',
    padding: '10px 12px',
    borderRadius: '8px',
    background: colors.background,
    cursor: 'pointer',
    border: `1px solid ${colors.border}`,
  },
  pageItemActive: {
    borderColor: colors.primary,
    background: '#ebf4ff',
  },
  pagePath: {
    fontSize: '14px',
    fontWeight: 500,
    color: colors.text,
  },
  pageTooltipCount: {
    fontSize: '12px',
    color: colors.textMuted,
    justifySelf: 'flex-end',
  },
  pageDeleteButton: {
    border: 'none',
    background: 'transparent',
    color: colors.textMuted,
    cursor: 'pointer',
    fontSize: '18px',
    lineHeight: 1,
  },
  pagesEmpty: {
    padding: '16px 12px',
    fontSize: '13px',
    color: colors.textMuted,
  },
  pagesEmptyText: {
    margin: 0,
  },
  tooltipsPanel: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '16px',
  },
  tooltipsHeader: {
    marginBottom: '8px',
  },
  newTooltipCard: {
    padding: '16px',
    borderRadius: '12px',
    background: colors.background,
    border: `1px solid ${colors.border}`,
    marginBottom: '16px',
  },
  fieldRow: {
    display: 'flex',
    gap: '12px',
    marginBottom: '12px',
    flexWrap: 'wrap' as const,
  },
  fieldGroup: {
    flex: 1,
    minWidth: '180px',
  },
  fieldLabel: {
    fontSize: '13px',
    fontWeight: 500,
    color: colors.text,
    marginBottom: '4px',
    display: 'block',
  },
  fieldInput: {
    width: '100%',
    padding: '10px 12px',
    fontSize: '14px',
    borderRadius: '8px',
    border: `2px solid ${colors.border}`,
    outline: 'none',
    boxSizing: 'border-box' as const,
  },
  fieldSelect: {
    width: '100%',
    padding: '10px 12px',
    fontSize: '14px',
    borderRadius: '8px',
    border: `2px solid ${colors.border}`,
    outline: 'none',
    background: colors.white,
  },
  tooltipTextarea: {
    width: '100%',
    minHeight: '80px',
    padding: '10px 12px',
    fontSize: '14px',
    borderRadius: '8px',
    border: `2px solid ${colors.border}`,
    outline: 'none',
    resize: 'vertical' as const,
    boxSizing: 'border-box' as const,
  },
  addTooltipButton: {
    marginTop: '8px',
    padding: '10px 18px',
    fontSize: '14px',
    fontWeight: 600,
    borderRadius: '8px',
    border: 'none',
    cursor: 'pointer',
    background: colors.primary,
    color: colors.white,
  },
  tooltipsList: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '12px',
  },
  tooltipItem: {
    padding: '14px 16px',
    borderRadius: '12px',
    border: `1px solid ${colors.border}`,
    background: colors.white,
  },
  tooltipRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '10px',
  },
  tooltipTag: {
    padding: '4px 8px',
    borderRadius: '999px',
    fontSize: '11px',
    fontWeight: 600,
    background: '#edf2ff',
    color: colors.primary,
  },
  tooltipDeleteButton: {
    border: 'none',
    background: 'transparent',
    color: colors.danger,
    fontSize: '13px',
    cursor: 'pointer',
  },
  tooltipsEmpty: {
    padding: '16px',
    borderRadius: '12px',
    background: colors.background,
    border: `1px solid ${colors.border}`,
  },
  tooltipsEmptyText: {
    margin: 0,
    fontSize: '13px',
    color: colors.textMuted,
  },
  saveButton: {
    padding: '14px 28px',
    fontSize: '16px',
    fontWeight: '600',
    color: colors.white,
    background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)`,
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    alignSelf: 'flex-start',
    transition: 'transform 0.2s',
  },
  apiInfo: {
    padding: '24px',
    background: colors.background,
    borderRadius: '12px',
    border: "1px solid ${colors.border}",
  },
  apiTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    margin: '0 0 12px 0',
    color: colors.text,
  },
  apiDescription: {
    fontSize: '14px',
    color: colors.textLight,
    margin: '0 0 16px 0',
  },
  codeBlock: {
    display: 'block',
    padding: '12px 16px',
    background: '#1a202c',
    color: colors.success,
    borderRadius: '8px',
    fontFamily: 'monospace',
    fontSize: '13px',
    overflowX: 'auto' as const,
  },
  exampleDetails: {
    marginTop: '16px',
  },
  exampleSummary: {
    fontSize: '14px',
    color: colors.primary,
    cursor: 'pointer',
    fontWeight: '500',
  },
  exampleCode: {
    marginTop: '12px',
    padding: '16px',
    background: '#1a202c',
    color: colors.success,
    borderRadius: '8px',
    fontFamily: 'monospace',
    fontSize: '12px',
    overflowX: 'auto' as const,
    lineHeight: '1.6',
  },
  emptyEditor: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    minHeight: '400px',
  },
  emptyEditorIcon: {
    fontSize: '64px',
    marginBottom: '20px',
    opacity: 0.5,
  },
  emptyEditorText: {
    fontSize: '16px',
    color: colors.textMuted,
  }
}
