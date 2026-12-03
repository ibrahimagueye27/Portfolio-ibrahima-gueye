import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from './lib/supabase'
import AdminPanel from './AdminPanel'
import {
  initialExperiences,
  initialProjects,
  initialSkills,
  type Certification,
  type EmploymentStatus,
  type Experience,
  type FontFamily,
  type LearningResource,
  type Project,
  type Skill,
} from './portfolio'
import {
  ArrowUpRight,
  BriefcaseBusiness,
  ChevronRight,
  Code2,
  ExternalLink,
  FileText,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  Menu,
  Pencil,
  Sparkles,
  X,
} from 'lucide-react'

const skillIcons = { sparkles: Sparkles, code: Code2, briefcase: BriefcaseBusiness }
const adminAddress = 'ibrahima.gueye.prof@gmail.com'
const employmentStatuses: EmploymentStatus[] = ['employed', 'internship', 'available', 'freelance']
const employmentStatusLabels: Record<EmploymentStatus, string> = {
  employed: 'En poste',
  internship: 'En stage',
  available: 'Disponible',
  freelance: 'Disponible en freelance',
}
const externalUrl = (url: string) => /^https?:\/\/\S+$/i.test(url) ? url : null
const portfolioUrl = (url: string) => externalUrl(url) ?? (/^\/(?!\/)\S*$/.test(url) ? url : null)

