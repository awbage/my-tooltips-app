// app/page.tsx
'use client'

import { createBrowserClient  } from '@supabase/ssr'
import { useEffect, useState } from 'react'
import { User } from '@supabase/supabase-js'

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

export default function Home() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [newProjectName, setNewProjectName] = useState('')
  const [editingTooltips, setEditingTooltips] = useState('')
  
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  useEffect(() => {
    checkUser()
  }, [])

  async function checkUser() {
    const { data: { user } } = await supabase.auth.getUser()
    setUser(user)
    
    if (user) {
      loadProjects(user.id)
    }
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

async function signInWithGoogle() {
  await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin  // вместо /auth/callback
    }
  })
}

  async function signOut() {
    await supabase.auth.signOut()
    setUser(null)
    setProjects([])
    setSelectedProject(null)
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
        alert('Tooltips saved!')
        const updatedProjects = projects.map(p => 
          p.id === selectedProject.id 
            ? { ...p, tooltips: parsedTooltips }
            : p
        )
        setProjects(updatedProjects)
        setSelectedProject({ ...selectedProject, tooltips: parsedTooltips })
      }
    } catch (e) {
      alert('Invalid JSON format')
    }
  }

  async function deleteProject(projectId: string) {
    if (!confirm('Delete this project?')) return
    
    await supabase.from('projects').delete().eq('id', projectId)
    setProjects(projects.filter(p => p.id !== projectId))
    if (selectedProject?.id === projectId) {
      setSelectedProject(null)
    }
  }

  function selectProject(project: Project) {
    setSelectedProject(project)
    setEditingTooltips(JSON.stringify(project.tooltips, null, 2))
  }

  if (loading) {
    return <div style={styles.container}>Loading...</div>
  }

  if (!user) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h1 style={styles.title}>Welcome</h1>
          <p style={styles.subtitle}>Sign in to manage your projects</p>
          <button onClick={signInWithGoogle} style={styles.googleButton}>
            <svg style={styles.googleIcon} viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={styles.container}>
      <div style={styles.mainCard}>
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>My Projects</h1>
            <p style={styles.userEmail}>{user.email}</p>
          </div>
          <button onClick={signOut} style={styles.signOutButton}>
            Sign Out
          </button>
        </div>

        <div style={styles.layout}>
          {/* Sidebar with projects list */}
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
                  >
                    ×
                  </button>
                </div>
              ))}
              
              {projects.length === 0 && (
                <p style={styles.emptyMessage}>No projects yet. Create one!</p>
              )}
            </div>
          </div>

          {/* Editor panel */}
          <div style={styles.editorPanel}>
            {selectedProject ? (
              <>
                <div style={styles.editorHeader}>
                  <h2 style={styles.editorTitle}>{selectedProject.name}</h2>
                  <div style={styles.projectId}>ID: {selectedProject.id}</div>
                </div>
                
                <label style={styles.label}>Tooltips Configuration (JSON)</label>
                <textarea
                  value={editingTooltips}
                  onChange={(e) => setEditingTooltips(e.target.value)}
                  style={styles.textarea}
                  placeholder='{"tooltips": [{"selector": ".button", "text": "Click here", "placement": "top"}]}'
                />
                
                <button onClick={saveTooltips} style={styles.saveButton}>
                  Save Tooltips
                </button>

                <div style={styles.apiInfo}>
                  <strong>API Endpoint:</strong>
                  <code style={styles.codeBlock}>
                    GET /api/project?id={selectedProject.id}
                  </code>
                </div>
              </>
            ) : (
              <div style={styles.emptyEditor}>
                <p>← Select a project to edit</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '20px'
  },
  card: {
    background: 'white',
    borderRadius: '16px',
    padding: '40px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
    maxWidth: '500px',
    width: '100%'
  },
  mainCard: {
    background: 'white',
    borderRadius: '16px',
    padding: '30px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
    maxWidth: '1200px',
    width: '100%',
    minHeight: '600px'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '30px',
    paddingBottom: '20px',
    borderBottom: '2px solid #e2e8f0'
  },
  title: {
    fontSize: '28px',
    fontWeight: 'bold',
    margin: '0 0 5px 0',
    color: '#1a202c'
  },
  subtitle: {
    fontSize: '16px',
    color: '#718096',
    margin: '10px 0 0 0'
  },
  userEmail: {
    fontSize: '14px',
    color: '#718096',
    margin: 0
  },
  googleButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    width: '100%',
    padding: '14px 24px',
    fontSize: '16px',
    fontWeight: '500',
    color: '#1a202c',
    background: 'white',
    border: '2px solid #e2e8f0',
    borderRadius: '10px',
    cursor: 'pointer',
    marginTop: '20px'
  },
  googleIcon: {
    width: '20px',
    height: '20px'
  },
  signOutButton: {
    padding: '8px 16px',
    fontSize: '14px',
    color: '#718096',
    background: 'transparent',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    cursor: 'pointer'
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: '300px 1fr',
    gap: '30px',
    minHeight: '500px'
  },
  sidebar: {
    borderRight: '2px solid #e2e8f0',
    paddingRight: '20px'
  },
  createProjectBox: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px'
  },
  projectInput: {
    flex: 1,
    padding: '10px 12px',
    fontSize: '14px',
    border: '2px solid #e2e8f0',
    borderRadius: '8px',
    outline: 'none'
  },
  createButton: {
    padding: '10px 20px',
    fontSize: '14px',
    fontWeight: '600',
    color: 'white',
    background: '#667eea',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer'
  },
  projectsList: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '8px'
  },
  projectItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 16px',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'background 0.2s',
    background: '#f7fafc'
  },
  projectItemActive: {
    background: '#667eea',
    color: 'white'
  },
  projectName: {
    fontSize: '14px',
    fontWeight: '500'
  },
  deleteButton: {
    width: '24px',
    height: '24px',
    fontSize: '20px',
    color: '#e53e3e',
    background: 'transparent',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  emptyMessage: {
    fontSize: '14px',
    color: '#a0aec0',
    textAlign: 'center' as const,
    marginTop: '20px'
  },
  editorPanel: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '20px'
  },
  editorHeader: {
    borderBottom: '2px solid #e2e8f0',
    paddingBottom: '15px'
  },
  editorTitle: {
    fontSize: '22px',
    fontWeight: 'bold',
    margin: '0 0 8px 0',
    color: '#1a202c'
  },
  projectId: {
    fontSize: '12px',
    color: '#a0aec0',
    fontFamily: 'monospace'
  },
  label: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#4a5568'
  },
  textarea: {
    width: '100%',
    minHeight: '300px',
    padding: '16px',
    fontSize: '14px',
    fontFamily: 'monospace',
    border: '2px solid #e2e8f0',
    borderRadius: '8px',
    outline: 'none',
    resize: 'vertical' as const,
    boxSizing: 'border-box' as const
  },
  saveButton: {
    padding: '12px 24px',
    fontSize: '16px',
    fontWeight: '600',
    color: 'white',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
    alignSelf: 'flex-start'
  },
  apiInfo: {
    marginTop: '20px',
    padding: '15px',
    background: '#f7fafc',
    borderRadius: '8px',
    fontSize: '14px',
    color: '#4a5568'
  },
  codeBlock: {
    display: 'block',
    marginTop: '8px',
    padding: '10px',
    background: '#1a202c',
    color: '#48bb78',
    borderRadius: '6px',
    fontFamily: 'monospace',
    fontSize: '13px'
  },
  emptyEditor: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    color: '#a0aec0',
    fontSize: '16px'
  }
}