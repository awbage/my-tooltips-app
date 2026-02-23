'use client'

import { useEffect, useState } from 'react'
import { createClient } from '../lib/supabase'
import { User } from '@supabase/supabase-js'
import { useRouter } from 'next/navigation'
import Header from '../components/header'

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
  [key: string]: unknown
}

interface Project {
  id: number
  user_id: string
  website_url: string | null
  config: PageItem[] | null
  plugin_auth_code?: string | null
}

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [saveStatus, setSaveStatus] = useState('')
  const [pages, setPages] = useState<PageItem[]>([])
  const [newPagePath, setNewPagePath] = useState('')
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null)
  const [selectedTooltipId, setSelectedTooltipId] = useState<string | null>(null)
  const [selectedListKey, setSelectedListKey] = useState<string | null>(null)

  const [newTooltipSelectors, setNewTooltipSelectors] = useState<{ [pageId: string]: string }>({})
  const [newTooltipContents, setNewTooltipContents] = useState<{ [pageId: string]: string }>({})
  const [newTooltipPlacements, setNewTooltipPlacements] = useState<{ [pageId: string]: Placement }>({})

  const [errors, setErrors] = useState<{ [pageId: string]: { selector?: string; content?: string } }>({})
  const [pluginAuthCode, setPluginAuthCode] = useState<string | null>(null)
  const [isGeneratingCode, setIsGeneratingCode] = useState(false)
  
  const supabase = createClient()
  const router = useRouter()

  const generateId = () => Math.random().toString(36).slice(2, 10)

  /** Все списки компонентов на странице (tooltips и любые другие массивы с объектами с id) */
  const getComponentLists = (page: PageItem): { key: string; label: string; items: Record<string, unknown>[] }[] => {
    const result: { key: string; label: string; items: Record<string, unknown>[] }[] = []
    for (const [key, value] of Object.entries(page)) {
      if (key === 'id' || key === 'path') continue
      if (Array.isArray(value) && value.every((item): item is Record<string, unknown> => typeof item === 'object' && item !== null && 'id' in item)) {
        result.push({
          key,
          label: key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, ' '),
          items: value,
        })
      }
    }
    return result
  }

  const normalizeConfig = (raw: any): PageItem[] => {
    if (Array.isArray(raw)) {
      return raw as PageItem[]
    }

    if (raw && typeof raw === 'object' && Array.isArray((raw as any).pages)) {
      const pages = (raw as any).pages as PageItem[]
      const hasTopLevelFlows = Array.isArray((raw as any).flows)
      const hasTopLevelBanners = Array.isArray((raw as any).banners)
      if ((hasTopLevelFlows || hasTopLevelBanners) && pages.length > 0) {
        return [{
          ...pages[0],
          flows: (raw as any).flows ?? (pages[0] as any).flows ?? [],
          banners: (raw as any).banners ?? (pages[0] as any).banners ?? [],
        }, ...pages.slice(1)]
      }
      return pages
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

    if (raw && typeof raw === 'object' && (Array.isArray((raw as any).flows) || Array.isArray((raw as any).banners))) {
      return [{
        id: generateId(),
        path: '/',
        tooltips: [],
        flows: (raw as any).flows ?? [],
        banners: (raw as any).banners ?? [],
      }]
    }

    return []
  }

  useEffect(() => {
    checkUser()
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
      .select('id, user_id, website_url, config, plugin_auth_code')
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
        const cfg = normalizeConfig(created.config)
        setPages(cfg)
      }

      return
    }

    setProjects(data)

    const initial = data[0]
    setSelectedProject(initial)
    const cfg = normalizeConfig(initial.config)
    setPages(cfg)
    if (initial.plugin_auth_code) {
      setPluginAuthCode(initial.plugin_auth_code)
    }
    setSaveStatus('')
  }

  async function saveTooltips() {
    if (!selectedProject) return

    const config = pages

    const { error } = await supabase
      .from('projects')
      .update({
        config,
      })
      .eq('id', selectedProject.id)
    
    if (!error) {
      setSaveStatus('saved')
      setTimeout(() => setSaveStatus(''), 2000)
      
      const updatedProjects = projects.map(p => 
        p.id === selectedProject.id 
          ? { ...p, config }
          : p
      )
      setProjects(updatedProjects)
      setSelectedProject({ ...selectedProject, config })
    } else {
      setSaveStatus('error')
      setTimeout(() => setSaveStatus(''), 3000)
    }
  }

  function selectProject(project: Project) {
    setSelectedProject(project)
    const cfg = normalizeConfig(project.config)
    setPages(cfg)
    setPluginAuthCode(project.plugin_auth_code || null)
    setNewTooltipSelectors({})
    setNewTooltipContents({})
    setNewTooltipPlacements({})
    setSelectedPageId(null)
    setSelectedTooltipId(null)
    setSelectedListKey(null)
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
    if (!confirm('Delete this page and all its tooltips?')) {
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
      newErrors[pageId] = { ...newErrors[pageId], selector: 'Required' }
      hasError = true
    }
    if (!content) {
      newErrors[pageId] = { ...newErrors[pageId], content: 'Required' }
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
    removeComponentItem(pageId, 'tooltips', tooltipId)
  }

  const removeComponentItem = (pageId: string, listKey: string, itemId: string) => {
    const updated = pages.map(p => {
      if (p.id !== pageId) return p
      const list = p[listKey]
      if (!Array.isArray(list)) return p
      return { ...p, [listKey]: list.filter((item: { id: string }) => item.id !== itemId) }
    })
    setPages(updated)
    if (selectedListKey === listKey && selectedTooltipId === itemId) {
      setSelectedTooltipId(null)
      setSelectedListKey(null)
    }
  }

  const updateTooltipField = (
    pageId: string,
    tooltipId: string,
    field: 'selector' | 'content' | 'placement',
    value: string
  ) => {
    updateComponentField(pageId, 'tooltips', tooltipId, field, value)
  }

  /** Обновление любого поля любого компонента (тултип или другой тип с бэка) */
  const updateComponentField = (
    pageId: string,
    listKey: string,
    itemId: string,
    field: string,
    value: string | number | boolean | Record<string, unknown> | unknown[]
  ) => {
    const updated = pages.map(p => {
      if (p.id !== pageId) return p
      const list = p[listKey]
      if (!Array.isArray(list)) return p
      return {
        ...p,
        [listKey]: list.map((item: Record<string, unknown>) =>
          (item as { id: string }).id === itemId ? { ...item, [field]: value } : item
        ),
      }
    })
    setPages(updated)
  }

  /** Обновление поля trigger у флоу (онбординг-тур) */
  const updateFlowTrigger = (
    pageId: string,
    flowId: string,
    field: string,
    value: string | number | boolean
  ) => {
    const page = pages.find(p => p.id === pageId)
    const list = page?.flows as Record<string, unknown>[] | undefined
    if (!Array.isArray(list)) return
    const flow = list.find((f: Record<string, unknown>) => (f.id as string) === flowId) as Record<string, unknown> | undefined
    if (!flow || typeof flow.trigger !== 'object' || !flow.trigger) return
    const newTrigger = { ...(flow.trigger as Record<string, unknown>), [field]: value }
    updateComponentField(pageId, 'flows', flowId, 'trigger', newTrigger)
  }

  /** Обновление поля шага в steps у флоу */
  const updateFlowStep = (
    pageId: string,
    flowId: string,
    stepIndex: number,
    field: string,
    value: string | number | boolean
  ) => {
    const page = pages.find(p => p.id === pageId)
    const list = page?.flows as Record<string, unknown>[] | undefined
    if (!Array.isArray(list)) return
    const flow = list.find((f: Record<string, unknown>) => (f.id as string) === flowId) as Record<string, unknown> | undefined
    if (!flow || !Array.isArray(flow.steps)) return
    const steps = (flow.steps as Record<string, unknown>[]).map((step, i) =>
      i === stepIndex ? { ...step, [field]: value } : step
    )
    updateComponentField(pageId, 'flows', flowId, 'steps', steps)
  }

  const handleCopyScript = () => {
    if (!selectedProject) return
    const script = `<script src="https://sdk-seven.vercel.app/sdk.js?id=${selectedProject.id}"></script>`
    navigator.clipboard.writeText(script)
    setSaveStatus('copied')
    setTimeout(() => setSaveStatus(''), 2000)
  }

  const generateUniqueCode = (): string => {
    const timestamp = Date.now().toString(36)
    const randomPart = Math.random().toString(36).substring(2, 15)
    const randomPart2 = Math.random().toString(36).substring(2, 15)
    return `${timestamp}-${randomPart}-${randomPart2}`.toUpperCase()
  }

  async function generatePluginAuthCode() {
    if (!user || !selectedProject) return
    
    setIsGeneratingCode(true)
    
    let newCode: string = ''
    let isUnique = false
    let attempts = 0
    const maxAttempts = 10
    
    while (!isUnique && attempts < maxAttempts) {
      newCode = generateUniqueCode()
      
      const { data: existing } = await supabase
        .from('projects')
        .select('id')
        .eq('plugin_auth_code', newCode)
        .maybeSingle()
      
      if (!existing) {
        isUnique = true
      } else {
        attempts++
      }
    }
    
    if (!isUnique || !newCode) {
      setSaveStatus('error')
      setTimeout(() => setSaveStatus(''), 3000)
      setIsGeneratingCode(false)
      return
    }
    
    const { error } = await supabase
      .from('projects')
      .update({ plugin_auth_code: newCode })
      .eq('id', selectedProject.id)
    
    if (error) {
      setSaveStatus('error')
      setTimeout(() => setSaveStatus(''), 3000)
    } else {
      setPluginAuthCode(newCode)
      setSaveStatus('saved')
      setTimeout(() => setSaveStatus(''), 2000)
      setSelectedProject({ ...selectedProject, plugin_auth_code: newCode })
    }
    
    setIsGeneratingCode(false)
  }

  const handleCopyPluginCode = () => {
    if (!pluginAuthCode) return
    navigator.clipboard.writeText(pluginAuthCode)
    setSaveStatus('copied')
    setTimeout(() => setSaveStatus(''), 2000)
  }

  const selectedPage = selectedPageId ? pages.find(p => p.id === selectedPageId) : null
  const selectedTooltip = selectedPage && selectedTooltipId && selectedListKey
    ? (selectedPage[selectedListKey] as { id: string }[] | undefined)?.find((t: { id: string }) => t.id === selectedTooltipId) ?? null
    : null
  const PLACEMENT_VALUES = ['top', 'right', 'bottom', 'left'] as const
  const isPlacementField = (key: string, value: unknown) =>
    key === 'placement' || (PLACEMENT_VALUES.includes(value as any) && typeof value === 'string')
  const isLongTextField = (key: string) => key === 'content' || key === 'text' || key === 'body' || key === 'description'

  /** Онбординг-тур: trigger + steps */
  function renderFlowCard(flow: Record<string, unknown>, listKey: string, _listLabel: string) {
    if (!selectedPage) return null
    const flowId = flow.id as string
    const isSelected = selectedListKey === listKey && selectedTooltipId === flowId
    const steps = (flow.steps as Record<string, unknown>[] | undefined) ?? []
    const trigger = (flow.trigger as Record<string, unknown>) ?? {}
    const triggerSelector = trigger.selector != null ? String(trigger.selector) : ''
    const triggerType = trigger.type != null ? String(trigger.type) : 'visible'
    const triggerReliability = trigger.reliability != null ? String(trigger.reliability) : ''

    return (
      <div
        key={flowId}
        onClick={() => { setSelectedListKey(listKey); setSelectedTooltipId(flowId) }}
        style={{ ...s.tooltipCard, ...(isSelected && s.tooltipCardActive) }}
      >
        {isSelected ? (
          <>
            <div style={s.tooltipCardHeader}>
              <span style={s.placementTag}>Flow · {steps.length} steps</span>
              <button onClick={(e) => { e.stopPropagation(); removeComponentItem(selectedPage.id, listKey, flowId) }} style={s.removeBtn}>🗑 Remove</button>
            </div>
            <div style={s.flowSection}>
              <h5 style={s.flowSectionTitle}>Trigger</h5>
              <div style={s.formRow}>
                <div style={s.formGroup}>
                  <label style={s.label}>Type</label>
                  <input type="text" value={triggerType} onChange={(e) => updateFlowTrigger(selectedPage.id, flowId, 'type', e.target.value)} style={s.input} />
                </div>
                <div style={s.formGroup}>
                  <label style={s.label}>Selector</label>
                  <input type="text" value={triggerSelector} onChange={(e) => updateFlowTrigger(selectedPage.id, flowId, 'selector', e.target.value)} style={s.input} />
                </div>
              </div>
              {triggerReliability && <p style={s.reliabilityText}>{triggerReliability}</p>}
            </div>
            <div style={s.flowSection}>
              <h5 style={s.flowSectionTitle}>Steps</h5>
              {steps.map((step: Record<string, unknown>, stepIndex: number) => (
                <div key={stepIndex} style={s.stepCard}>
                  <div style={s.stepCardHeader}>Step {Number(step.order ?? stepIndex + 1)}</div>
                  <div style={s.formGroup}>
                    <label style={s.label}>Title</label>
                    <input type="text" value={String(step.title ?? '')} onChange={(e) => updateFlowStep(selectedPage.id, flowId, stepIndex, 'title', e.target.value)} style={s.input} />
                  </div>
                  <div style={s.formGroup}>
                    <label style={s.label}>Message</label>
                    <textarea value={String(step.message ?? '')} onChange={(e) => updateFlowStep(selectedPage.id, flowId, stepIndex, 'message', e.target.value)} style={s.textarea} />
                  </div>
                  <div style={s.formRow}>
                    <div style={s.formGroup}>
                      <label style={s.label}>Selector</label>
                      <input type="text" value={String(step.selector ?? '')} onChange={(e) => updateFlowStep(selectedPage.id, flowId, stepIndex, 'selector', e.target.value)} style={s.input} />
                    </div>
                    <div style={s.formGroup}>
                      <label style={s.label}>Placement</label>
                      <select value={String(step.placement ?? 'top')} onChange={(e) => updateFlowStep(selectedPage.id, flowId, stepIndex, 'placement', e.target.value)} style={s.select}>
                        {PLACEMENT_VALUES.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                      </select>
                    </div>
                  </div>
                  <div style={s.formRow}>
                    <div style={s.formGroup}>
                      <label style={s.label}>Theme</label>
                      <select value={String(step.theme ?? 'light')} onChange={(e) => updateFlowStep(selectedPage.id, flowId, stepIndex, 'theme', e.target.value)} style={s.select}>
                        <option value="light">Light</option>
                        <option value="dark">Dark</option>
                      </select>
                    </div>
                    <div style={s.formGroup}>
                      <label style={s.label}>Order</label>
                      <input type="number" value={Number(step.order ?? stepIndex + 1)} onChange={(e) => updateFlowStep(selectedPage.id, flowId, stepIndex, 'order', parseInt(e.target.value, 10) || 0)} style={s.input} />
                    </div>
                  </div>
                  {step.reliability != null && <p style={s.reliabilityText}>{String(step.reliability)}</p>}
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <div style={s.tooltipCardHeader}>
              <span style={s.placementTag}>Flow · {steps.length} steps</span>
              <span style={s.selectorPreview}>{triggerSelector || triggerType || '—'}</span>
            </div>
            <p style={s.contentPreview}>Trigger: {triggerType} {triggerSelector ? `· ${triggerSelector}` : ''}</p>
            {steps.length > 0 && (
              <ul style={s.stepsPreviewList}>
                {steps.slice(0, 3).map((step: Record<string, unknown>, i: number) => (
                  <li key={i} style={s.stepsPreviewItem}>{i + 1}. {String(step.title ?? step.selector ?? 'Step')}</li>
                ))}
                {steps.length > 3 && <li style={s.stepsPreviewItem}>… +{steps.length - 3} more</li>}
              </ul>
            )}
          </>
        )}
      </div>
    )
  }

  /** Баннер: theme, title, ctaText, message */
  function renderBannerCard(banner: Record<string, unknown>, listKey: string) {
    if (!selectedPage) return null
    const itemId = banner.id as string
    const isSelected = selectedListKey === listKey && selectedTooltipId === itemId
    const theme = String(banner.theme ?? 'light')
    const title = String(banner.title ?? '')
    const ctaText = String(banner.ctaText ?? '')
    const message = String(banner.message ?? '')

    return (
      <div
        key={itemId}
        onClick={() => { setSelectedListKey(listKey); setSelectedTooltipId(itemId) }}
        style={{ ...s.tooltipCard, ...(isSelected && s.tooltipCardActive) }}
      >
        {isSelected ? (
          <>
            <div style={s.tooltipCardHeader}>
              <span style={s.placementTag}>{theme}</span>
              <button onClick={(e) => { e.stopPropagation(); removeComponentItem(selectedPage.id, listKey, itemId) }} style={s.removeBtn}>🗑 Remove</button>
            </div>
            <div style={s.formGroup}>
              <label style={s.label}>Theme</label>
              <select value={theme} onChange={(e) => updateComponentField(selectedPage.id, listKey, itemId, 'theme', e.target.value)} style={s.select}>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </div>
            <div style={s.formGroup}>
              <label style={s.label}>Title</label>
              <input type="text" value={title} onChange={(e) => updateComponentField(selectedPage.id, listKey, itemId, 'title', e.target.value)} style={s.input} />
            </div>
            <div style={s.formGroup}>
              <label style={s.label}>CTA Text</label>
              <input type="text" value={ctaText} onChange={(e) => updateComponentField(selectedPage.id, listKey, itemId, 'ctaText', e.target.value)} style={s.input} />
            </div>
            <div style={s.formGroup}>
              <label style={s.label}>Message</label>
              <textarea value={message} onChange={(e) => updateComponentField(selectedPage.id, listKey, itemId, 'message', e.target.value)} style={s.textarea} />
            </div>
          </>
        ) : (
          <>
            <div style={s.tooltipCardHeader}>
              <span style={s.placementTag}>{theme}</span>
              <span style={s.selectorPreview}>{title || 'No title'}</span>
            </div>
            <p style={s.contentPreview}>{message ? (message.length > 80 ? message.slice(0, 80) + '…' : message) : '—'}</p>
          </>
        )}
      </div>
    )
  }

  /** Обычный компонент (tooltips и др.): плоские поля */
  function renderGenericItem(item: Record<string, unknown>, listKey: string) {
    if (!selectedPage) return null
    const itemId = item.id as string
    const isSelected = selectedListKey === listKey && selectedTooltipId === itemId
    return (
      <div
        key={itemId}
        onClick={() => { setSelectedListKey(listKey); setSelectedTooltipId(itemId) }}
        style={{ ...s.tooltipCard, ...(isSelected && s.tooltipCardActive) }}
      >
        {isSelected ? (
          <>
            <div style={s.tooltipCardHeader}>
              {typeof item.placement === 'string' && <span style={s.placementTag}>{item.placement}</span>}
              <button onClick={(e) => { e.stopPropagation(); removeComponentItem(selectedPage.id, listKey, itemId) }} style={s.removeBtn}>🗑 Remove</button>
            </div>
            {Object.entries(item)
              .filter(([fieldKey]) => fieldKey !== 'id' && typeof item[fieldKey] !== 'object')
              .map(([fieldKey, fieldValue]) => (
                <div key={fieldKey} style={s.formGroup}>
                  <label style={s.label}>{fieldKey.charAt(0).toUpperCase() + fieldKey.slice(1).replace(/_/g, ' ')}</label>
                  {isPlacementField(fieldKey, fieldValue) ? (
                    <select value={String(fieldValue ?? '')} onChange={(e) => updateComponentField(selectedPage.id, listKey, itemId, fieldKey, e.target.value)} style={s.select}>
                      {PLACEMENT_VALUES.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  ) : isLongTextField(fieldKey) ? (
                    <textarea value={String(fieldValue ?? '')} onChange={(e) => updateComponentField(selectedPage.id, listKey, itemId, fieldKey, e.target.value)} style={s.textarea} />
                  ) : (
                    <input type="text" value={String(fieldValue ?? '')} onChange={(e) => updateComponentField(selectedPage.id, listKey, itemId, fieldKey, e.target.value)} style={s.input} />
                  )}
                </div>
              ))}
          </>
        ) : (
          <>
            <div style={s.tooltipCardHeader}>
              {typeof item.placement === 'string' && <span style={s.placementTag}>{item.placement}</span>}
              {item.selector != null && <span style={s.selectorPreview}>{String(item.selector)}</span>}
              {item.selector == null && item.placement == null && item.title != null && <span style={s.selectorPreview}>{String(item.title)}</span>}
            </div>
            {(item.content != null || item.text != null) && (
              <p style={s.contentPreview}>{String(item.content ?? item.text ?? '')}</p>
            )}
          </>
        )}
      </div>
    )
  }

  if (loading) {
    return (
      <>
        <Header />
        <div style={s.loader}>
          <div style={s.spinner} />
        </div>
      </>
    )
  }

  return (
    <>
      <Header />
      
      <div style={s.page}>
        {/* Top Cards */}
        <div style={s.topCards}>
          {/* Plugin Auth */}
          <div style={s.card}>
            <div style={s.cardHeader}>
              <div style={s.cardIcon}>🔑</div>
              <div>
                <h3 style={s.cardTitle}>Chrome Plugin Authorization</h3>
                <p style={s.cardDesc}>Use this code to authenticate your Chrome extension</p>
                <a
                  href="https://chromewebstore.google.com/detail/iclarus/kmhjpmmkdcaleeggipffgpplcededjdh"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={s.cardLink}
                >
                  Open iClarus in Chrome Web Store ↗
                </a>
              </div>
            </div>
            
            {pluginAuthCode ? (
              <div style={s.codeBlock}>
                <code style={s.code}>{pluginAuthCode}</code>
                <button onClick={handleCopyPluginCode} style={s.copyBtn}>
                  📋 Copy
                </button>
              </div>
            ) : (
              <p style={s.noCode}>No authorization code generated yet</p>
            )}
            
            <button
              onClick={generatePluginAuthCode}
              disabled={isGeneratingCode}
              style={{...s.btn, ...s.btnSecondary, ...(isGeneratingCode && s.btnDisabled)}}
            >
              {isGeneratingCode ? 'Generating...' : pluginAuthCode ? 'Regenerate Code' : 'Generate Code'}
            </button>
          </div>

          {/* Integration */}
          <div style={s.card}>
            <div style={s.cardHeader}>
              <div style={s.cardIcon}>⚡</div>
              <div>
                <h3 style={s.cardTitle}>Website Integration</h3>
                <p style={s.cardDesc}>Add this script to your website's &lt;head&gt;</p>
                <a
                  href="/blog/script-integration-guide"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={s.cardLink}
                >
                  Read the integration guide ↗
                </a>
              </div>
            </div>
            
            {selectedProject && (
              <div style={s.codeBlock}>
                <code style={s.code}>{`<script src="https://sdk-seven.vercel.app/sdk.js?id=${selectedProject.id}"></script>`}</code>
                <button onClick={handleCopyScript} style={s.copyBtn}>
                  📋 Copy
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Main Dashboard */}
        <div style={s.dashboard}>
          <div style={s.dashboardHeader}>
            <div>
              <h1 style={s.mainTitle}>Dashboard (Beta)</h1>
              <p style={s.mainDesc}>View and manage your items</p>
            </div>
            <div style={s.headerActions}>
              {saveStatus && (
                <div style={{
                  ...s.status,
                  ...(saveStatus === 'saved' && s.statusSuccess),
                  ...(saveStatus === 'error' && s.statusError),
                  ...(saveStatus === 'copied' && s.statusInfo),
                }}>
                  {saveStatus === 'saved' && '✓ Saved'}
                  {saveStatus === 'error' && '✗ Error'}
                  {saveStatus === 'copied' && '✓ Copied'}
                </div>
              )}
              <button onClick={saveTooltips} style={{...s.btn, ...s.btnPrimary}}>
                💾 Save Changes
              </button>
            </div>
          </div>

          <div style={s.content}>
            {/* Sidebar - Pages List */}
            <div style={s.sidebar}>
              <div style={s.sidebarHeader}>
                <h3 style={s.sidebarTitle}>Pages</h3>
                <span style={s.badge}>{pages.length}</span>
              </div>

              <div style={s.addPageBox}>
                <input
                  type="text"
                  value={newPagePath}
                  onChange={(e) => setNewPagePath(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && newPagePath.trim()) {
                      addPage()
                    }
                  }}
                  placeholder="/new-page"
                  style={s.addPageInput}
                />
                <button 
                  onClick={addPage}
                  disabled={!newPagePath.trim()}
                  style={{...s.btn, ...s.btnSmall, ...(newPagePath.trim() && s.btnPrimary)}}
                >
                  + Add
                </button>
              </div>

              <div style={s.pagesList}>
                {pages.map(page => (
                  <div
                    key={page.id}
                    onClick={() => {
                      setSelectedPageId(page.id)
                      setSelectedTooltipId(null)
                      setSelectedListKey(null)
                    }}
                    style={{
                      ...s.pageCard,
                      ...(selectedPageId === page.id && s.pageCardActive)
                    }}
                  >
                    <div style={s.pageCardTop}>
                      <span style={s.pagePath}>{page.path}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          removePage(page.id)
                        }}
                        style={s.deleteBtn}
                      >
                        ×
                      </button>
                    </div>
                    <div style={s.pageCardBottom}>
                      <span style={s.tooltipCount}>
                        {page.tooltips.length} tooltip{page.tooltips.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                ))}

                {pages.length === 0 && (
                  <div style={s.emptyState}>
                    <div style={s.emptyIcon}>📄</div>
                    <p style={s.emptyText}>No pages yet</p>
                    <p style={s.emptyHint}>Add a page to get started</p>
                  </div>
                )}
              </div>
            </div>

            {/* Main Area - Tooltips */}
            <div style={s.main}>
              {selectedPage ? (
                <>
                  <div style={s.mainHeader}>
                    <h2 style={s.pageTitle}>{selectedPage.path}</h2>
                    <span style={s.badge}>
                      {getComponentLists(selectedPage).reduce((acc, { items }) => acc + items.length, 0)} items
                    </span>
                  </div>

                  {/* Add New Tooltip — скрыто, не удалено */}
                  <div style={{ ...s.addTooltipCard, display: 'none' }}>
                    <h4 style={s.addTooltipTitle}>Add New Tooltip</h4>
                    
                    <div style={s.formRow}>
                      <div style={s.formGroup}>
                        <label style={s.label}>CSS Selector</label>
                        <input
                          type="text"
                          value={newTooltipSelectors[selectedPage.id] || ''}
                          onChange={(e) => {
                            setNewTooltipSelectors({ ...newTooltipSelectors, [selectedPage.id]: e.target.value })
                            if (e.target.value.trim()) {
                              setErrors(prev => ({ ...prev, [selectedPage.id]: { ...prev[selectedPage.id], selector: undefined } }))
                            }
                          }}
                          placeholder=".button-class or #element-id"
                          style={s.input}
                        />
                        {errors[selectedPage.id]?.selector && (
                          <span style={s.errorText}>{errors[selectedPage.id].selector}</span>
                        )}
                      </div>

                      <div style={s.formGroup}>
                        <label style={s.label}>Position</label>
                        <select
                          value={newTooltipPlacements[selectedPage.id] || 'top'}
                          onChange={(e) =>
                            setNewTooltipPlacements({ ...newTooltipPlacements, [selectedPage.id]: e.target.value as Placement })
                          }
                          style={s.select}
                        >
                          <option value="top">Top</option>
                          <option value="right">Right</option>
                          <option value="bottom">Bottom</option>
                          <option value="left">Left</option>
                        </select>
                      </div>
                    </div>

                    <div style={s.formGroup}>
                      <label style={s.label}>Tooltip Content</label>
                      <textarea
                        value={newTooltipContents[selectedPage.id] || ''}
                        onChange={(e) => {
                          setNewTooltipContents({ ...newTooltipContents, [selectedPage.id]: e.target.value })
                          if (e.target.value.trim()) {
                            setErrors(prev => ({ ...prev, [selectedPage.id]: { ...prev[selectedPage.id], content: undefined } }))
                          }
                        }}
                        placeholder="Enter the tooltip message..."
                        style={s.textarea}
                      />
                      {errors[selectedPage.id]?.content && (
                        <span style={s.errorText}>{errors[selectedPage.id].content}</span>
                      )}
                    </div>

                    <button 
                      onClick={() => addTooltip(selectedPage.id)}
                      style={{...s.btn, ...s.btnPrimary, width: '100%'}}
                    >
                      + Add Tooltip
                    </button>
                  </div>

                  {/* Списки компонентов: Flows (онбординг), Banners, Tooltips и др. */}
                  {getComponentLists(selectedPage).map(({ key: listKey, label: listLabel, items }, index) => {
                    if (items.length === 0) return null
                    return (
                      <div key={listKey} style={{ ...s.tooltipsList, marginTop: index > 0 ? 28 : 0 }}>
                        <h4 style={s.tooltipsListTitle}>{listLabel}</h4>
                        {listKey === 'flows' && items.map((flow: Record<string, unknown>) => renderFlowCard(flow, listKey, listLabel))}
                        {listKey === 'banners' && items.map((banner: Record<string, unknown>) => renderBannerCard(banner, listKey))}
                        {listKey !== 'flows' && listKey !== 'banners' && items.map((item: Record<string, unknown>) => renderGenericItem(item, listKey))}
                      </div>
                    )
                  })}
                </>
              ) : (
                <div style={s.emptyState}>
                  <div style={s.emptyIcon}>👈</div>
                  <p style={s.emptyText}>Select a page</p>
                  <p style={s.emptyHint}>Choose a page from the sidebar to manage its tooltips</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

// Styles
const s = {
  loader: {
    minHeight: '80vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #e5e7eb',
    borderTop: '4px solid #6366f1',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  page: {
    minHeight: 'calc(100vh - 73px)',
    background: '#f9fafb',
    padding: '24px',
  },
  topCards: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
    gap: '20px',
    marginBottom: '24px',
  },
  card: {
    background: 'white',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  cardHeader: {
    display: 'flex',
    gap: '16px',
    marginBottom: '20px',
  },
  cardIcon: {
    fontSize: '32px',
    flexShrink: 0,
  },
  cardTitle: {
    fontSize: '18px',
    fontWeight: '600',
    margin: '0 0 4px 0',
    color: '#111827',
  },
  cardDesc: {
    fontSize: '14px',
    color: '#6b7280',
    margin: 0,
  },
  cardLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    marginTop: '6px',
    fontSize: '13px',
    fontWeight: 500,
    color: '#4f46e5',
    textDecoration: 'none',
    textUnderlineOffset: '2px',
    cursor: 'pointer',
  },
  codeBlock: {
    background: '#1f2937',
    borderRadius: '8px',
    padding: '16px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '16px',
  },
  code: {
    flex: 1,
    fontFamily: 'monospace',
    fontSize: '13px',
    color: '#10b981',
    overflow: 'auto',
  },
  copyBtn: {
    background: '#374151',
    border: 'none',
    color: 'white',
    padding: '8px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '13px',
    transition: 'background 0.2s',
    flexShrink: 0,
  },
  noCode: {
    color: '#9ca3af',
    fontSize: '14px',
    marginBottom: '16px',
  },
  btn: {
    border: 'none',
    padding: '10px 20px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  btnPrimary: {
    background: '#6366f1',
    color: 'white',
  },
  btnSecondary: {
    background: '#f3f4f6',
    color: '#374151',
  },
  btnSmall: {
    padding: '8px 16px',
    fontSize: '13px',
  },
  btnDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
  dashboard: {
    background: 'white',
    borderRadius: '12px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    overflow: 'hidden',
  },
  dashboardHeader: {
    padding: '24px 32px',
    borderBottom: '1px solid #e5e7eb',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mainTitle: {
    fontSize: '24px',
    fontWeight: '700',
    margin: '0 0 4px 0',
    color: '#111827',
  },
  mainDesc: {
    fontSize: '14px',
    color: '#6b7280',
    margin: 0,
  },
  headerActions: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
  },
  status: {
    padding: '8px 16px',
    borderRadius: '6px',
    fontSize: '13px',
    fontWeight: '500',
  },
  statusSuccess: {
    background: '#d1fae5',
    color: '#065f46',
  },
  statusError: {
    background: '#fee2e2',
    color: '#991b1b',
  },
  statusInfo: {
    background: '#dbeafe',
    color: '#1e40af',
  },
  content: {
    display: 'flex',
    minHeight: '600px',
  },
  sidebar: {
    width: '300px',
    borderRight: '1px solid #e5e7eb',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '16px',
  },
  sidebarHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sidebarTitle: {
    fontSize: '16px',
    fontWeight: '600',
    margin: 0,
    color: '#111827',
  },
  badge: {
    background: '#e5e7eb',
    color: '#374151',
    padding: '4px 10px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '600',
  },
  addPageBox: {
    display: 'flex',
    gap: '8px',
  },
  addPageInput: {
    flex: 1,
    padding: '8px 12px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
  },
  pagesList: {
    flex: 1,
    overflowY: 'auto' as const,
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '8px',
  },
  pageCard: {
    padding: '12px',
    borderRadius: '8px',
    border: '2px solid #e5e7eb',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  pageCardActive: {
    borderColor: '#6366f1',
    background: '#eef2ff',
  },
  pageCardTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  pagePath: {
    fontSize: '14px',
    fontWeight: '500',
    color: '#111827',
  },
  deleteBtn: {
    background: 'transparent',
    border: 'none',
    color: '#9ca3af',
    fontSize: '20px',
    cursor: 'pointer',
    padding: '0 4px',
    lineHeight: 1,
  },
  pageCardBottom: {
    display: 'flex',
  },
  tooltipCount: {
    fontSize: '12px',
    color: '#6b7280',
  },
  main: {
    flex: 1,
    padding: '24px 32px',
    overflowY: 'auto' as const,
  },
  mainHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  pageTitle: {
    fontSize: '20px',
    fontWeight: '600',
    margin: 0,
    color: '#111827',
  },
  addTooltipCard: {
    background: '#f9fafb',
    border: '2px solid #e5e7eb',
    borderRadius: '12px',
    padding: '20px',
    marginBottom: '24px',
  },
  addTooltipTitle: {
    fontSize: '15px',
    fontWeight: '600',
    margin: '0 0 16px 0',
    color: '#111827',
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '16px',
    marginBottom: '16px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '6px',
  },
  label: {
    fontSize: '13px',
    fontWeight: '500',
    color: '#374151',
  },
  input: {
    padding: '10px 12px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
  },
  select: {
    padding: '10px 12px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
    background: 'white',
  },
  textarea: {
    padding: '10px 12px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
    minHeight: '80px',
    resize: 'vertical' as const,
    fontFamily: 'inherit',
  },
  errorText: {
    color: '#dc2626',
    fontSize: '12px',
  },
  tooltipsList: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '12px',
  },
  tooltipsListTitle: {
    fontSize: '15px',
    fontWeight: '600',
    margin: '0 0 6px 0',
    color: '#111827',
  },
  tooltipCard: {
    padding: '16px',
    border: '2px solid #e5e7eb',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  tooltipCardActive: {
    borderColor: '#6366f1',
    background: '#f9fafb',
  },
  tooltipCardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
  },
  placementTag: {
    background: '#dbeafe',
    color: '#1e40af',
    padding: '4px 10px',
    borderRadius: '6px',
    fontSize: '11px',
    fontWeight: '600',
    textTransform: 'uppercase' as const,
  },
  selectorPreview: {
    fontSize: '13px',
    color: '#6b7280',
    fontFamily: 'monospace',
  },
  contentPreview: {
    fontSize: '14px',
    color: '#374151',
    margin: 0,
    lineHeight: 1.5,
  },
  removeBtn: {
    background: 'transparent',
    border: 'none',
    color: '#dc2626',
    fontSize: '13px',
    cursor: 'pointer',
    fontWeight: '500',
  },
  flowSection: {
    marginTop: '16px',
    paddingTop: '16px',
    borderTop: '1px solid #e5e7eb',
  },
  flowSectionTitle: {
    fontSize: '14px',
    fontWeight: '600',
    margin: '0 0 12px 0',
    color: '#374151',
  },
  stepCard: {
    background: '#f9fafb',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '12px',
    marginBottom: '12px',
  },
  stepCardHeader: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#6366f1',
    marginBottom: '10px',
  },
  reliabilityText: {
    fontSize: '12px',
    color: '#6b7280',
    margin: '6px 0 0 0',
  },
  stepsPreviewList: {
    margin: '8px 0 0 0',
    paddingLeft: '20px',
    fontSize: '13px',
    color: '#6b7280',
  },
  stepsPreviewItem: {
    marginBottom: '4px',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px 20px',
    textAlign: 'center' as const,
  },
  emptyIcon: {
    fontSize: '48px',
    marginBottom: '16px',
  },
  emptyText: {
    fontSize: '16px',
    fontWeight: '500',
    color: '#374151',
    margin: '0 0 8px 0',
  },
  emptyHint: {
    fontSize: '14px',
    color: '#9ca3af',
    margin: 0,
  },
}