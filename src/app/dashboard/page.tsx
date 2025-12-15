'use client'

import { useEffect, useState } from 'react'
import { createClient } from '../lib/supabase'
import { User } from '@supabase/supabase-js'
import { useRouter } from 'next/navigation'
import Header from '../components/header'
import { colors } from '../styles/shared'

interface Project {
  id: string
  name: string
  tooltips: {
    tooltips: Array<{
      selector: string
      text: string
      placement: string
    }>
  }
}

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [newProjectName, setNewProjectName] = useState('')
  const [editingTooltips, setEditingTooltips] = useState('')
  const [saveStatus, setSaveStatus] = useState('')
  
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    checkUser()
  }, [])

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
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    
    if (data) {
      setProjects(data)
    }
  }

  async function createProject() {
    if (!user || !newProjectName.trim()) return
    
    const { data, error } = await supabase
      .from('projects')
      .insert({
        user_id: user.id,
        name: newProjectName,
        tooltips: { tooltips: [] }
      })
      .select()
      .single()
    
    if (!error && data) {
      setProjects([data, ...projects])
      setNewProjectName('')
      setSelectedProject(data)
      setEditingTooltips(JSON.stringify(data.tooltips, null, 2))
    }
  }

  async function saveTooltips() {
    if (!selectedProject) return
    
    try {
      const parsedTooltips = JSON.parse(editingTooltips)
      
      const { error } = await supabase
        .from('projects')
        .update({
          tooltips: parsedTooltips,
          updated_at: new Date().toISOString()
        })
        .eq('id', selectedProject.id)
      
      if (!error) {
        setSaveStatus('✓ Saved successfully!')
        setTimeout(() => setSaveStatus(''), 3000)
        
        const updatedProjects = projects.map(p => 
          p.id === selectedProject.id 
            ? { ...p, tooltips: parsedTooltips }
            : p
        )
        setProjects(updatedProjects)
        setSelectedProject({ ...selectedProject, tooltips: parsedTooltips })
      }
    } catch (e) {
      setSaveStatus('✗ Invalid JSON format')
      setTimeout(() => setSaveStatus(''), 3000)
    }
  }

  async function deleteProject(projectId: string) {
    if (!confirm('Delete this project? This action cannot be undone.')) return
    
    await supabase.from('projects').delete().eq('id', projectId)
    setProjects(projects.filter(p => p.id !== projectId))
    if (selectedProject?.id === projectId) {
      setSelectedProject(null)
    }
  }

  function selectProject(project: Project) {
    setSelectedProject(project)
    setEditingTooltips(JSON.stringify(project.tooltips, null, 2))
    setSaveStatus('')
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
            {/* Sidebar */}
            <div style={styles.sidebar}>
              <div style={styles.createProjectBox}>
                <input
                  type="text"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && createProject()}
                  style={styles.projectInput}
                  placeholder="New project name..."
                />
                <button onClick={createProject} style={styles.createButton}>
                  Create
                </button>
              </div>

              <div style={styles.projectsList}>
                {projects.map(project => (
                  <div
                    key={project.id}
                    style={{
                      ...styles.projectItem,
                      ...(selectedProject?.id === project.id ? styles.projectItemActive : {})
                    }}
                    onClick={() => selectProject(project)}
                  >
                    <span style={styles.projectName}>{project.name}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        deleteProject(project.id)
                      }}
                      style={styles.deleteButton}
                      title="Delete project"
                    >
                      ×
                    </button>
                  </div>
                ))}
                
                {projects.length === 0 && (
                  <div style={styles.emptyState}>
                    <p style={styles.emptyText}>No projects yet</p>
                    <p style={styles.emptyHint}>Create your first project above ↑</p>
                  </div>
                )}
              </div>
            </div>

            {/* Editor */}
            <div style={styles.editorPanel}>
              {selectedProject ? (
                <>
                  <div style={styles.editorHeader}>
                    <div>
                      <h2 style={styles.editorTitle}>{selectedProject.name}</h2>
                      <div style={styles.projectMeta}>
                        <span style={styles.projectId}>ID: {selectedProject.id}</span>
                        <span style={styles.tooltipCount}>
                          {selectedProject.tooltips.tooltips.length} tooltip(s)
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
                    <label style={styles.label}>
                      Tooltips Configuration (JSON)
                    </label>
                    <textarea
                      value={editingTooltips}
                      onChange={(e) => setEditingTooltips(e.target.value)}
                      style={styles.textarea}
                      placeholder='{"tooltips": [{"selector": ".button", "text": "Click here", "placement": "top"}]}'
                    />
                    
                    <button onClick={saveTooltips} style={styles.saveButton}>
                      Save Changes
                    </button>
                  </div>

                  <div style={styles.apiInfo}>
                    <h3 style={styles.apiTitle}>API Integration</h3>
                    <p style={styles.apiDescription}>
                      Use this endpoint to fetch tooltips in your application:
                    </p>
                    <code style={styles.codeBlock}>
                      GET {window.location.origin}/api/project?id={selectedProject.id}
                    </code>
                    
                    <details style={styles.exampleDetails}>
                      <summary style={styles.exampleSummary}>Show example response</summary>
                      <pre style={styles.exampleCode}>
                        {JSON.stringify(selectedProject.tooltips, null, 2)}
                      </pre>
                    </details>
                  </div>
                </>
              ) : (
                <div style={styles.emptyEditor}>
                  <div style={styles.emptyEditorIcon}>📝</div>
                  <p style={styles.emptyEditorText}>
                    Select a project from the sidebar to start editing
                  </p>
                </div>
              )}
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
  label: {
    fontSize: '15px',
    fontWeight: '600',
    color: colors.text,
  },
  textarea: {
    width: '100%',
    minHeight: '350px',
    padding: '16px',
    fontSize: '14px',
    fontFamily: 'monospace',
    border: `2px solid ${colors.border}`,
    borderRadius: '8px',
    outline: 'none',
    resize: 'vertical' as const,
    boxSizing: 'border-box' as const,
    lineHeight: '1.6',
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
