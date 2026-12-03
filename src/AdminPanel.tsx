import { useState, type ChangeEvent } from 'react'
import { Award, Check, FileText, ImagePlus, Plus, X } from 'lucide-react'
import { supabase } from './lib/supabase'
import {
  fontFamilies,
  type Certification,
  type EmploymentStatus,
  type Experience,
  type FontFamily,
  type LearningResource,
  type Project,
  type ResourceType,
  type Skill,
  type SkillIcon,
} from './portfolio'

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
  contactEmail: string
  setContactEmail: (value: string) => void
  phone: string
  setPhone: (value: string) => void
  address: string
  setAddress: (value: string) => void
  linkedinUrl: string
  setLinkedinUrl: (value: string) => void
  githubUrl: string
  setGithubUrl: (value: string) => void
  bodyFont: FontFamily
  setBodyFont: (value: FontFamily) => void
  headingFont: FontFamily
  setHeadingFont: (value: FontFamily) => void
  skills: Skill[]
  setSkills: (skills: Skill[]) => void
  experiences: Experience[]
  setExperiences: (experiences: Experience[]) => void
  projects: Project[]
  setProjects: (projects: Project[]) => void
  employmentStatus: EmploymentStatus | ''
  setEmploymentStatus: (value: EmploymentStatus | '') => void
  maintenanceMode: boolean
  setMaintenanceMode: (value: boolean) => void
  resources: LearningResource[]
  setResources: (resources: LearningResource[]) => void
  certifications: Certification[]
  setCertifications: (certifications: Certification[]) => void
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
const resourceFileTypes: Record<string, string> = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  txt: 'text/plain',
  odt: 'application/vnd.oasis.opendocument.text',
  odp: 'application/vnd.oasis.opendocument.presentation',
  ods: 'application/vnd.oasis.opendocument.spreadsheet',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
}
const resourceFileAccept = '.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.odt,.odp,.ods,.jpg,.jpeg,.png,.webp'
const certificateFileAccept = '.pdf,.jpg,.jpeg,.png,.webp'
const maxUploadSize = 20 * 1024 * 1024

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

function FileUploadField({
  label,
  value,
  onChange,
  folder,
  accept,
  allowedTypes,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  folder: string
  accept: string
  allowedTypes: Record<string, string>
}) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const uploadFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setError('')
    const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
    const contentType = allowedTypes[extension]
    if (!contentType || (file.type && file.type !== contentType)) {
      setError('Format de fichier non pris en charge.')
      return
    }
    if (file.size > maxUploadSize) {
      setError('Le fichier ne doit pas dépasser 20 Mo.')
      return
    }
    if (!supabase) {
      setError('Le stockage des fichiers est indisponible.')
      return
    }

    setUploading(true)
    try {
      const path = `${folder}/${crypto.randomUUID()}.${extension}`
      const { data, error: uploadError } = await supabase.storage
        .from('portfolio-assets')
        .upload(path, file, { contentType, cacheControl: '3600', upsert: false })
      if (uploadError) throw uploadError
      onChange(supabase.storage.from('portfolio-assets').getPublicUrl(data.path).data.publicUrl)
    } catch (uploadError) {
      const detail = uploadError instanceof Error ? uploadError.message : 'Erreur inconnue'
      setError(`Envoi impossible : ${detail}`)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="admin-image-field">
      <label>{label}</label>
      <div className="admin-file-tools">
        {value && <a href={value} target="_blank" rel="noreferrer"><FileText size={16} /> Fichier actuel</a>}
        <label className="upload-button"><ImagePlus size={16} />{uploading ? 'Envoi…' : 'Importer un fichier'}
          <input type="file" accept={accept} onChange={event => void uploadFile(event)} disabled={uploading} />
        </label>
      </div>
      <p className="admin-help">PDF, documents bureautiques ou images · 20 Mo maximum.</p>
      {error && <p className="admin-error" role="alert">{error}</p>}
    </div>
  )
}