function App() {
  const [projects, setProjects] = useState(initialProjects)
  const [resources, setResources] = useState<LearningResource[]>([])
  const [certifications, setCertifications] = useState<Certification[]>([])
  const [skills, setSkills] = useState(initialSkills)
  const [experiences, setExperiences] = useState(initialExperiences)
  const [adminOpen, setAdminOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [name, setName] = useState('Ibrahima Gueye')
  const [professionalTitle, setProfessionalTitle] = useState('Futur Référent Digital')
  const [tagline, setTagline] = useState('Je transforme les idées en contenus, expériences et projets digitaux utiles.')
  const [about, setAbout] = useState("Je suis Ibrahima Gueye, étudiant en Licence 3 Communication digitale et futur Référent Digital, actuellement en fin de formation à la Sonatel Academy. Passionné par le numérique, la communication et la création digitale, je m'intéresse au community management, au marketing digital, au design graphique, à l'UX/UI et à la gestion de projets digitaux.")
  const [heroImage, setHeroImage] = useState('/assets/images/accreditation.jpg')
  const [contactEmail, setContactEmail] = useState('ibrahima.gueye.prof@gmail.com')
  const [phone, setPhone] = useState('+221 70 840 08 24')
  const [address, setAddress] = useState('Parcelles Assainies Unité 13')
  const [linkedinUrl, setLinkedinUrl] = useState('')
  const [githubUrl, setGithubUrl] = useState('')
  const [bodyFont, setBodyFont] = useState<FontFamily>('Inter')
  const [headingFont, setHeadingFont] = useState<FontFamily>('Poppins')
  const [employmentStatus, setEmploymentStatus] = useState<EmploymentStatus | ''>('')
  const [maintenanceMode, setMaintenanceMode] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [authError, setAuthError] = useState('')
  const [sessionEmail, setSessionEmail] = useState<string | null>(null)
  const [adminEmail, setAdminEmail] = useState(adminAddress)
  const [adminPassword, setAdminPassword] = useState('')
  const [authLoading, setAuthLoading] = useState(false)

  useEffect(() => {
    if (!supabase) return

    void supabase.auth.getSession().then(({ data }) => {
      setSessionEmail(data.session?.user.email ?? null)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessionEmail(session?.user.email ?? null)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!supabase) return
    const client = supabase

    void client.from('portfolio_profile')
      .select('display_name, professional_title, tagline, about, email, phone, address, photo_url, body_font, heading_font, linkedin_url, github_url')
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) {
          console.error('Impossible de charger le profil du portfolio.', error)
          return
        }
        if (!data) return
        setName(data.display_name)
        setProfessionalTitle(data.professional_title)
        setTagline(data.tagline)
        setAbout(data.about)
        setHeroImage(data.photo_url || '/assets/images/accreditation.jpg')
        setContactEmail(data.email)
        setPhone(data.phone)
        setAddress(data.address)
        setBodyFont(data.body_font || 'Inter')
        setHeadingFont(data.heading_font || 'Poppins')
        setLinkedinUrl(data.linkedin_url || '')
        setGithubUrl(data.github_url || '')
      })

    void client.from('portfolio_profile')
      .select('employment_status, maintenance_mode')
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) {
          console.error('Impossible de charger le statut et le mode maintenance.', error)
          return
        }
        if (!data) return
        setEmploymentStatus(employmentStatuses.find(status => status === data.employment_status) ?? '')
        setMaintenanceMode(data.maintenance_mode ?? false)
      })
  }, [])

  useEffect(() => {
    if (!supabase) return
    const client = supabase
    let current = true

    void Promise.all([
      client.from('portfolio_skills')
        .select('id, title, detail, icon_key, display_order, published')
        .order('display_order'),
      client.from('portfolio_experiences')
        .select('id, period, title, details, display_order, published')
        .order('display_order'),
    ]).then(([skillsResult, experiencesResult]) => {
      if (!current) return
      if (skillsResult.error) {
        console.error('Impossible de charger les compétences du portfolio.', skillsResult.error)
      } else {
        setSkills((skillsResult.data ?? []).map(skill => ({
          id: skill.id,
          title: skill.title,
          detail: skill.detail,
          iconKey: skill.icon_key === 'code' || skill.icon_key === 'briefcase' ? skill.icon_key : 'sparkles',
          published: skill.published,
        })))
      }

      if (experiencesResult.error) {
        console.error('Impossible de charger le parcours du portfolio.', experiencesResult.error)
      } else {
        setExperiences((experiencesResult.data ?? []).map(experience => ({
          id: experience.id,
          period: experience.period,
          title: experience.title,
          details: experience.details,
          published: experience.published,
        })))
      }
    })

    return () => {
      current = false
    }
  }, [sessionEmail])

  useEffect(() => {
    if (!supabase) return
    const client = supabase
    let current = true

    void Promise.all([
      client.from('portfolio_learning_resources')
        .select('id, title, description, module, theme, competence, resource_type, resource_url, published, display_order')
        .order('display_order'),
      client.from('portfolio_certifications')
        .select('id, title, issuer, obtained_at, verification_url, attachment_url, published, display_order')
        .order('display_order'),
    ]).then(([resourcesResult, certificationsResult]) => {
      if (!current) return
      if (resourcesResult.error) {
        console.error('Impossible de charger les ressources pédagogiques.', resourcesResult.error)
      } else {
        setResources((resourcesResult.data ?? []).map(resource => ({
          id: resource.id,
          title: resource.title,
          description: resource.description,
          module: resource.module,
          theme: resource.theme,
          competence: resource.competence,
          type: resource.resource_type === 'link' ? 'link' : 'file',
          url: resource.resource_url,
          published: resource.published,
        })))
      }

      if (certificationsResult.error) {
        console.error('Impossible de charger les certifications.', certificationsResult.error)
      } else {
        setCertifications((certificationsResult.data ?? []).map(certification => ({
          id: certification.id,
          title: certification.title,
          issuer: certification.issuer,
          obtainedAt: certification.obtained_at,
          verificationUrl: certification.verification_url,
          attachmentUrl: certification.attachment_url,
          published: certification.published,
        })))
      }
    })

    return () => {
      current = false
    }
  }, [sessionEmail])

  useEffect(() => {
    if (!supabase) return
    const client = supabase
    let current = true

    void client.from('portfolio_projects')
      .select('id, title, category, short_description, image_url, media_type, technologies, display_order, published')
      .order('display_order')
      .then(async ({ data, error }) => {
        if (!current) return
        if (error) {
          console.error('Impossible de charger les projets du portfolio.', error)
          return
        }
        if (!data?.length) {
          const { data: profile, error: profileError } = await client.from('portfolio_profile').select('id').maybeSingle()
          if (!current) return
          if (profileError) {
            console.error('Impossible de vérifier le profil du portfolio.', profileError)
            return
          }
          if (profile) setProjects([])
          return
        }
        const accents = ['project-coral', 'project-sky', 'project-sand']
        setProjects(data.map((project, index) => ({
          id: project.id,
          title: project.title,
          category: project.category,
          description: project.short_description,
          image: project.image_url,
          tags: project.technologies ?? [],
          accent: accents[index % accents.length],
          number: String(index + 1).padStart(2, '0'),
          mediaType: project.media_type ?? 'image',
          published: project.published,
        })))
      })

    return () => {
      current = false
    }
  }, [sessionEmail])

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setAuthError('')
    setAuthLoading(true)

    if (!supabase) {
      setAuthError('La connexion sécurisée est momentanément indisponible.')
      setAuthLoading(false)
      return
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email: adminEmail, password: adminPassword })
    if (error) {
      setAuthError('Identifiants incorrects ou accès indisponible.')
    } else if (data.user.email !== adminAddress) {
      await supabase.auth.signOut()
      setAuthError('Ce compte n’est pas autorisé à administrer ce portfolio.')
    }
    setAuthLoading(false)
  }

  const saveChanges = async () => {
    if (!supabase || sessionEmail !== adminAddress) {
      setAuthError('Connectez-vous pour enregistrer vos modifications.')
      return
    }

    const profile = {
      display_name: name,
      professional_title: professionalTitle,
      tagline,
      about,
      email: contactEmail,
      phone,
      address,
      photo_url: heroImage,
      body_font: bodyFont,
      heading_font: headingFont,
      linkedin_url: linkedinUrl,
      github_url: githubUrl,
      employment_status: employmentStatus || null,
      maintenance_mode: maintenanceMode,
    }
    if (!contactEmail.trim() || !phone.trim() || !address.trim()) {
      setAuthError('Renseignez l’e-mail, le téléphone et l’adresse de contact.')
      return
    }
    if (linkedinUrl && !externalUrl(linkedinUrl)) {
      setAuthError('Le lien LinkedIn doit commencer par https:// ou http://.')
      return
    }
    if (githubUrl && !externalUrl(githubUrl)) {
      setAuthError('Le lien GitHub doit commencer par https:// ou http://.')
      return
    }
    if (projects.some(project => !project.title.trim() || !project.category.trim() || !project.description.trim() || !project.image.trim())) {
      setAuthError('Chaque projet doit avoir un titre, une catégorie, une description et une image.')
      return
    }
    if (skills.some(skill => !skill.title.trim() || !skill.detail.trim())) {
      setAuthError('Chaque compétence doit avoir un titre et une description.')
      return
    }
    if (experiences.some(experience => !experience.period.trim() || !experience.title.trim() || !experience.details.trim())) {
      setAuthError('Chaque étape du parcours doit avoir une période, un titre et une description.')
      return
    }
    if (resources.some(resource =>
      !resource.title.trim()
      || !resource.module.trim()
      || !resource.theme.trim()
      || !resource.competence.trim()
      || !portfolioUrl(resource.url.trim())
      || (resource.type === 'link' && !externalUrl(resource.url.trim()))
    )) {
      setAuthError('Chaque ressource doit avoir un titre, un module, une thématique, une compétence et une adresse valide.')
      return
    }
    if (certifications.some(certification =>
      !certification.title.trim()
      || !certification.issuer.trim()
      || !/^\d{4}-\d{2}-\d{2}$/.test(certification.obtainedAt)
      || (certification.verificationUrl.trim() && !externalUrl(certification.verificationUrl.trim()))
      || (certification.attachmentUrl.trim() && !portfolioUrl(certification.attachmentUrl.trim()))
    )) {
      setAuthError('Chaque certification doit avoir un titre, un organisme et une date valide. Vérifiez aussi ses liens.')
      return
    }

    setAuthError('')
    setSaving(true)
    try {
      const { data: existingProfile, error: profileLookupError } = await supabase.from('portfolio_profile').select('id').maybeSingle()
      if (profileLookupError) throw profileLookupError

      const profileResult = existingProfile
        ? await supabase.from('portfolio_profile').update(profile).eq('id', existingProfile.id)
        : await supabase.from('portfolio_profile').insert(profile)
      if (profileResult.error) throw profileResult.error

      const { data: existingProjects, error: projectsLookupError } = await supabase.from('portfolio_projects').select('id')
      if (projectsLookupError) throw projectsLookupError

      const retainedIds = new Set(projects.flatMap(project => project.id ? [project.id] : []))
      const removedIds = (existingProjects ?? []).map(project => project.id).filter(id => !retainedIds.has(id))
      if (removedIds.length) {
        const { error } = await supabase.from('portfolio_projects').delete().in('id', removedIds)
        if (error) throw error
      }

      const savedProjects: Project[] = []
      for (let index = 0; index < projects.length; index += 1) {
        const project = projects[index]
        const record = {
          title: project.title.trim(),
          category: project.category.trim(),
          short_description: project.description.trim(),
          image_url: project.image.trim(),
          media_type: project.mediaType,
          technologies: project.tags,
          published: project.published,
          display_order: index,
        }
        if (project.id) {
          const { error } = await supabase.from('portfolio_projects').update(record).eq('id', project.id)
          if (error) throw error
          savedProjects.push({ ...project, ...record, description: record.short_description, image: record.image_url })
        } else {
          const { data, error } = await supabase.from('portfolio_projects').insert(record).select('id').single()
          if (error) throw error
          savedProjects.push({ ...project, id: data.id })
        }
      }

      const { data: existingSkills, error: skillsLookupError } = await supabase.from('portfolio_skills').select('id')
      if (skillsLookupError) throw skillsLookupError
      const retainedSkillIds = new Set(skills.flatMap(skill => skill.id ? [skill.id] : []))
      const removedSkillIds = (existingSkills ?? []).map(skill => skill.id).filter(id => !retainedSkillIds.has(id))
      if (removedSkillIds.length) {
        const { error } = await supabase.from('portfolio_skills').delete().in('id', removedSkillIds)
        if (error) throw error
      }

      const savedSkills: Skill[] = []
      for (let index = 0; index < skills.length; index += 1) {
        const skill = skills[index]
        const record = {
          title: skill.title.trim(),
          detail: skill.detail.trim(),
          icon_key: skill.iconKey,
          published: skill.published,
          display_order: index,
        }
        if (skill.id) {
          const { error } = await supabase.from('portfolio_skills').update(record).eq('id', skill.id)
          if (error) throw error
          savedSkills.push({ ...skill, ...record, detail: record.detail })
        } else {
          const { data, error } = await supabase.from('portfolio_skills').insert(record).select('id').single()
          if (error) throw error
          savedSkills.push({ ...skill, id: data.id })
        }
      }

      const { data: existingExperiences, error: experiencesLookupError } = await supabase.from('portfolio_experiences').select('id')
      if (experiencesLookupError) throw experiencesLookupError
      const retainedExperienceIds = new Set(experiences.flatMap(experience => experience.id ? [experience.id] : []))
      const removedExperienceIds = (existingExperiences ?? []).map(experience => experience.id).filter(id => !retainedExperienceIds.has(id))
      if (removedExperienceIds.length) {
        const { error } = await supabase.from('portfolio_experiences').delete().in('id', removedExperienceIds)
        if (error) throw error
      }

      const savedExperiences: Experience[] = []
      for (let index = 0; index < experiences.length; index += 1) {
        const experience = experiences[index]
        const record = {
          period: experience.period.trim(),
          title: experience.title.trim(),
          details: experience.details.trim(),
          published: experience.published,
          display_order: index,
        }
        if (experience.id) {
          const { error } = await supabase.from('portfolio_experiences').update(record).eq('id', experience.id)
          if (error) throw error
          savedExperiences.push({ ...experience, ...record })
        } else {
          const { data, error } = await supabase.from('portfolio_experiences').insert(record).select('id').single()
          if (error) throw error
          savedExperiences.push({ ...experience, id: data.id })
        }
      }

      const { data: existingResources, error: resourcesLookupError } = await supabase.from('portfolio_learning_resources').select('id')
      if (resourcesLookupError) throw resourcesLookupError
      const retainedResourceIds = new Set(resources.flatMap(resource => resource.id ? [resource.id] : []))
      const removedResourceIds = (existingResources ?? []).map(resource => resource.id).filter(id => !retainedResourceIds.has(id))
      if (removedResourceIds.length) {
        const { error } = await supabase.from('portfolio_learning_resources').delete().in('id', removedResourceIds)
        if (error) throw error
      }

      const savedResources: LearningResource[] = []
      for (let index = 0; index < resources.length; index += 1) {
        const resource = resources[index]
        const record = {
          title: resource.title.trim(),
          description: resource.description.trim(),
          module: resource.module.trim(),
          theme: resource.theme.trim(),
          competence: resource.competence.trim(),
          resource_type: resource.type,
          resource_url: resource.url.trim(),
          published: resource.published,
          display_order: index,
          updated_at: new Date().toISOString(),
        }
        if (resource.id) {
          const { error } = await supabase.from('portfolio_learning_resources').update(record).eq('id', resource.id)
          if (error) throw error
          savedResources.push({
            id: resource.id,
            title: record.title,
            description: record.description,
            module: record.module,
            theme: record.theme,
            competence: record.competence,
            type: resource.type,
            url: record.resource_url,
            published: record.published,
          })
        } else {
          const { data, error } = await supabase.from('portfolio_learning_resources').insert(record).select('id').single()
          if (error) throw error
          savedResources.push({
            id: data.id,
            title: record.title,
            description: record.description,
            module: record.module,
            theme: record.theme,
            competence: record.competence,
            type: resource.type,
            url: record.resource_url,
            published: record.published,
          })
        }
      }

      const { data: existingCertifications, error: certificationsLookupError } = await supabase.from('portfolio_certifications').select('id')
      if (certificationsLookupError) throw certificationsLookupError
      const retainedCertificationIds = new Set(certifications.flatMap(certification => certification.id ? [certification.id] : []))
      const removedCertificationIds = (existingCertifications ?? []).map(certification => certification.id).filter(id => !retainedCertificationIds.has(id))
      if (removedCertificationIds.length) {
        const { error } = await supabase.from('portfolio_certifications').delete().in('id', removedCertificationIds)
        if (error) throw error
      }

      const savedCertifications: Certification[] = []
      for (let index = 0; index < certifications.length; index += 1) {
        const certification = certifications[index]
        const record = {
          title: certification.title.trim(),
          issuer: certification.issuer.trim(),
          obtained_at: certification.obtainedAt,
          verification_url: certification.verificationUrl.trim(),
          attachment_url: certification.attachmentUrl.trim(),
          published: certification.published,
          display_order: index,
          updated_at: new Date().toISOString(),
        }
        if (certification.id) {
          const { error } = await supabase.from('portfolio_certifications').update(record).eq('id', certification.id)
          if (error) throw error
          savedCertifications.push({
            id: certification.id,
            title: record.title,
            issuer: record.issuer,
            obtainedAt: record.obtained_at,
            verificationUrl: record.verification_url,
            attachmentUrl: record.attachment_url,
            published: record.published,
          })
        } else {
          const { data, error } = await supabase.from('portfolio_certifications').insert(record).select('id').single()
          if (error) throw error
          savedCertifications.push({
            id: data.id,
            title: record.title,
            issuer: record.issuer,
            obtainedAt: record.obtained_at,
            verificationUrl: record.verification_url,
            attachmentUrl: record.attachment_url,
            published: record.published,
          })
        }
      }

      setProjects(savedProjects)
      setSkills(savedSkills)
      setExperiences(savedExperiences)
      setResources(savedResources)
      setCertifications(savedCertifications)
      setSaved(true)
      window.setTimeout(() => setSaved(false), 2200)
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'Erreur inconnue'
      setAuthError(`La sauvegarde a échoué : ${detail}`)
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = async () => {
    if (supabase) await supabase.auth.signOut()
    setAdminOpen(false)
  }

  const visibleProjects = projects.filter(project => project.published)
  const visibleSkills = skills.filter(skill => skill.published)
  const visibleExperiences = experiences.filter(experience => experience.published)
  const visibleResources = resources.filter(resource => resource.published)
  const visibleCertifications = certifications.filter(certification => certification.published)
  const safeLinkedinUrl = externalUrl(linkedinUrl)
  const safeGithubUrl = externalUrl(githubUrl)
  const isAuthorizedAdmin = sessionEmail === adminAddress

  return (
    <div className="site-shell" style={{ '--font-body': `'${bodyFont}'`, '--font-heading': `'${headingFont}'` } as React.CSSProperties}>
      {maintenanceMode && !isAuthorizedAdmin ? (
        <main className="maintenance-screen">
          <div className="maintenance-card">
            <a className="brand" href="#top" aria-label="Portfolio d'Ibrahima Gueye">
              <span className="brand-mark">IG</span>
              <span>{name}</span>
            </a>
            <span className="maintenance-label">Maintenance en cours</span>
            <h1>Le portfolio revient bientôt.</h1>
            <p>Le site est temporairement indisponible pendant une mise à jour. Merci de revenir un peu plus tard.</p>
            <button className="admin-trigger" onClick={() => setAdminOpen(true)}><Pencil size={15} /> Admin</button>
          </div>
        </main>
      ) : (
      <>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Retour à l'accueil">
          <span className="brand-mark">IG</span>
          <span>{name}</span>
        </a>
        <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Ouvrir le menu">
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Navigation principale">
          <a href="#about" onClick={() => setMenuOpen(false)}>À propos</a>
          <a href="#work" onClick={() => setMenuOpen(false)}>Projets</a>
          <a href="#journey" onClick={() => setMenuOpen(false)}>Parcours</a>
          {visibleResources.length > 0 && <a href="#resources" onClick={() => setMenuOpen(false)}>Ressources</a>}
          {visibleCertifications.length > 0 && <a href="#certifications" onClick={() => setMenuOpen(false)}>Certifications</a>}
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
          <button className="admin-trigger" onClick={() => setAdminOpen(true)}><Pencil size={15} /> Admin</button>
        </nav>
      </header>

      <main id="top">
        <section className="hero section-wrap">
          <div className="hero-copy">
            {employmentStatus && <span className={`profile-status profile-status-${employmentStatus}`}>{employmentStatusLabels[employmentStatus]}</span>}
            <div className="eyebrow"><span className="eyebrow-dot" /> {professionalTitle}</div>
            <h1>La communication<br /><em>qui crée du lien.</em><br /><strong>Le digital qui avance.</strong></h1>
            <p className="hero-intro">{tagline}</p>
            <div className="hero-actions">
              <a className="button button-dark" href="#work">Découvrir mes projets <ArrowUpRight size={17} /></a>
              <a className="text-link" href="#contact">Parlons de votre projet <ChevronRight size={16} /></a>
            </div>
          </div>
          <div className="hero-art" aria-label="Création visuelle d'Ibrahima Gueye" role="img">
            <img className="hero-collage" src={heroImage} alt={`Visuel principal de ${name}`} />
            <div className="art-label">IG / 01</div>
          </div>
          <div className="hero-side-note"><span>Scroll to explore</span><span className="side-line" /></div>
        </section>

        <section className="intro-band section-wrap" id="about">
          <p className="section-kicker">01 / À propos</p>
          <div className="intro-content">
            <h2>Je suis un créatif digital, <span>à la croisée de la communication et du numérique.</span></h2>
            <div className="intro-text"><p>{about}</p><a className="text-link" href="#contact">En savoir plus <ChevronRight size={16} /></a></div>
          </div>
        </section>

        <section className="skills section-wrap">
          <div className="section-heading"><p className="section-kicker">02 / Savoir-faire</p><p className="section-note">Ce que j’apporte à chaque projet</p></div>
          <div className="skills-grid">{visibleSkills.map((skill, index) => {
            const Icon = skillIcons[skill.iconKey]
            return <article className="skill-card" key={skill.id ?? skill.title}><div className="skill-top"><span>{String(index + 1).padStart(2, '0')}</span><Icon size={22} strokeWidth={1.5} /></div><h3>{skill.title}</h3><p>{skill.detail}</p></article>
          })}</div>
        </section>

        <section className="work section-wrap" id="work">
          <div className="section-heading"><div><p className="section-kicker">03 / Projets sélectionnés</p><h2>Quelques morceaux<br /><span>de mon terrain de jeu.</span></h2></div><a className="text-link desktop-link" href="#contact">Voir tous les projets <ArrowUpRight size={16} /></a></div>
          <div className="projects-grid">{visibleProjects.map((project, index) => <article className={`project-card ${index === 0 ? 'project-featured' : ''}`} key={project.id ?? project.title}><div className={`project-visual ${project.accent}`}>{project.mediaType === 'video' ? <video controls playsInline preload="none" aria-label={`Vidéo du projet ${project.title}`}><source src={project.image} type="video/quicktime" />Votre navigateur ne peut pas lire cette vidéo. <a href={project.image}>Ouvrir ou télécharger la vidéo</a></video> : <img src={project.image} alt={`Aperçu du projet ${project.title}`} />}<span className="project-number">{project.number}</span>{project.mediaType !== 'video' && <span className="project-view">Voir le projet <ArrowUpRight size={15} /></span>}</div><div className="project-info"><p className="project-category">{project.category}</p><h3>{project.title}</h3><p>{project.description}</p><div className="tag-list">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div></div></article>)}</div>
        </section>

        <section className="journey section-wrap" id="journey">
          <div className="journey-intro"><p className="section-kicker">04 / Parcours</p><h2>Apprendre,<br /><span>faire, recommencer.</span></h2><p>Chaque étape m’a appris à regarder un problème sous un nouvel angle. Aujourd’hui, je garde cette envie de progresser dans tout ce que je construis.</p></div>
          <div className="timeline">{visibleExperiences.map(experience => <div className="timeline-item" key={experience.id ?? experience.title}><span>{experience.period}</span><div><h3>{experience.title}</h3><p>{experience.details}</p></div></div>)}</div>
        </section>

        {visibleResources.length > 0 && (
          <section className="resources section-wrap" id="resources">
            <div className="section-heading">
              <div><p className="section-kicker">05 / Apprentissage</p><h2>Ressources<br /><span>et supports utiles.</span></h2></div>
              <p className="section-note">Cours, documents et liens sélectionnés</p>
            </div>
            <div className="resource-grid">
              {visibleResources.map(resource => {
                const url = portfolioUrl(resource.url)
                return (
                  <article className="resource-card" key={resource.id ?? resource.title}>
                    <div className="resource-card-heading">
                      {resource.type === 'file' ? <FileText size={20} /> : <ExternalLink size={20} />}
                      <span>{resource.module}</span>
                    </div>
                    <h3>{resource.title}</h3>
                    {resource.description && <p>{resource.description}</p>}
                    <div className="resource-tags"><span>{resource.theme}</span><span>{resource.competence}</span></div>
                    {url && <a className="resource-action" href={url} target={externalUrl(url) ? '_blank' : undefined} rel={externalUrl(url) ? 'noreferrer' : undefined}>
                      {resource.type === 'file' ? 'Consulter le support' : 'Ouvrir la ressource'} <ArrowUpRight size={16} />
                    </a>}
                  </article>
                )
              })}
            </div>
          </section>
        )}

        {visibleCertifications.length > 0 && (
          <section className="certifications section-wrap" id="certifications">
            <div className="section-heading">
              <div><p className="section-kicker">06 / Certifications</p><h2>Certifié pour<br /><span>aller plus loin.</span></h2></div>
              <p className="section-note">Formations et attestations obtenues</p>
            </div>
            <div className="certification-grid">
              {visibleCertifications.map(certification => {
                const attachmentUrl = portfolioUrl(certification.attachmentUrl)
                const verificationUrl = externalUrl(certification.verificationUrl)
                return (
                  <article className="certification-card" key={certification.id ?? certification.title}>
                    <GraduationCap size={22} />
                    <h3>{certification.title}</h3>
                    <p>{certification.issuer}</p>
                    <span className="certification-date">{new Date(`${certification.obtainedAt}T00:00:00`).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long' })}</span>
                    <div className="certification-actions">
                      {attachmentUrl && <a href={attachmentUrl} target={externalUrl(attachmentUrl) ? '_blank' : undefined} rel={externalUrl(attachmentUrl) ? 'noreferrer' : undefined}>Voir l’attestation <ArrowUpRight size={15} /></a>}
                      {verificationUrl && <a href={verificationUrl} target="_blank" rel="noreferrer">Vérifier <ExternalLink size={15} /></a>}
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        )}

        <section className="contact section-wrap" id="contact"><div className="contact-card"><div><p className="section-kicker">07 / Contact</p><h2>Un projet en tête ?<br /><em>Écrivons la suite.</em></h2></div><div className="contact-actions"><p>Je suis toujours partant pour découvrir une idée, échanger autour d’un projet ou simplement dire bonjour.</p><a className="button button-lime" href={`mailto:${contactEmail}`}>{contactEmail} <ArrowUpRight size={17} /></a><a className="contact-phone" href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone} · {address}</a></div></div></section>
      </main>

      <footer className="footer section-wrap"><div className="footer-top"><div><a className="brand" href="#top"><span className="brand-mark">IG</span><span>{name}</span></a><p className="footer-noor" style={{marginTop:'10px'}}>NOOR DIGITAL</p></div><p>Communication digitale &amp; création<br />{address}</p><div className="socials">{safeLinkedinUrl && <a href={safeLinkedinUrl} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={18} /></a>}{safeGithubUrl && <a href={safeGithubUrl} target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={18} /></a>}<a href={`mailto:${contactEmail}`} aria-label="Email"><Mail size={18} /></a></div></div><div className="footer-bottom"><span>© 2026 {name}</span><span className="footer-noor">NOOR DIGITAL</span><a href="#top">Retour en haut ↑</a></div></footer>
      </>
      )}

      {adminOpen && (
        <div className="admin-overlay" role="dialog" aria-modal="true" aria-labelledby="admin-title">
          <div className="admin-panel">
            <div className="admin-header">
              <div><p className="section-kicker">Espace privé</p><h2 id="admin-title">{sessionEmail ? 'Gérer le portfolio' : 'Connexion Admin'}</h2></div>
              <button className="close-button" onClick={() => setAdminOpen(false)} aria-label="Fermer"><X size={20} /></button>
            </div>
            {!sessionEmail ? (
              <form onSubmit={handleLogin} className="admin-login-form">
                <div className="admin-status"><span className="status-dot" /> Accès réservé au propriétaire du portfolio</div>
                <label>Adresse e-mail<input type="email" value={adminEmail} onChange={event => setAdminEmail(event.target.value)} required autoComplete="email" /></label>
                <label>Mot de passe<input type="password" value={adminPassword} onChange={event => setAdminPassword(event.target.value)} required autoComplete="current-password" /></label>
                {authError && <p className="admin-error" role="alert">{authError}</p>}
                <button className="button button-dark admin-save" disabled={authLoading}>{authLoading ? 'Connexion en cours…' : 'Se connecter'}</button>
              </form>
            ) : (
              <AdminPanel
                name={name}
                setName={setName}
                professionalTitle={professionalTitle}
                setProfessionalTitle={setProfessionalTitle}
                tagline={tagline}
                setTagline={setTagline}
                about={about}
                setAbout={setAbout}
                heroImage={heroImage}
                setHeroImage={setHeroImage}
                contactEmail={contactEmail}
                setContactEmail={setContactEmail}
                phone={phone}
                setPhone={setPhone}
                address={address}
                setAddress={setAddress}
                linkedinUrl={linkedinUrl}
                setLinkedinUrl={setLinkedinUrl}
                githubUrl={githubUrl}
                setGithubUrl={setGithubUrl}
                bodyFont={bodyFont}
                setBodyFont={setBodyFont}
                headingFont={headingFont}
                setHeadingFont={setHeadingFont}
                skills={skills}
                setSkills={setSkills}
                experiences={experiences}
                setExperiences={setExperiences}
                projects={projects}
                setProjects={setProjects}
                employmentStatus={employmentStatus}
                setEmploymentStatus={setEmploymentStatus}
                maintenanceMode={maintenanceMode}
                setMaintenanceMode={setMaintenanceMode}
                resources={resources}
                setResources={setResources}
                certifications={certifications}
                setCertifications={setCertifications}
                onSave={() => void saveChanges()}
                onLogout={() => void handleLogout()}
                saving={saving}
                saved={saved}
                error={authError}
              />
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default App
