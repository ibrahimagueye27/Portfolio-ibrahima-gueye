import { useState, type ChangeEvent } from 'react'
import { Check, ImagePlus, Plus, X } from 'lucide-react'
import { supabase } from './lib/supabase'
import { fontFamilies, type FontFamily, type Project } from './portfolio'

type AdminPanelProps = {
  name: string
  setName: (value: string) => void
  professionalTitle: string
  setProfessionalTitle: (value: string) => void
  tagline: string
  setTagline: (value: string) => void
  about: string
  setAbout: (value: string) => void
  heroImage: string
  setHeroImage: (value: string) => void
  bodyFont: FontFamily
  setBodyFont: (value: FontFamily) => void
  headingFont: FontFamily
  setHeadingFont: (value: FontFamily) => void
  projects: Project[]
  setProjects: (projects: Project[]) => void
  onSave: () => void
  onLogout: () => void
  saving: boolean
  saved: boolean
  error: string
}

const imageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const imageExtensions: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
}

function ImageField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const uploadImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setError('')
    if (!imageTypes.includes(file.type)) {
      setError('Choisissez une image JPG, PNG, WebP ou GIF.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('L’image ne doit pas dépasser 10 Mo.')
      return
    }
    if (!supabase) {
      setError('Le stockage des images est indisponible.')
      return
    }

    setUploading(true)
    try {
      const path = `${crypto.randomUUID()}.${imageExtensions[file.type]}`
      const { data, error: uploadError } = await supabase.storage
        .from('portfolio-assets')
        .upload(path, file, { contentType: file.type, cacheControl: '3600', upsert: false })
      if (uploadError) {
        setError(`Envoi impossible : ${uploadError.message}`)
      } else {
        onChange(supabase.storage.from('portfolio-assets').getPublicUrl(data.path).data.publicUrl)
      }
    } catch (uploadError) {
      const detail = uploadError instanceof Error ? uploadError.message : 'Erreur inconnue'
      setError(`Envoi impossible : ${detail}`)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="admin-image-field">
      <label>{label}
        <input type="url" value={value} onChange={event => onChange(event.target.value)} placeholder="https://… ou chemin /assets/…" />
      </label>
      <div className="admin-image-tools">
        {value && <img src={value} alt={`Aperçu : ${label}`} />}
        <label className="upload-button"><ImagePlus size={16} />{uploading ? 'Envoi…' : 'Importer une image'}
          <input type="file" accept={imageTypes.join(',')} onChange={event => void uploadImage(event)} disabled={uploading} />
        </label>
      </div>
      {error && <p className="admin-error" role="alert">{error}</p>}
    </div>
  )
}

function AdminPanel(props: AdminPanelProps) {
  const updateProject = (index: number, patch: Partial<Project>) => {
    props.setProjects(props.projects.map((project, projectIndex) => projectIndex === index ? { ...project, ...patch } : project))
  }

  const addProject = () => {
    props.setProjects([...props.projects, {
      title: '',
      category: '',
      description: '',
      tags: [],
      accent: ['project-coral', 'project-sky', 'project-sand'][props.projects.length % 3],
      number: String(props.projects.length + 1).padStart(2, '0'),
      image: '',
      mediaType: 'image',
      published: true,
    }])
  }

  return (
    <div className="admin-content">
      <div className="admin-status"><span className="status-dot" /> Connecté · vos changements seront publiés sur le portfolio</div>

      <section className="admin-section">
        <h3>Profil et présentation</h3>
        <div className="admin-fields-grid">
          <label>Nom affiché<input value={props.name} onChange={event => props.setName(event.target.value)} required /></label>
          <label>Fonction / titre<input value={props.professionalTitle} onChange={event => props.setProfessionalTitle(event.target.value)} required /></label>
        </div>
        <label>Phrase d’accroche<textarea value={props.tagline} onChange={event => props.setTagline(event.target.value)} rows={3} required /></label>
        <label>À propos<textarea value={props.about} onChange={event => props.setAbout(event.target.value)} rows={5} required /></label>
        <ImageField label="Image principale" value={props.heroImage} onChange={props.setHeroImage} />
      </section>

      <section className="admin-section">
        <h3>Typographie</h3>
        <div className="admin-fields-grid">
          <label>Police des textes
            <select value={props.bodyFont} onChange={event => props.setBodyFont(event.target.value as FontFamily)}>
              {fontFamilies.map(font => <option key={font} value={font}>{font}</option>)}
            </select>
          </label>
          <label>Police des titres
            <select value={props.headingFont} onChange={event => props.setHeadingFont(event.target.value as FontFamily)}>
              {fontFamilies.map(font => <option key={font} value={font}>{font}</option>)}
            </select>
          </label>
        </div>
        <p className="admin-help">L’aperçu du site se met à jour immédiatement. Enregistrez pour conserver les polices choisies.</p>
      </section>

      <section className="admin-section admin-projects">
        <div className="admin-project-heading"><h3>Projets</h3><span>{props.projects.length} projet{props.projects.length > 1 ? 's' : ''}</span></div>
        {props.projects.map((project, index) => (
          <article className="admin-project-editor" key={project.id ?? `new-${index}`}>
            <div className="admin-project-editor-heading">
              <span className={`mini-dot ${project.accent}`} />
              <strong>{project.title || `Nouveau projet ${index + 1}`}</strong>
              <button type="button" className="icon-button" onClick={() => props.setProjects(props.projects.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Supprimer ${project.title || 'ce projet'}`}><X size={17} /></button>
            </div>
            <div className="admin-fields-grid">
              <label>Titre<input value={project.title} onChange={event => updateProject(index, { title: event.target.value })} required /></label>
              <label>Catégorie<input value={project.category} onChange={event => updateProject(index, { category: event.target.value })} required /></label>
              <label>Type de média
                <select value={project.mediaType} onChange={event => updateProject(index, { mediaType: event.target.value as Project['mediaType'] })}>
                  <option value="image">Image</option>
                  <option value="video">Vidéo</option>
                </select>
              </label>
            </div>
            <label>Description<textarea value={project.description} onChange={event => updateProject(index, { description: event.target.value })} rows={3} required /></label>
            <label>Tags (séparés par des virgules)<input value={project.tags.join(', ')} onChange={event => updateProject(index, { tags: event.target.value.split(',').map(tag => tag.trim()).filter(Boolean) })} /></label>
            {project.mediaType === 'video'
              ? <label>Adresse de la vidéo<input type="url" value={project.image} onChange={event => updateProject(index, { image: event.target.value })} placeholder="https://… ou /assets/videos/…" /></label>
              : <ImageField label="Image du projet" value={project.image} onChange={image => updateProject(index, { image })} />}
            <label className="admin-publish-toggle"><input type="checkbox" checked={project.published} onChange={event => updateProject(index, { published: event.target.checked })} /> Publier ce projet sur le portfolio</label>
          </article>
        ))}
        <button type="button" className="add-project" onClick={addProject}><Plus size={16} /> Ajouter un projet</button>
      </section>

      {props.error && <p className="admin-error" role="alert">{props.error}</p>}
      <button className="button button-dark admin-save" onClick={props.onSave} disabled={props.saving}>
        {props.saving ? 'Enregistrement…' : props.saved ? <><Check size={17} /> Modifications enregistrées</> : 'Enregistrer et publier'}
      </button>
      <button className="admin-logout" onClick={props.onLogout}>Se déconnecter</button>
    </div>
  )
}

export default AdminPanel
