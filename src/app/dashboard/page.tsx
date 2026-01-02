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
  const [newPagePath, setNewPagePath] = useState('')
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null)
  const [selectedTooltipId, setSelectedTooltipId] = useState<string | null>(null)

  const [newTooltipSelectors, setNewTooltipSelectors] = useState<{ [pageId: string]: string }>({})
  const [newTooltipContents, setNewTooltipContents] = useState<{ [pageId: string]: string }>({})
  const [newTooltipPlacements, setNewTooltipPlacements] = useState<{ [pageId: string]: Placement }>({})

  const [errors, setErrors] = useState<{ [pageId: string]: { selector?: string; content?: string } }>({})

  const [isAddPressed, setIsAddPressed] = useState<{ [pageId: string]: boolean }>({})
  const [isSavePressed, setIsSavePressed] = useState(false)
  const [isMobile, setIsMobile] = useState(true) 

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)  
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    
    return () => window.removeEventListener('resize', checkMobile)
  }, [])
  
  const supabase = createClient()
  const router = useRouter()

  const generateId = () => Math.random().toString(36).slice(2, 10)

  const normalizeConfig = (raw: any): PageItem[] => {
    if (Array.isArray(raw)) {
      return raw as PageItem[]
    }

    if (raw && typeof raw === 'object' && Array.isArray((raw as any).pages)) {
      return (raw as any).pages as PageItem[]
    }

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
    
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 900)
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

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
      }

      return
    }

    setProjects(data)

    const initial = data[0]
    setSelectedProject(initial)
    setWebsiteUrl(initial.website_url || '')
    const cfg = normalizeConfig(initial.config)
    setPages(cfg)
    setSaveStatus('')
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
      setSaveStatus('✓ Saved!')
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
    setNewTooltipSelectors({})
    setNewTooltipContents({})
    setNewTooltipPlacements({})
    setSelectedPageId(null)
    setSelectedTooltipId(null)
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
    setNewPagePath('')
    setNewTooltipSelectors({ ...newTooltipSelectors, [newPage.id]: '' })
    setNewTooltipContents({ ...newTooltipContents, [newPage.id]: '' })
    setNewTooltipPlacements({ ...newTooltipPlacements, [newPage.id]: 'top' })
    setSelectedPageId(newPage.id)
    setSelectedTooltipId(null)
  }

  const removePage = (pageId: string) => {
    if (!confirm('Delete this page and all its tooltips? This action cannot be undone.')) {
      return
    }
  
    const updated = pages.filter(p => p.id !== pageId)
    setPages(updated)
    if (selectedPageId === pageId) {
      setSelectedPageId(null)
      setSelectedTooltipId(null)
    }
  }

  const addTooltip = (pageId: string) => {
    const selector = (newTooltipSelectors[pageId] || '').trim()
    const content = (newTooltipContents[pageId] || '').trim()

    let hasError = false
    const newErrors = { ...errors }
    if (!selector) {
      newErrors[pageId] = { ...newErrors[pageId], selector: 'This field is mandatory' }
      hasError = true
    }
    if (!content) {
      newErrors[pageId] = { ...newErrors[pageId], content: 'This field is mandatory' }
      hasError = true
    }
    setErrors(newErrors)
    if (hasError) return

    const updated = pages.map(p => {
      if (p.id !== pageId) return p
      const tooltip: TooltipItem = {
        id: generateId(),
        selector,
        content,
        placement: newTooltipPlacements[pageId] || 'top',
      }
      return { ...p, tooltips: [...p.tooltips, tooltip] }
    })

    setPages(updated)
    setNewTooltipSelectors({ ...newTooltipSelectors, [pageId]: '' })
    setNewTooltipContents({ ...newTooltipContents, [pageId]: '' })
    setNewTooltipPlacements({ ...newTooltipPlacements, [pageId]: 'top' })
    setErrors({ ...errors, [pageId]: {} })

    const newlyCreated = updated.find(p => p.id === pageId)?.tooltips.slice(-1)[0]
    if (newlyCreated) {
      setSelectedPageId(pageId)
      setSelectedTooltipId(newlyCreated.id)
    }
  }

  const removeTooltip = (pageId: string, tooltipId: string) => {
    const updated = pages.map(p => {
      if (p.id !== pageId) return p
      return { ...p, tooltips: p.tooltips.filter(t => t.id !== tooltipId) }
    })
    setPages(updated)
    if (selectedTooltipId === tooltipId) {
      setSelectedTooltipId(null)
    }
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

  const handleCopyScript = () => {
    if (!selectedProject) return
    const script = `<script src="${window.location.origin}/sdk.js?id=${selectedProject.id}"></script>`
    navigator.clipboard.writeText(script)
    setSaveStatus('Copied to clipboard!')
    setTimeout(() => setSaveStatus(''), 2000)
  }

  const selectedPage = selectedPageId ? pages.find(p => p.id === selectedPageId) : null
  const selectedTooltip = selectedPage && selectedTooltipId
    ? selectedPage.tooltips.find(t => t.id === selectedTooltipId) || null
    : null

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
      
      <div style={isMobile ? mobileStyles.container : styles.container}>
        <div style={isMobile ? mobileStyles.mainCard : styles.mainCard}>
          <div style={isMobile ? mobileStyles.headerRow : styles.headerRow}>
            <div>
              <h1 style={isMobile ? mobileStyles.title : styles.title}>My Tooltips</h1>
              <p style={isMobile ? mobileStyles.subtitle : styles.subtitle}>Configure tooltips for your website</p>
            </div>
          </div>

          <div style={styles.layout}>
            <div style={styles.editorPanel}>
              <div style={styles.editorSection}>
                <div style={isMobile ? mobileStyles.websiteSection : styles.websiteSection}>
                  <label style={styles.label}>Website URL</label>
                  <input
                    type="text"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://www.example.com"
                    style={isMobile ? mobileStyles.websiteInput : styles.websiteInput}
                  />
                  <p style={isMobile ? mobileStyles.websiteHint : styles.websiteHint}>
                    One website per project. Use full domain.
                  </p>
                </div>

                <div style={styles.pagesSection}>
                  <div style={isMobile ? mobileStyles.pagesHeader : styles.pagesHeader}>
                    <h3 style={isMobile ? mobileStyles.sectionHeading : styles.sectionHeading}>Pages</h3>
                    <p style={isMobile ? mobileStyles.sectionSubheading : styles.sectionSubheading}>
                      Specify pages of your application (e.g. /pricing, /dashboard)
                    </p>
                  </div>

                  <div style={styles.newPageInputContainer}>
                    <input
                      type="text"
                      value={newPagePath}
                      onChange={(e) => setNewPagePath(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newPagePath.trim()) {
                          addPage()
                        }
                      }}
                      placeholder="Add new page (e.g. /pricing or / for home page)"
                      style={isMobile ? mobileStyles.newPageInput : styles.newPageInput}
                      onBlur={() => {
                        if (newPagePath.trim()) {
                          setTimeout(addPage, 100)
                        }
                      }}
                    />
                  </div>

                  <div style={isMobile ? mobileStyles.pagesContainer : styles.pagesContainer}>
                    <div style={isMobile ? mobileStyles.pagesList : styles.pagesList}>
                      {pages.map(page => (
                        <div
                          key={page.id}
                          style={{
                            ...(isMobile ? mobileStyles.pageItem : styles.pageItem),
                            ...(selectedPageId === page.id ? (isMobile ? mobileStyles.pageItemSelected : styles.pageItemSelected) : {}),
                          }}
                          onClick={() => {
                            setSelectedPageId(page.id)
                            setSelectedTooltipId(null)
                          }}
                        >
                          <div style={isMobile ? mobileStyles.pageItemContent : styles.pageItemContent}>
                            <div style={isMobile ? mobileStyles.pageIcon : styles.pageIcon}>📄</div>
                            <div style={styles.pageInfo}>
                              <div style={isMobile ? mobileStyles.pagePath : styles.pagePath}>
                                {(websiteUrl || '') + (page.path || '')}
                              </div>
                              <div style={isMobile ? mobileStyles.pageTooltipCount : styles.pageTooltipCount}>
                                {page.tooltips.length} tooltip{page.tooltips.length !== 1 ? 's' : ''}
                              </div>
                            </div>
                            <button
                              style={isMobile ? mobileStyles.pageDeleteButton : styles.pageDeleteButton}
                              onClick={(e) => {
                                e.stopPropagation()
                                removePage(page.id)
                              }}
                            >
                              ×
                            </button>
                          </div>

                          {page.tooltips.length > 0 && (
                            <div style={isMobile ? mobileStyles.pageTooltipsInline : styles.pageTooltipsInline}>
                              {page.tooltips.map(tooltip => (
                                <button
                                  key={tooltip.id}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setSelectedPageId(page.id)
                                    setSelectedTooltipId(tooltip.id)
                                  }}
                                  style={{
                                    ...(isMobile ? mobileStyles.pageTooltipPill : styles.pageTooltipPill),
                                    ...(selectedTooltipId === tooltip.id ? (isMobile ? mobileStyles.pageTooltipPillActive : styles.pageTooltipPillActive) : {})
                                  }}
                                >
                                  <span style={isMobile ? mobileStyles.pageTooltipPillSelector : styles.pageTooltipPillSelector}>{tooltip.selector || 'Untitled tooltip'}</span>
                                  <span style={isMobile ? mobileStyles.pageTooltipPillPlacement : styles.pageTooltipPillPlacement}>{tooltip.placement}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}

                      {pages.length === 0 && (
                        <div style={isMobile ? mobileStyles.pagesEmpty : styles.pagesEmpty}>
                          <p style={isMobile ? mobileStyles.pagesEmptyText : styles.pagesEmptyText}>
                            No pages yet. Type a path above to get started.
                          </p>
                        </div>
                      )}
                    </div>

                    <div style={isMobile ? mobileStyles.pageEditorContainer : styles.pageEditorContainer}>
                      {selectedPage ? (
                        <div style={styles.pageEditor}>
                          <div style={isMobile ? mobileStyles.newTooltipCard : styles.newTooltipCard}>
                            <div style={isMobile ? mobileStyles.tooltipFormRow : styles.tooltipFormRow}>
                              <div style={isMobile ? mobileStyles.fieldGroup : styles.fieldGroup}>
                                <label style={isMobile ? mobileStyles.fieldLabel : styles.fieldLabel}>Page Element</label>
                                <input
                                  type="text"
                                  value={newTooltipSelectors[selectedPage.id] || ''}
                                  onChange={(e) => {
                                    setNewTooltipSelectors({ ...newTooltipSelectors, [selectedPage.id]: e.target.value })
                                    if (e.target.value.trim()) {
                                      setErrors(prev => ({ ...prev, [selectedPage.id]: { ...prev[selectedPage.id], selector: undefined } }))
                                    }
                                  }}
                                  placeholder=".pricing-button"
                                  style={isMobile ? mobileStyles.fieldInput : styles.fieldInput}
                                />
                                {errors[selectedPage.id]?.selector && (
                                  <p style={styles.errorText}>
                                    {errors[selectedPage.id].selector}
                                  </p>
                                )}
                              </div>
                              <div style={isMobile ? mobileStyles.fieldGroup : styles.fieldGroup}>
                                <label style={isMobile ? mobileStyles.fieldLabel : styles.fieldLabel}>Placement</label>
                                <select
                                  value={newTooltipPlacements[selectedPage.id] || 'top'}
                                  onChange={(e) =>
                                    setNewTooltipPlacements({ ...newTooltipPlacements, [selectedPage.id]: e.target.value as Placement })
                                  }
                                  style={isMobile ? mobileStyles.fieldSelect : styles.fieldSelect}
                                >
                                  <option value="top">Top</option>
                                  <option value="right">Right</option>
                                  <option value="bottom">Bottom</option>
                                  <option value="left">Left</option>
                                </select>
                              </div>
                            </div>

                            <div style={styles.fieldGroup}>
                              <label style={isMobile ? mobileStyles.fieldLabel : styles.fieldLabel}>Content</label>
                              <textarea
                                value={newTooltipContents[selectedPage.id] || ''}
                                onChange={(e) => {
                                  setNewTooltipContents({ ...newTooltipContents, [selectedPage.id]: e.target.value })
                                  if (e.target.value.trim()) {
                                    setErrors(prev => ({ ...prev, [selectedPage.id]: { ...prev[selectedPage.id], content: undefined } }))
                                  }
                                }}
                                placeholder="Explain what happens when user clicks this button…"
                                style={isMobile ? mobileStyles.tooltipTextarea : styles.tooltipTextarea}
                              />
                              {errors[selectedPage.id]?.content && (
                                <p style={styles.errorText}>
                                  {errors[selectedPage.id].content}
                                </p>
                              )}
                            </div>

                            <button 
                              style={{
                                ...(isMobile ? mobileStyles.addTooltipButton : styles.addTooltipButton),
                                ...(isAddPressed[selectedPage.id] ? { transform: 'scale(0.98)', opacity: 0.9 } : {})
                              }} 
                              onClick={() => addTooltip(selectedPage.id)}
                              onMouseDown={() => setIsAddPressed({ ...isAddPressed, [selectedPage.id]: true })}
                              onMouseUp={() => setIsAddPressed({ ...isAddPressed, [selectedPage.id]: false })}
                              onMouseLeave={() => setIsAddPressed({ ...isAddPressed, [selectedPage.id]: false })}
                              onTouchStart={() => setIsAddPressed({ ...isAddPressed, [selectedPage.id]: true })}
                              onTouchEnd={() => setIsAddPressed({ ...isAddPressed, [selectedPage.id]: false })}
                            >
                              Add tooltip
                            </button>
                          </div>

                          {selectedTooltip ? (
                            <div style={isMobile ? mobileStyles.tooltipItem : styles.tooltipItem}>
                              <div style={isMobile ? mobileStyles.tooltipRow : styles.tooltipRow}>
                                <div style={isMobile ? mobileStyles.tooltipTag : styles.tooltipTag}>
                                  {selectedTooltip.placement.toUpperCase()}
                                </div>
                                <button
                                  style={isMobile ? mobileStyles.tooltipDeleteButton : styles.tooltipDeleteButton}
                                  onClick={() => removeTooltip(selectedPage.id, selectedTooltip.id)}
                                >
                                  Remove
                                </button>
                              </div>

                              <div style={styles.fieldGroup}>
                                <label style={isMobile ? mobileStyles.fieldLabel : styles.fieldLabel}>Page Element</label>
                                <input
                                  type="text"
                                  value={selectedTooltip.selector}
                                  onChange={(e) =>
                                    updateTooltipField(
                                      selectedPage.id,
                                      selectedTooltip.id,
                                      'selector',
                                      e.target.value
                                    )
                                  }
                                  style={isMobile ? mobileStyles.fieldInput : styles.fieldInput}
                                />
                              </div>

                              <div style={styles.fieldGroup}>
                                <label style={isMobile ? mobileStyles.fieldLabel : styles.fieldLabel}>Content</label>
                                <textarea
                                  value={selectedTooltip.content}
                                  onChange={(e) =>
                                    updateTooltipField(
                                      selectedPage.id,
                                      selectedTooltip.id,
                                      'content',
                                      e.target.value
                                    )
                                  }
                                  style={isMobile ? mobileStyles.tooltipTextarea : styles.tooltipTextarea}
                                />
                              </div>

                              <div style={styles.fieldGroup}>
                                <label style={isMobile ? mobileStyles.fieldLabel : styles.fieldLabel}>Placement</label>
                                <select
                                  value={selectedTooltip.placement}
                                  onChange={(e) =>
                                    updateTooltipField(
                                      selectedPage.id,
                                      selectedTooltip.id,
                                      'placement',
                                      e.target.value
                                    )
                                  }
                                  style={isMobile ? mobileStyles.fieldSelect : styles.fieldSelect}
                                >
                                  <option value="top">Top</option>
                                  <option value="right">Right</option>
                                  <option value="bottom">Bottom</option>
                                  <option value="left">Left</option>
                                </select>
                              </div>
                            </div>
                          ) : (
                            <div style={isMobile ? mobileStyles.pageEditorEmpty : styles.pageEditorEmpty}>
                              <div style={isMobile ? mobileStyles.pageEditorEmptyIcon : styles.pageEditorEmptyIcon}>🎯</div>
                              <p style={isMobile ? mobileStyles.pageEditorEmptyText : styles.pageEditorEmptyText}>
                                Select a tooltip on the left or create a new one.
                              </p>
                            </div>
                          )}
                        </div>
                      ) : pages.length > 0 ? (
                        <div style={isMobile ? mobileStyles.pageEditorEmpty : styles.pageEditorEmpty}>
                          <div style={isMobile ? mobileStyles.pageEditorEmptyIcon : styles.pageEditorEmptyIcon}>✨</div>
                          <p style={isMobile ? mobileStyles.pageEditorEmptyText : styles.pageEditorEmptyText}>Click a page on the left to edit its tooltips</p>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div style={isMobile ? mobileStyles.saveSection : styles.saveSection}>
                  {saveStatus && (
                    <div style={{
                      ...(isMobile ? mobileStyles.saveStatus : styles.saveStatus),
                      ...(saveStatus.includes('✓') || saveStatus.includes('Copied') ? (isMobile ? mobileStyles.saveStatusSuccess : styles.saveStatusSuccess) : (isMobile ? mobileStyles.saveStatusError : styles.saveStatusError))
                    }}>
                      {saveStatus}
                    </div>
                  )}
                  <button 
                    onClick={saveTooltips} 
                    style={{
                      ...(isMobile ? mobileStyles.saveButton : styles.saveButton),
                      ...(isSavePressed ? { transform: 'scale(0.98)', opacity: 0.9 } : {})
                    }}
                    onMouseDown={() => setIsSavePressed(true)}
                    onMouseUp={() => setIsSavePressed(false)}
                    onMouseLeave={() => setIsSavePressed(false)}
                    onTouchStart={() => setIsSavePressed(true)}
                    onTouchEnd={() => setIsSavePressed(false)}
                  >
                    Save configuration
                  </button>
                </div>
              </div>

              <div style={isMobile ? mobileStyles.apiInfo : styles.apiInfo}>
                <h3 style={isMobile ? mobileStyles.apiTitle : styles.apiTitle}>Integration</h3>
                {selectedProject ? (
                  <>
                    <p style={isMobile ? mobileStyles.apiDescription : styles.apiDescription}>
                      Add this script to the &lt;head&gt; of your website:
                    </p>
                    <div style={isMobile ? mobileStyles.scriptContainer : styles.scriptContainer}>
                      <pre style={isMobile ? mobileStyles.scriptCode : styles.scriptCode}>
                        {`<script src="${window.location.origin}/sdk.js?id=${selectedProject.id}"></script>`}
                      </pre>
                      <button
                        onClick={handleCopyScript}
                        style={isMobile ? mobileStyles.copyButton : styles.copyButton}
                        onMouseOver={(e) => (e.currentTarget.style.background = '#2d3748')}
                        onMouseOut={(e) => (e.currentTarget.style.background = 'transparent')}
                      >
                        📋
                      </button>
                    </div>
                  </>
                ) : (
                  <p style={isMobile ? mobileStyles.apiDescription : styles.apiDescription}>
                    Connect your database to generate a project ID and API endpoint.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </>
  )
}

// Desktop styles (старый дизайн)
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
  headerRow: {
    marginBottom: '12px',
  },
  title: {
    fontSize: '32px',
    fontWeight: 'bold' as const,
    margin: '0 0 8px 0',
    color: colors.text,
  },
  subtitle: {
    fontSize: '16px',
    color: colors.textLight,
    margin: 0,
  },
  layout: {
    minHeight: '600px',
  },
  editorPanel: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '12px',
  },
  editorSection: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '12px',
  },
  websiteSection: {
    marginBottom: '8px',
  },
  label: {
    fontSize: '15px',
    fontWeight: '600' as const,
    color: colors.text,
    display: 'block' as const,
    marginBottom: '8px',
  },
  websiteInput: {
    width: '100%',
    padding: '12px 16px',
    fontSize: '14px',
    border: `2px solid ${colors.border}`,
    borderRadius: '8px',
    outline: 'none',
    boxSizing: 'border-box' as const,
    transition: 'border-color 0.2s',
  },
  websiteHint: {
    marginTop: '8px',
    fontSize: '13px',
    color: colors.textMuted,
  },
  pagesSection: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '6px',
  },
  pagesHeader: {
    marginBottom: '8px',
  },
  sectionHeading: {
    fontSize: '18px',
    fontWeight: 600,
    margin: '0 0 4px 0',
    color: colors.text,
  },
  sectionSubheading: {
    fontSize: '14px',
    color: colors.textLight,
    margin: 0,
  },
  newPageInputContainer: {
    position: 'relative' as const,
  },
  newPageInput: {
    width: '100%',
    padding: '14px 20px',
    fontSize: '15px',
    border: `2px solid ${colors.border}`,
    borderRadius: '12px',
    outline: 'none',
    background: colors.background,
    transition: 'all 0.2s ease',
    boxSizing: 'border-box' as const,
  },
  pagesContainer: {
    display: 'flex',
    gap: '24px',
    minHeight: '500px',
  },
  pagesList: {
    flex: '0 0 320px',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '12px',
    maxHeight: '500px',
    overflowY: 'auto' as const,
    paddingRight: '4px',
    overflowX: 'visible' as const,
    overflow: 'visible' as const,
  },
  pageItem: {
    padding: '12px 14px',
    borderRadius: '14px',
    border: `2px solid transparent`,
    background: colors.background,
    cursor: 'pointer',
    transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
    position: 'relative' as const,
    overflow: 'visible' as const,
  },
  pageItemSelected: {
    borderColor: colors.primary,
    background: colors.white,
    boxShadow: `0 10px 30px rgba(99, 102, 241, 0.15)`,
    transform: 'translateY(-1px)',
  },
  pageItemContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '8px',
  },
  pageIcon: {
    fontSize: '20px',
  },
  pageInfo: {
    flex: 1,
    minWidth: 0,
  },
  pagePath: {
    fontSize: '15px',
    fontWeight: '500' as const,
    color: colors.text,
    marginBottom: '2px',
    whiteSpace: 'nowrap' as const,
    textOverflow: 'ellipsis',
    overflow: 'hidden',
  },
  pageTooltipCount: {
    fontSize: '13px',
    color: colors.textMuted,
  },
  pageDeleteButton: {
    border: 'none',
    background: 'transparent',
    color: colors.textMuted,
    cursor: 'pointer',
    fontSize: '18px',
    lineHeight: 1,
    padding: '2px 4px',
    borderRadius: '4px',
    transition: 'all 0.2s',
  },
  pageTooltipsInline: {
    display: 'flex',
    flexWrap: 'wrap' as const,
    gap: '6px',
    marginTop: '4px',
  },
  pageTooltipPill: {
    borderRadius: '999px',
    border: `1px solid ${colors.border}`,
    padding: '4px 10px',
    fontSize: '12px',
    background: colors.white,
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    maxWidth: '100%',
  },
  pageTooltipPillActive: {
    borderColor: colors.primary,
    background: colors.primary + '10',
    color: colors.primary,
  },
  pageTooltipPillSelector: {
    maxWidth: '150px',
    whiteSpace: 'nowrap' as const,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  pageTooltipPillPlacement: {
    padding: '2px 6px',
    borderRadius: '999px',
    background: colors.background,
    fontSize: '11px',
    textTransform: 'uppercase' as const,
  },
  pageEditorContainer: {
    flex: 1,
    minWidth: 0,
  },
  pageEditor: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '20px',
  },
  pageEditorEmpty: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    textAlign: 'center' as const,
    color: colors.textMuted,
  },
  pageEditorEmptyIcon: {
    fontSize: '48px',
    marginBottom: '16px',
  },
  pageEditorEmptyText: {
    fontSize: '16px',
    margin: 0,
  },
  newTooltipCard: {
    padding: '24px',
    borderRadius: '12px',
    background: colors.background,
    border: `1px solid ${colors.border}`,
    boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
  },
  tooltipFormRow: {
    display: 'flex',
    gap: '16px',
    marginBottom: '20px',
  },
  fieldGroup: {
    flex: 1,
    minWidth: '200px',
  },
  fieldLabel: {
    fontSize: '14px',
    fontWeight: '500' as const,
    color: colors.text,
    marginBottom: '6px',
    display: 'block' as const,
  },
  fieldInput: {
    width: '100%',
    padding: '12px 16px',
    fontSize: '14px',
    borderRadius: '8px',
    border: `2px solid ${colors.border}`,
    outline: 'none',
    boxSizing: 'border-box' as const,
    transition: 'border-color 0.2s',
  },
  fieldSelect: {
    width: '100%',
    padding: '12px 16px',
    fontSize: '14px',
    borderRadius: '8px',
    border: `2px solid ${colors.border}`,
    outline: 'none',
    background: colors.white,
    transition: 'border-color 0.2s',
  },
  tooltipTextarea: {
    width: '100%',
    minHeight: '100px',
    padding: '12px 16px',
    fontSize: '14px',
    borderRadius: '8px',
    border: `2px solid ${colors.border}`,
    outline: 'none',
    resize: 'vertical' as const,
    boxSizing: 'border-box' as const,
    transition: 'border-color 0.2s',
    whiteSpace: 'pre-wrap' as const,
  },
  addTooltipButton: {
    width: '100%',
    padding: '14px',
    fontSize: '15px',
    fontWeight: '600' as const,
    borderRadius: '10px',
    border: 'none',
    cursor: 'pointer',
    background: colors.primary,
    color: colors.white,
    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
  },
  tooltipItem: {
    padding: '20px',
    borderRadius: '12px',
    border: `1px solid ${colors.border}`,
    background: colors.white,
    boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
    transition: 'all 0.2s',
  },
  tooltipRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  tooltipTag: {
    padding: '6px 12px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: '600' as const,
    background: '#edf2ff',
    color: colors.primary,
  },
  tooltipDeleteButton: {
    border: 'none',
    background: 'transparent',
    color: colors.danger,
    fontSize: '14px',
    cursor: 'pointer',
    fontWeight: '500' as const,
    transition: 'color 0.2s',
  },
  pagesEmpty: {
    padding: '40px 20px',
    background: colors.background,
    borderRadius: '12px',
    border: `1px dashed ${colors.border}`,
    textAlign: 'center' as const,
  },
  pagesEmptyText: {
    margin: 0,
    fontSize: '15px',
    color: colors.textMuted,
  },
  saveButton: {
    padding: '16px 32px',
    fontSize: '16px',
    fontWeight: '600' as const,
    color: colors.white,
    background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)`,
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  saveStatus: {
    padding: '8px 16px',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: '500' as const,
  },
  saveStatusSuccess: {
    background: '#d4edda',
    color: '#155724',
  },
  saveStatusError: {
    background: '#f8d7da',
    color: '#721c24',
  },
  apiInfo: {
    padding: '28px',
    background: colors.background,
    borderRadius: '12px',
    border: `1px solid ${colors.border}`,
    boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
  },
  apiTitle: {
    fontSize: '20px',
    fontWeight: 'bold' as const,
    margin: '0 0 16px 0',
    color: colors.text,
  },
  apiDescription: {
    fontSize: '15px',
    color: colors.textLight,
    margin: '0 0 20px 0',
  },
  errorText: {
    color: 'red',
    fontSize: '13px',
    marginTop: '6px',
  },
  saveSection: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: '16px',
    marginTop: '8px',
  },
  scriptContainer: {
    position: 'relative' as const,
    background: '#1a202c',
    borderRadius: '10px',
    padding: '16px 20px',
    fontFamily: 'monospace',
    fontSize: '14px',
    color: '#a6e22e',
    overflowX: 'auto' as const,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '16px',
  },
  scriptCode: {
    margin: 0,
    whiteSpace: 'pre-wrap' as const,
    wordBreak: 'break-all' as const,
    flex: 1,
    minWidth: 0,
  },
  copyButton: {
    background: 'transparent',
    border: 'none',
    color: '#a6e22e',
    fontSize: '18px',
    cursor: 'pointer',
    padding: '4px 8px',
    borderRadius: '6px',
    transition: 'background 0.2s',
    flexShrink: 0,
  },
}

// Mobile styles (новый дизайн)
const mobileStyles = {
  container: {
    minHeight: 'calc(100vh - 73px)',
    padding: '24px 16px',
    background: colors.background,
  },
  mainCard: {
    maxWidth: '1400px',
    margin: '0 auto',
    background: colors.white,
    borderRadius: '16px',
    padding: '24px 20px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
  },
  headerRow: {
    marginBottom: '24px',
  },
  title: {
    fontSize: '28px',
    fontWeight: 'bold' as const,
    margin: '0 0 8px 0',
    color: colors.text,
  },
  subtitle: {
    fontSize: '16px',
    color: colors.textLight,
    margin: 0,
  },
  websiteSection: {
    marginBottom: '8px',
  },
  websiteInput: {
    width: '100%',
    padding: '14px 16px',
    fontSize: '16px',
    border: `2px solid ${colors.border}`,
    borderRadius: '12px',
    outline: 'none',
    boxSizing: 'border-box' as const,
  },
  websiteHint: {
    marginTop: '8px',
    fontSize: '14px',
    color: colors.textMuted,
  },
  pagesHeader: {
    marginBottom: '8px',
  },
  sectionHeading: {
    fontSize: '20px',
    fontWeight: 600,
    margin: '0 0 4px 0',
    color: colors.text,
  },
  sectionSubheading: {
    fontSize: '14px',
    color: colors.textLight,
    margin: 0,
  },
  newPageInput: {
    width: '100%',
    padding: '16px 20px',
    fontSize: '16px',
    border: `2px solid ${colors.border}`,
    borderRadius: '12px',
    outline: 'none',
    background: colors.background,
    boxSizing: 'border-box' as const,
  },
  pagesContainer: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '32px',
  },
  pagesList: {
    flex: '1',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '12px',
    maxHeight: '500px',
    overflowY: 'auto' as const,
    paddingRight: '4px',
  },
  pageItem: {
    padding: '16px',
    borderRadius: '14px',
    border: `2px solid transparent`,
    background: colors.background,
    cursor: 'pointer',
    transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
  },
  pageItemSelected: {
    borderColor: colors.primary,
    background: colors.white,
    boxShadow: `0 10px 30px rgba(99, 102, 241, 0.15)`,
  },
  pageItemContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '12px',
  },
  pageIcon: {
    fontSize: '24px',
  },
  pagePath: {
    fontSize: '16px',
    fontWeight: '500' as const,
    color: colors.text,
    marginBottom: '4px',
    wordBreak: 'break-all' as const,
  },
  pageTooltipCount: {
    fontSize: '14px',
    color: colors.textMuted,
  },
  pageDeleteButton: {
    border: 'none',
    background: 'transparent',
    color: colors.textMuted,
    cursor: 'pointer',
    fontSize: '24px',
    padding: '4px',
  },
  pageTooltipsInline: {
    display: 'flex',
    flexWrap: 'wrap' as const,
    gap: '8px',
  },
  pageTooltipPill: {
    borderRadius: '999px',
    border: `1px solid ${colors.border}`,
    padding: '6px 12px',
    fontSize: '13px',
    background: colors.white,
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
  },
  pageTooltipPillActive: {
    borderColor: colors.primary,
    background: colors.primary + '10',
    color: colors.primary,
  },
  pageTooltipPillSelector: {
    whiteSpace: 'nowrap' as const,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: '160px',
  },
  pageTooltipPillPlacement: {
    padding: '4px 8px',
    borderRadius: '999px',
    background: colors.background,
    fontSize: '11px',
    textTransform: 'uppercase' as const,
  },
  pageEditorContainer: {
    flex: '1',
    minWidth: 0,
  },
  pageEditorEmpty: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px 20px',
    textAlign: 'center' as const,
    color: colors.textMuted,
    background: colors.background,
    borderRadius: '12px',
  },
  pageEditorEmptyIcon: {
    fontSize: '64px',
    marginBottom: '20px',
  },
  pageEditorEmptyText: {
    fontSize: '18px',
    margin: 0,
  },
  newTooltipCard: {
    padding: '24px',
    borderRadius: '16px',
    background: colors.background,
    border: `1px solid ${colors.border}`,
    boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
  },
  tooltipFormRow: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '20px',
    marginBottom: '20px',
  },
  fieldGroup: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: '15px',
    fontWeight: '500' as const,
    color: colors.text,
    marginBottom: '8px',
    display: 'block' as const,
  },
  fieldInput: {
    width: '100%',
    padding: '14px 16px',
    fontSize: '16px',
    borderRadius: '12px',
    border: `2px solid ${colors.border}`,
    outline: 'none',
    boxSizing: 'border-box' as const,
  },
  fieldSelect: {
    width: '100%',
    padding: '14px 16px',
    fontSize: '16px',
    borderRadius: '12px',
    border: `2px solid ${colors.border}`,
    outline: 'none',
    background: colors.white,
  },
  tooltipTextarea: {
    width: '100%',
    minHeight: '120px',
    padding: '14px 16px',
    fontSize: '16px',
    borderRadius: '12px',
    border: `2px solid ${colors.border}`,
    outline: 'none',
    resize: 'vertical' as const,
    boxSizing: 'border-box' as const,
  },
  addTooltipButton: {
    width: '100%',
    padding: '16px',
    fontSize: '16px',
    fontWeight: '600' as const,
    borderRadius: '12px',
    border: 'none',
    cursor: 'pointer',
    background: colors.primary,
    color: colors.white,
  },
  tooltipItem: {
    padding: '24px',
    borderRadius: '16px',
    border: `1px solid ${colors.border}`,
    background: colors.white,
    boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
  },
  tooltipRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  tooltipTag: {
    padding: '8px 16px',
    borderRadius: '999px',
    fontSize: '13px',
    fontWeight: '600' as const,
    background: '#edf2ff',
    color: colors.primary,
  },
  tooltipDeleteButton: {
    border: 'none',
    background: 'transparent',
    color: colors.danger,
    fontSize: '15px',
    cursor: 'pointer',
    fontWeight: '500' as const,
  },
  pagesEmpty: {
    padding: '40px 20px',
    background: colors.background,
    borderRadius: '12px',
    border: `1px dashed ${colors.border}`,
    textAlign: 'center' as const,
  },
  pagesEmptyText: {
    margin: 0,
    fontSize: '16px',
    color: colors.textMuted,
  },
  saveSection: {
    display: 'flex',
    flexDirection: 'column-reverse' as const,
    alignItems: 'stretch',
    gap: '16px',
  },
  saveButton: {
    padding: '16px 32px',
    fontSize: '16px',
    fontWeight: '600' as const,
    color: colors.white,
    background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)`,
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
  },
  saveStatus: {
    padding: '12px 20px',
    borderRadius: '8px',
    fontSize: '15px',
    fontWeight: '500' as const,
    textAlign: 'center' as const,
  },
  saveStatusSuccess: {
    background: '#d4edda',
    color: '#155724',
  },
  saveStatusError: {
    background: '#f8d7da',
    color: '#721c24',
  },
  apiInfo: {
    padding: '28px',
    background: colors.background,
    borderRadius: '16px',
    border: `1px solid ${colors.border}`,
    boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
  },
  apiTitle: {
    fontSize: '20px',
    fontWeight: 'bold' as const,
    margin: '0 0 16px 0',
    color: colors.text,
  },
  apiDescription: {
    fontSize: '15px',
    color: colors.textLight,
    margin: '0 0 20px 0',
  },
  scriptContainer: {
    position: 'relative' as const,
    background: '#1a202c',
    borderRadius: '12px',
    padding: '16px 20px',
    fontFamily: 'monospace',
    fontSize: '14px',
    color: '#a6e22e',
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    flexWrap: 'wrap' as const,
  },
  scriptCode: {
    margin: 0,
    whiteSpace: 'pre-wrap' as const,
    wordBreak: 'break-all' as const,
    flex: 1,
    minWidth: 0,
  },
  copyButton: {
    background: 'transparent',
    border: 'none',
    color: '#a6e22e',
    fontSize: '24px',
    cursor: 'pointer',
    padding: '8px',
    borderRadius: '8px',
    flexShrink: 0,
  },
}