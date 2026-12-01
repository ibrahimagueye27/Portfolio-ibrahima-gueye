import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from './lib/supabase'
import AdminPanel from './AdminPanel'
import { initialProjects, type FontFamily, type Project } from './portfolio'
import {
  ArrowUpRight,
  BriefcaseBusiness,
  ChevronRight,
  Code2,
  ExternalLink,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  Menu,
  Pencil,
  Sparkles,
  X,
} from 'lucide-react'

const skills = [
  { title: 'Community management', detail: 'Contenus · animation · relation avec les communautés', icon: Sparkles },
  { title: 'Marketing digital', detail: 'Stratégie · visibilité · campagnes numériques', icon: Code2 },
  { title: 'Design & UX/UI', detail: 'Création graphique · parcours · expériences utiles', icon: BriefcaseBusiness },
]

function App() {
  const [projects, setProjects] = useState(initialProjects)
  const [adminOpen, setAdminOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [name, setName] = useState('Ibrahima Gueye')
  const [professionalTitle, setProfessionalTitle] = useState('Futur Référent Digital')
  const [tagline, setTagline] = useState('Je transforme les idées en contenus, expériences et projets digitaux utiles.')
  const [about, setAbout] = useState("Je suis Ibrahima Gueye, étudiant en Licence 3 Communication digitale et futur Référent Digital, actuellement en fin de formation à la Sonatel Academy. Passionné par le numérique, la communication et la création digitale, je m'intéresse au community management, au marketing digital, au design graphique, à l'UX/UI et à la gestion de projets digitaux.")
  const [heroImage, setHeroImage] = useState('/assets/images/accreditation.jpg')
  const [bodyFont, setBodyFont] = useState<FontFamily>('Inter')
  const [headingFont, setHeadingFont] = useState<FontFamily>('Poppins')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [authError, setAuthError] = useState('')
  const [sessionEmail, setSessionEmail] = useState<string | null>(null)
  const [adminEmail, setAdminEmail] = useState('ibrahima.gueye.prof@gmail.com')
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

    void supabase.from('portfolio_profile')
      .select('display_name, professional_title, tagline, about, photo_url, body_font, heading_font')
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
        setBodyFont(data.body_font || 'Inter')
        setHeadingFont(data.heading_font || 'Poppins')
      })
  }, [])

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
    } else if (data.user.email !== 'ibrahima.gueye.prof@gmail.com') {
      await supabase.auth.signOut()
      setAuthError('Ce compte n’est pas autorisé à administrer ce portfolio.')
    }
    setAuthLoading(false)
  }

  const saveChanges = async () => {
    if (!supabase || sessionEmail !== 'ibrahima.gueye.prof@gmail.com') {
      setAuthError('Connectez-vous pour enregistrer vos modifications.')
      return
    }

    const profile = {
      display_name: name,
      professional_title: professionalTitle,
      tagline,
      about,
      email: 'ibrahima.gueye.prof@gmail.com',
      phone: '+221 70 840 08 24',
      address: 'Parcelles Assainies Unité 13',
      photo_url: heroImage,
      body_font: bodyFont,
      heading_font: headingFont,
    }
    if (projects.some(project => !project.title.trim() || !project.category.trim() || !project.description.trim() || !project.image.trim())) {
      setAuthError('Chaque projet doit avoir un titre, une catégorie, une description et une image.')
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

      setProjects(savedProjects)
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

  return (
    <div className="site-shell" style={{ '--font-body': `'${bodyFont}'`, '--font-heading': `'${headingFont}'` } as React.CSSProperties}>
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
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
          <button className="admin-trigger" onClick={() => setAdminOpen(true)}><Pencil size={15} /> Admin</button>
        </nav>
      </header>

      <main id="top">
        <section className="hero section-wrap">
          <div className="hero-copy">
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
          <div className="skills-grid">{skills.map(({ title, detail, icon: Icon }, index) => <article className="skill-card" key={title}><div className="skill-top"><span>0{index + 1}</span><Icon size={22} strokeWidth={1.5} /></div><h3>{title}</h3><p>{detail}</p></article>)}</div>
        </section>

        <section className="work section-wrap" id="work">
          <div className="section-heading"><div><p className="section-kicker">03 / Projets sélectionnés</p><h2>Quelques morceaux<br /><span>de mon terrain de jeu.</span></h2></div><a className="text-link desktop-link" href="#contact">Voir tous les projets <ArrowUpRight size={16} /></a></div>
          <div className="projects-grid">{visibleProjects.map((project, index) => <article className={`project-card ${index === 0 ? 'project-featured' : ''}`} key={project.id ?? project.title}><div className={`project-visual ${project.accent}`}>{project.mediaType === 'video' ? <video controls playsInline preload="none" aria-label={`Vidéo du projet ${project.title}`}><source src={project.image} type="video/quicktime" />Votre navigateur ne peut pas lire cette vidéo. <a href={project.image}>Ouvrir ou télécharger la vidéo</a></video> : <img src={project.image} alt={`Aperçu du projet ${project.title}`} />}<span className="project-number">{project.number}</span>{project.mediaType !== 'video' && <span className="project-view">Voir le projet <ArrowUpRight size={15} /></span>}</div><div className="project-info"><p className="project-category">{project.category}</p><h3>{project.title}</h3><p>{project.description}</p><div className="tag-list">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div></div></article>)}</div>
        </section>

        <section className="journey section-wrap" id="journey">
          <div className="journey-intro"><p className="section-kicker">04 / Parcours</p><h2>Apprendre,<br /><span>faire, recommencer.</span></h2><p>Chaque étape m’a appris à regarder un problème sous un nouvel angle. Aujourd’hui, je garde cette envie de progresser dans tout ce que je construis.</p></div>
          <div className="timeline"><div className="timeline-item"><span>2024 — aujourd’hui</span><div><h3>Sonatel Academy</h3><p>Formation Référent Digital · Communication digitale et création numérique</p></div></div><div className="timeline-item"><span>2023 — 2024</span><div><h3>Licence 3 Communication digitale</h3><p>Communication, médias numériques et stratégie de contenu</p></div></div><div className="timeline-item"><span>En parallèle</span><div><h3>Projets personnels</h3><p>Affiches, contenus sociaux, campagnes et expériences digitales</p></div></div></div>
        </section>

        <section className="contact section-wrap" id="contact"><div className="contact-card"><div><p className="section-kicker">05 / Contact</p><h2>Un projet en tête ?<br /><em>Écrivons la suite.</em></h2></div><div className="contact-actions"><p>Je suis toujours partant pour découvrir une idée, échanger autour d’un projet ou simplement dire bonjour.</p><a className="button button-lime" href="mailto:ibrahima.gueye.prof@gmail.com">ibrahima.gueye.prof@gmail.com <ArrowUpRight size={17} /></a><a className="contact-phone" href="tel:+221708400824">+221 70 840 08 24 · Parcelles Assainies Unité 13</a></div></div></section>
      </main>

      <footer className="footer section-wrap"><div className="footer-top"><div><a className="brand" href="#top"><span className="brand-mark">IG</span><span>{name}</span></a><p className="footer-noor" style={{marginTop:'10px'}}>NOOR DIGITAL</p></div><p>Communication digitale &amp; création<br />Dakar, Sénégal</p><div className="socials"><a href="#contact" aria-label="LinkedIn"><Linkedin size={18} /></a><a href="#contact" aria-label="GitHub"><Github size={18} /></a><a href="mailto:ibrahima.gueye.prof@gmail.com" aria-label="Email"><Mail size={18} /></a></div></div><div className="footer-bottom"><span>© 2026 {name}</span><span className="footer-noor">NOOR DIGITAL</span><a href="#top">Retour en haut ↑</a></div></footer>

      {adminOpen && <div className="admin-overlay" role="dialog" aria-modal="true" aria-labelledby="admin-title"><div className="admin-panel"><div className="admin-header"><div><p className="section-kicker">Espace privé</p><h2 id="admin-title">{sessionEmail ? 'Gérer le portfolio' : 'Connexion Admin'}</h2></div><button className="close-button" onClick={() => setAdminOpen(false)} aria-label="Fermer"><X size={20} /></button></div>{!sessionEmail ? <form onSubmit={handleLogin} className="admin-login-form"><div className="admin-status"><span className="status-dot" /> Accès réservé au propriétaire du portfolio</div><label>Adresse e-mail<input type="email" value={adminEmail} onChange={event => setAdminEmail(event.target.value)} required autoComplete="email" /></label><label>Mot de passe<input type="password" value={adminPassword} onChange={event => setAdminPassword(event.target.value)} required autoComplete="current-password" /></label>{authError && <p className="admin-error" role="alert">{authError}</p>}<button className="button button-dark admin-save" disabled={authLoading}>{authLoading ? 'Connexion en cours…' : 'Se connecter'}</button></form> : <AdminPanel name={name} setName={setName} professionalTitle={professionalTitle} setProfessionalTitle={setProfessionalTitle} tagline={tagline} setTagline={setTagline} about={about} setAbout={setAbout} heroImage={heroImage} setHeroImage={setHeroImage} bodyFont={bodyFont} setBodyFont={setBodyFont} headingFont={headingFont} setHeadingFont={setHeadingFont} projects={projects} setProjects={setProjects} onSave={() => void saveChanges()} onLogout={() => void handleLogout()} saving={saving} saved={saved} error={authError} />}</div></div>}
    </div>
  )
}

export default App
