import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from './lib/supabase'
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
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

type Project = {
  title: string
  category: string
  description: string
  tags: string[]
  accent: string
  number: string
  image: string
}

const initialProjects: Project[] = [
  { title: 'Accréditation Dakar 2026', category: 'Communication digitale', description: 'Une création visuelle institutionnelle pensée pour valoriser un événement sportif international et ses accès.', tags: ['Communication', 'Design graphique', 'Mise en page'], accent: 'project-coral', number: '01', image: '/assets/images/accreditation.jpg' },
  { title: 'Campagne Adidas', category: 'Design graphique', description: 'Une affiche promotionnelle dynamique autour d’une paire iconique, avec une direction artistique forte et lisible.', tags: ['Direction artistique', 'Affiche', 'Branding'], accent: 'project-sky', number: '02', image: '/assets/images/Adidas_Affiche.jpg' },
  { title: 'Affiche anniversaire', category: 'Création visuelle', description: 'Une composition élégante qui associe portrait, typographie et ambiance événementielle.', tags: ['Composition', 'Typographie', 'Social media'], accent: 'project-sand', number: '03', image: '/assets/images/Affiche_anniversaire.jpg' },
]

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
  const [tagline, setTagline] = useState('Je transforme les idées en contenus, expériences et projets digitaux utiles.')
  const [saved, setSaved] = useState(false)
  const [sessionEmail, setSessionEmail] = useState<string | null>(null)
  const [adminEmail, setAdminEmail] = useState('ibrahima.gueye.prof@gmail.com')
  const [adminPassword, setAdminPassword] = useState('')
  const [authError, setAuthError] = useState('')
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

    void supabase.from('portfolio_profile').select('display_name, tagline').maybeSingle().then(({ data }) => {
      if (!data) return
      setName(data.display_name)
      setTagline(data.tagline)
    })
  }, [])

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setAuthError('')
    setAuthLoading(true)

    if (!supabase) {
      setAuthError('La connexion sécurisée est momentanément indisponible.')
      setAuthLoading(false)
      return
    }

    const { error } = await supabase.auth.signInWithPassword({ email: adminEmail, password: adminPassword })
    if (error) setAuthError('Identifiants incorrects ou accès indisponible.')
    setAuthLoading(false)
  }

  const saveChanges = async () => {
    if (!supabase || !sessionEmail) {
      setAuthError('Connectez-vous pour enregistrer vos modifications.')
      return
    }

    const profile = {
      display_name: name,
      professional_title: 'Référent Digital',
      tagline,
      about: 'Je suis Ibrahima Gueye, étudiant en Licence 3 Communication digitale et futur Référent Digital.',
      email: 'ibrahima.gueye.prof@gmail.com',
      phone: '+221 70 840 08 24',
      address: 'Parcelles Assainies Unité 13',
    }
    const { data: existingProfile } = await supabase.from('portfolio_profile').select('id').maybeSingle()
    const result = existingProfile
      ? await supabase.from('portfolio_profile').update(profile).eq('id', existingProfile.id)
      : await supabase.from('portfolio_profile').insert(profile)

    if (result.error) {
      setAuthError('La sauvegarde n’a pas pu être effectuée. Réessayez.')
      return
    }

    setSaved(true)
    window.setTimeout(() => setSaved(false), 2200)
  }

  const handleLogout = async () => {
    if (supabase) await supabase.auth.signOut()
    setAdminOpen(false)
  }

  return (
    <div className="site-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Retour à l'accueil">
          <span className="brand-mark">IG</span>
          <span>Ibrahima Gueye</span>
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
            <div className="eyebrow"><span className="eyebrow-dot" /> Futur Référent Digital</div>
            <h1>La communication<br /><em>qui crée du lien.</em><br /><strong>Le digital qui avance.</strong></h1>
            <p className="hero-intro">{tagline}</p>
            <div className="hero-actions">
              <a className="button button-dark" href="#work">Découvrir mes projets <ArrowUpRight size={17} /></a>
              <a className="text-link" href="#contact">Parlons de votre projet <ChevronRight size={16} /></a>
            </div>
          </div>
          <div className="hero-art" aria-label="Création visuelle d'Ibrahima Gueye" role="img">
            <img className="hero-collage" src="/assets/images/accreditation.jpg" alt="Affiche d'accréditation Dakar 2026 créée par Ibrahima Gueye" />
            <div className="art-label">IG / 01</div>
            <div className="portrait-shape portrait-back" />
            <div className="portrait-shape portrait-body" />
            <div className="portrait-face"><span className="face-eye left" /><span className="face-eye right" /><span className="face-smile" /></div>
            <div className="portrait-hair" />
            <div className="art-stamp">Design<br /><span>with purpose</span></div>
            <div className="art-line" />
          </div>
          <div className="hero-side-note"><span>Scroll to explore</span><span className="side-line" /></div>
        </section>

        <section className="intro-band section-wrap" id="about">
          <p className="section-kicker">01 / À propos</p>
          <div className="intro-content">
            <h2>Je suis un créatif digital, <span>à la croisée de la communication et du numérique.</span></h2>
            <div className="intro-text"><p>Je suis Ibrahima Gueye, étudiant en Licence 3 Communication digitale et futur Référent Digital, actuellement en fin de formation à la Sonatel Academy. Passionné par le numérique, la communication et la création digitale, je m'intéresse au community management, au marketing digital, au design graphique, à l'UX/UI et à la gestion de projets digitaux.</p><a className="text-link" href="#contact">En savoir plus <ChevronRight size={16} /></a></div>
          </div>
        </section>

        <section className="skills section-wrap">
          <div className="section-heading"><p className="section-kicker">02 / Savoir-faire</p><p className="section-note">Ce que j’apporte à chaque projet</p></div>
          <div className="skills-grid">{skills.map(({ title, detail, icon: Icon }, index) => <article className="skill-card" key={title}><div className="skill-top"><span>0{index + 1}</span><Icon size={22} strokeWidth={1.5} /></div><h3>{title}</h3><p>{detail}</p></article>)}</div>
        </section>

        <section className="work section-wrap" id="work">
          <div className="section-heading"><div><p className="section-kicker">03 / Projets sélectionnés</p><h2>Quelques morceaux<br /><span>de mon terrain de jeu.</span></h2></div><a className="text-link desktop-link" href="#contact">Voir tous les projets <ArrowUpRight size={16} /></a></div>
          <div className="projects-grid">{projects.map((project, index) => <article className={`project-card ${index === 0 ? 'project-featured' : ''}`} key={project.title}><div className={`project-visual ${project.accent}`}><img src={project.image} alt={`Aperçu du projet ${project.title}`} /><span className="project-number">{project.number}</span><span className="project-view">Voir le projet <ArrowUpRight size={15} /></span></div><div className="project-info"><p className="project-category">{project.category}</p><h3>{project.title}</h3><p>{project.description}</p><div className="tag-list">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div></div></article>)}</div>
        </section>

        <section className="journey section-wrap" id="journey">
          <div className="journey-intro"><p className="section-kicker">04 / Parcours</p><h2>Apprendre,<br /><span>faire, recommencer.</span></h2><p>Chaque étape m’a appris à regarder un problème sous un nouvel angle. Aujourd’hui, je garde cette envie de progresser dans tout ce que je construis.</p></div>
          <div className="timeline"><div className="timeline-item"><span>2024 — aujourd’hui</span><div><h3>Sonatel Academy</h3><p>Formation Référent Digital · Communication digitale et création numérique</p></div></div><div className="timeline-item"><span>2023 — 2024</span><div><h3>Licence 3 Communication digitale</h3><p>Communication, médias numériques et stratégie de contenu</p></div></div><div className="timeline-item"><span>En parallèle</span><div><h3>Projets personnels</h3><p>Affiches, contenus sociaux, campagnes et expériences digitales</p></div></div></div>
        </section>

        <section className="contact section-wrap" id="contact"><div className="contact-card"><div><p className="section-kicker">05 / Contact</p><h2>Un projet en tête ?<br /><em>Écrivons la suite.</em></h2></div><div className="contact-actions"><p>Je suis toujours partant pour découvrir une idée, échanger autour d’un projet ou simplement dire bonjour.</p><a className="button button-lime" href="mailto:ibrahima.gueye.prof@gmail.com">ibrahima.gueye.prof@gmail.com <ArrowUpRight size={17} /></a><a className="contact-phone" href="tel:+221708400824">+221 70 840 08 24 · Parcelles Assainies Unité 13</a></div></div></section>
      </main>

      <footer className="footer section-wrap"><div className="footer-top"><div><a className="brand" href="#top"><span className="brand-mark">IG</span><span>Ibrahima Gueye</span></a><p className="footer-noor" style={{marginTop:'10px'}}>NOOR DIGITAL</p></div><p>Communication digitale &amp; création<br />Dakar, Sénégal</p><div className="socials"><a href="#contact" aria-label="LinkedIn"><Linkedin size={18} /></a><a href="#contact" aria-label="GitHub"><Github size={18} /></a><a href="mailto:ibrahima.gueye.prof@gmail.com" aria-label="Email"><Mail size={18} /></a></div></div><div className="footer-bottom"><span>© 2026 Ibrahima Gueye</span><span className="footer-noor">NOOR DIGITAL</span><a href="#top">Retour en haut ↑</a></div></footer>

      {adminOpen && <div className="admin-overlay" role="dialog" aria-modal="true" aria-labelledby="admin-title"><div className="admin-panel"><div className="admin-header"><div><p className="section-kicker">Espace privé</p><h2 id="admin-title">{sessionEmail ? 'Modifier le portfolio' : 'Connexion Admin'}</h2></div><button className="close-button" onClick={() => setAdminOpen(false)} aria-label="Fermer"><X size={20} /></button></div>{!sessionEmail ? <form onSubmit={handleLogin} className="admin-login-form"><div className="admin-status"><span className="status-dot" /> Accès réservé au propriétaire du portfolio</div><label>Adresse e-mail<input type="email" value={adminEmail} onChange={event => setAdminEmail(event.target.value)} required autoComplete="email" /></label><label>Mot de passe<input type="password" value={adminPassword} onChange={event => setAdminPassword(event.target.value)} required autoComplete="current-password" /></label>{authError && <p className="admin-error" role="alert">{authError}</p>}<button className="button button-dark admin-save" disabled={authLoading}>{authLoading ? 'Connexion en cours…' : 'Se connecter'}</button></form> : <><div className="admin-status"><span className="status-dot" /> Connecté · modifications sauvegardées dans Supabase</div><label>Nom affiché<input value={name} onChange={event => setName(event.target.value)} /></label><label>Phrase d'accroche<textarea value={tagline} onChange={event => setTagline(event.target.value)} rows={4} /></label><div className="admin-projects"><div className="admin-label">Projets publiés <span>{projects.length}</span></div>{projects.map(project => <div className="admin-project-row" key={project.title}><span className={`mini-dot ${project.accent}`} />{project.title}<button onClick={() => setProjects(current => current.filter(item => item.title !== project.title))} aria-label={`Supprimer ${project.title}`}><X size={15} /></button></div>)}<button className="add-project" onClick={() => setProjects(current => [...current, { title: 'Nouveau projet', category: 'À compléter', description: 'Ajoutez une description depuis votre espace Admin.', tags: ['Bientôt'], accent: 'project-sky', number: `0${current.length + 1}`, image: '/assets/images/Adidas_Affiche.jpg' }])}>+ Ajouter un projet</button></div>{authError && <p className="admin-error" role="alert">{authError}</p>}<button className="button button-dark admin-save" onClick={() => void saveChanges()}>{saved ? <><Check size={17} /> Modifications enregistrées</> : 'Enregistrer les modifications'}</button><button className="admin-logout" onClick={() => void handleLogout()}>Se déconnecter</button></>}</div></div>}
    </div>
  )
}

export default App