function AdminPanel(props: AdminPanelProps) {
  const updateSkill = (index: number, patch: Partial<Skill>) => {
    props.setSkills(props.skills.map((skill, skillIndex) => skillIndex === index ? { ...skill, ...patch } : skill))
  }

  const updateExperience = (index: number, patch: Partial<Experience>) => {
    props.setExperiences(props.experiences.map((experience, experienceIndex) => experienceIndex === index ? { ...experience, ...patch } : experience))
  }

  const updateProject = (index: number, patch: Partial<Project>) => {
    props.setProjects(props.projects.map((project, projectIndex) => projectIndex === index ? { ...project, ...patch } : project))
  }

  const updateResource = (index: number, patch: Partial<LearningResource>) => {
    props.setResources(props.resources.map((resource, resourceIndex) => resourceIndex === index ? { ...resource, ...patch } : resource))
  }

  const updateCertification = (index: number, patch: Partial<Certification>) => {
    props.setCertifications(props.certifications.map((certification, certificationIndex) => certificationIndex === index ? { ...certification, ...patch } : certification))
  }

  const addSkill = () => {
    props.setSkills([...props.skills, { title: '', detail: '', iconKey: 'sparkles', published: true }])
  }

  const addExperience = () => {
    props.setExperiences([...props.experiences, { period: '', title: '', details: '', published: true }])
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

  const addResource = () => {
    props.setResources([...props.resources, {
      title: '',
      description: '',
      module: '',
      theme: '',
      competence: '',
      type: 'file',
      url: '',
      published: false,
    }])
  }

  const addCertification = () => {
    props.setCertifications([...props.certifications, {
      title: '',
      issuer: '',
      obtainedAt: '',
      verificationUrl: '',
      attachmentUrl: '',
      published: false,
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
        <div className="admin-fields-grid">
          <label>E-mail de contact<input type="email" value={props.contactEmail} onChange={event => props.setContactEmail(event.target.value)} required /></label>
          <label>Téléphone<input type="tel" value={props.phone} onChange={event => props.setPhone(event.target.value)} required /></label>
          <label>Adresse<input value={props.address} onChange={event => props.setAddress(event.target.value)} required /></label>
        </div>
        <div className="admin-fields-grid">
          <label>Lien LinkedIn<input type="url" value={props.linkedinUrl} onChange={event => props.setLinkedinUrl(event.target.value)} placeholder="https://…" /></label>
          <label>Lien GitHub<input type="url" value={props.githubUrl} onChange={event => props.setGithubUrl(event.target.value)} placeholder="https://…" /></label>
        </div>
      </section>

      <section className="admin-section">
        <h3>Disponibilité et maintenance</h3>
        <label>Badge affiché sur le profil
          <select value={props.employmentStatus} onChange={event => props.setEmploymentStatus(event.target.value as EmploymentStatus | '')}>
            <option value="">Aucun badge</option>
            <option value="employed">En poste</option>
            <option value="internship">En stage</option>
            <option value="available">Disponible</option>
            <option value="freelance">Disponible en freelance</option>
          </select>
        </label>
        <label className="admin-publish-toggle">
          <input type="checkbox" checked={props.maintenanceMode} onChange={event => props.setMaintenanceMode(event.target.checked)} />
          Activer le mode maintenance public
        </label>
        <p className="admin-help">Les visiteurs verront un message de maintenance. L’accès Admin reste disponible.</p>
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

      <section className="admin-section">
        <div className="admin-project-heading"><h3>Savoir-faire</h3><span>{props.skills.length} compétence{props.skills.length > 1 ? 's' : ''}</span></div>
        {props.skills.map((skill, index) => (
          <article className="admin-project-editor" key={skill.id ?? `new-skill-${index}`}>
            <div className="admin-project-editor-heading">
              <strong>{skill.title || `Nouvelle compétence ${index + 1}`}</strong>
              <button type="button" className="icon-button" onClick={() => props.setSkills(props.skills.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Supprimer ${skill.title || 'cette compétence'}`}><X size={17} /></button>
            </div>
            <div className="admin-fields-grid">
              <label>Titre<input value={skill.title} onChange={event => updateSkill(index, { title: event.target.value })} required /></label>
              <label>Icône
                <select value={skill.iconKey} onChange={event => updateSkill(index, { iconKey: event.target.value as SkillIcon })}>
                  <option value="sparkles">Étincelles</option>
                  <option value="code">Code</option>
                  <option value="briefcase">Mallette</option>
                </select>
              </label>
            </div>
            <label>Description<textarea value={skill.detail} onChange={event => updateSkill(index, { detail: event.target.value })} rows={2} required /></label>
            <label className="admin-publish-toggle"><input type="checkbox" checked={skill.published} onChange={event => updateSkill(index, { published: event.target.checked })} /> Publier cette compétence</label>
          </article>
        ))}
        <button type="button" className="add-project" onClick={addSkill}><Plus size={16} /> Ajouter une compétence</button>
      </section>

      <section className="admin-section">
        <div className="admin-project-heading"><h3>Parcours</h3><span>{props.experiences.length} étape{props.experiences.length > 1 ? 's' : ''}</span></div>
        {props.experiences.map((experience, index) => (
          <article className="admin-project-editor" key={experience.id ?? `new-experience-${index}`}>
            <div className="admin-project-editor-heading">
              <strong>{experience.title || `Nouvelle étape ${index + 1}`}</strong>
              <button type="button" className="icon-button" onClick={() => props.setExperiences(props.experiences.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Supprimer ${experience.title || 'cette étape'}`}><X size={17} /></button>
            </div>
            <div className="admin-fields-grid">
              <label>Période<input value={experience.period} onChange={event => updateExperience(index, { period: event.target.value })} required /></label>
              <label>Titre<input value={experience.title} onChange={event => updateExperience(index, { title: event.target.value })} required /></label>
            </div>
            <label>Description<textarea value={experience.details} onChange={event => updateExperience(index, { details: event.target.value })} rows={2} required /></label>
            <label className="admin-publish-toggle"><input type="checkbox" checked={experience.published} onChange={event => updateExperience(index, { published: event.target.checked })} /> Publier cette étape</label>
          </article>
        ))}
        <button type="button" className="add-project" onClick={addExperience}><Plus size={16} /> Ajouter une étape</button>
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

      <section className="admin-section admin-projects">
        <div className="admin-project-heading"><h3>Ressources pédagogiques</h3><span>{props.resources.length} ressource{props.resources.length > 1 ? 's' : ''}</span></div>
        <p className="admin-help">Classez chaque support par module, thématique et compétence. Les liens externes acceptent YouTube, articles et plateformes de formation.</p>
        {props.resources.map((resource, index) => (
          <article className="admin-project-editor" key={resource.id ?? `new-resource-${index}`}>
            <div className="admin-project-editor-heading">
              <FileText size={17} />
              <strong>{resource.title || `Nouvelle ressource ${index + 1}`}</strong>
              <button type="button" className="icon-button" onClick={() => {
                if (window.confirm(`Supprimer « ${resource.title || 'cette ressource'} » ?`)) {
                  props.setResources(props.resources.filter((_, itemIndex) => itemIndex !== index))
                }
              }} aria-label={`Supprimer ${resource.title || 'cette ressource'}`}><X size={17} /></button>
            </div>
            <div className="admin-fields-grid">
              <label>Titre<input value={resource.title} onChange={event => updateResource(index, { title: event.target.value })} required /></label>
              <label>Type
                <select value={resource.type} onChange={event => updateResource(index, { type: event.target.value as ResourceType })}>
                  <option value="file">Support à télécharger</option>
                  <option value="link">Lien externe</option>
                </select>
              </label>
              <label>Module<input value={resource.module} onChange={event => updateResource(index, { module: event.target.value })} required /></label>
              <label>Thématique<input value={resource.theme} onChange={event => updateResource(index, { theme: event.target.value })} required /></label>
              <label>Compétence<input value={resource.competence} onChange={event => updateResource(index, { competence: event.target.value })} required /></label>
            </div>
            <label>Description<textarea value={resource.description} onChange={event => updateResource(index, { description: event.target.value })} rows={2} /></label>
            {resource.type === 'link'
              ? <label>Lien externe<input type="url" value={resource.url} onChange={event => updateResource(index, { url: event.target.value })} placeholder="https://…" required /></label>
              : <FileUploadField label="Support de cours" value={resource.url} onChange={url => updateResource(index, { url })} folder="resources" accept={resourceFileAccept} allowedTypes={resourceFileTypes} />}
            <label className="admin-publish-toggle"><input type="checkbox" checked={resource.published} onChange={event => updateResource(index, { published: event.target.checked })} /> Afficher cette ressource sur le portfolio</label>
          </article>
        ))}
        <button type="button" className="add-project" onClick={addResource}><Plus size={16} /> Ajouter une ressource</button>
      </section>

      <section className="admin-section admin-projects">
        <div className="admin-project-heading"><h3>Certifications et attestations</h3><span>{props.certifications.length} certification{props.certifications.length > 1 ? 's' : ''}</span></div>
        {props.certifications.map((certification, index) => (
          <article className="admin-project-editor" key={certification.id ?? `new-certification-${index}`}>
            <div className="admin-project-editor-heading">
              <Award size={17} />
              <strong>{certification.title || `Nouvelle certification ${index + 1}`}</strong>
              <button type="button" className="icon-button" onClick={() => {
                if (window.confirm(`Supprimer « ${certification.title || 'cette certification'} » ?`)) {
                  props.setCertifications(props.certifications.filter((_, itemIndex) => itemIndex !== index))
                }
              }} aria-label={`Supprimer ${certification.title || 'cette certification'}`}><X size={17} /></button>
            </div>
            <div className="admin-fields-grid">
              <label>Certification<input value={certification.title} onChange={event => updateCertification(index, { title: event.target.value })} required /></label>
              <label>Organisme<input value={certification.issuer} onChange={event => updateCertification(index, { issuer: event.target.value })} required /></label>
              <label>Date d’obtention<input type="date" value={certification.obtainedAt} onChange={event => updateCertification(index, { obtainedAt: event.target.value })} required /></label>
              <label>Lien de vérification (facultatif)<input type="url" value={certification.verificationUrl} onChange={event => updateCertification(index, { verificationUrl: event.target.value })} placeholder="https://…" /></label>
            </div>
            <FileUploadField label="Attestation ou certificat (facultatif)" value={certification.attachmentUrl} onChange={attachmentUrl => updateCertification(index, { attachmentUrl })} folder="certifications" accept={certificateFileAccept} allowedTypes={{ pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }} />
            <label className="admin-publish-toggle"><input type="checkbox" checked={certification.published} onChange={event => updateCertification(index, { published: event.target.checked })} /> Afficher cette certification sur le portfolio</label>
          </article>
        ))}
        <button type="button" className="add-project" onClick={addCertification}><Plus size={16} /> Ajouter une certification</button>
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
