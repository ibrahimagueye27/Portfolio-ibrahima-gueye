export type FontFamily = 'Inter' | 'Poppins' | 'Montserrat' | 'Lato' | 'Playfair Display'

export type Project = {
  id?: string
  title: string
  category: string
  description: string
  tags: string[]
  accent: string
  number: string
  image: string
  mediaType: 'image' | 'video'
  published: boolean
}

export const initialProjects: Project[] = [
  { title: 'Badge d’accréditation', category: 'Communication événementielle', description: 'Conception d’un badge nominatif pour l’accréditation Dakar 2026.', tags: ['Dakar 2026', 'Accréditation', 'Design graphique'], accent: 'project-coral', number: '01', image: '/assets/images/badge-accreditation.jpg', mediaType: 'image', published: true },
  { title: 'Carte de visite', category: 'Identité visuelle', description: 'Création d’une carte de visite professionnelle pour Ibrahima Gueye.', tags: ['Print', 'Identité visuelle', 'Mise en page'], accent: 'project-sky', number: '02', image: '/assets/images/carte-visite.jpg', mediaType: 'image', published: true },
  { title: 'Kakémono — Dakar 2026', category: 'Communication événementielle', description: 'Maquette de kakémono pour les Jeux Olympiques de la Jeunesse Dakar 2026.', tags: ['Kakémono', 'Dakar 2026', 'Événementiel'], accent: 'project-sand', number: '03', image: '/assets/images/kakemono-mockup.jpg', mediaType: 'image', published: true },
  { title: 'Logo Binettah Company', category: 'Identité visuelle', description: 'Création du logo de Binettah Company.', tags: ['Logo', 'Branding', 'Identité visuelle'], accent: 'project-coral', number: '04', image: '/assets/images/logo-binettah-company.png', mediaType: 'image', published: true },
  { title: 'Ticket d’entrée — Dakar 2026', category: 'Communication événementielle', description: 'Maquette de ticket d’entrée pour les Jeux Olympiques de la Jeunesse Dakar 2026.', tags: ['Billetterie', 'Dakar 2026', 'Design graphique'], accent: 'project-sky', number: '05', image: '/assets/images/ticket-entree-mockup.jpg', mediaType: 'image', published: true },
  { title: 'Vidéo de réalisation', category: 'Vidéo', description: 'Présentation vidéo d’une réalisation.', tags: ['Vidéo', 'Montage'], accent: 'project-sand', number: '06', image: '/assets/videos/video-3.mov', mediaType: 'video', published: false },
]

export const fontFamilies: FontFamily[] = ['Inter', 'Poppins', 'Montserrat', 'Lato', 'Playfair Display']
