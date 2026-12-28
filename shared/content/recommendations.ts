// What people wrote about Moncef AOUDIA on LinkedIn, word for word, in the language they wrote it. Never edit a quote.
import { site, type Lang } from '../kernel/site.ts'

export const recommendationsSource = `${site.linkedin}/details/recommendations/`

type Both = Record<Lang, string>
interface Recommendation {
  name: string
  /** What they say they do, as their profile gives it. */
  role: string
  /** Year and month. */
  date: string
  /** How they worked together. */
  link: Both
  lang: Lang
  text: string
  /** Written as a file: its lines and spaces count. */
  code?: boolean
}
const sameTeam = { en: 'Worked in the same team', fr: 'Dans la même équipe' }
const otherTeams = { en: 'Worked together, in different teams', fr: 'Ensemble, dans des équipes différentes' }

export const recommendations: Recommendation[] = [
  {
    name: 'Soufiane Berrachdi',
    role: 'Senior software engineer',
    date: '2025-11',
    link: sameTeam,
    lang: 'fr',
    text: `Je recommande vivement Moncef, avec qui j’ai travaillé lors de ma dernière mission. Ingénieur rigoureux, perfectionniste et excellent coéquipier, il maîtrise parfaitement Java, Spring, Quarkus et PostgreSQL.
Il se démarque par sa capacité à proposer des sujets pertinents pour améliorer la qualité du code et optimiser le quotidien de l’équipe. Un collaborateur fiable et force de proposition avec qui je serais ravi de retravailler.`,
  },
  {
    name: 'Sébastien Minne',
    role: 'Architecte Solutions Cloud (Azure/GCP)',
    date: '2024-02',
    link: {
      en: 'Senior to Moncef, not the direct manager',
      fr: 'Au-dessus de Moncef, sans être son responsable direct',
    },
    lang: 'en',
    text: `I had the pleasure of working closely with Moncef and am delighted to recommend him wholeheartedly. Moncef not only possesses exceptional technical skills but also embodies a true team spirit. His collaborative approach fosters a positive team environment, and he consistently contributes to rich and productive conversations. Moncef's ability to engage in insightful discussions adds significant value to the team's dynamics. With his combination of technical expertise, commitment to continuous improvement, and team-oriented mindset, Moncef is an outstanding professional and a true asset to any technical team.
I highly recommend Moncef.`,
  },
  {
    name: 'Aloulou Amine',
    role: 'Software Architect @ Valiuz',
    date: '2024-02',
    link: otherTeams,
    lang: 'fr',
    text: `Au delà de ses qualité humaines, Moncef à une sensibilité particulière pour le design des API bien réfléchis quelque soit en REST ou en GQL. C'étais toujours un plaisir d'utiliser ses services dans la couche d'aggregation, avec une gestion d'erreur millimétré qui reflete à la fois une maîtrise du domaine fonctionnel et aussi un respect des standards techniques dans la matière. Pour un front le niveau du détail compte beaucoup. Ravi d'avoir croisé ton chemin et au plaisir de te revoir.`,
  },
  {
    name: 'Fahd Boudali',
    role: 'Architecte Logiciel, IA générative et Cloud',
    date: '2024-02',
    link: sameTeam,
    lang: 'en',
    code: true,
    text: `apiVersion: recommendations.io/v1
kind: Recommendation
metadata:
  name: moncef-recommendation
  namespace: linkedin
spec:
  recommender:
    name: "Fahd BOUDALI"
    relationship: "Former Coworker and Close Friend"
    position: "Architect"
  recommendee:
    name: "Moncef"
    position: "Technical lead"
    skills:
      - technicalAcumen: "Exceptional technical acumen and work ethic"

      - passion: "Passion for diving deep into technical challenges and staying abreast of the latest industry trends"

      - learning: "Diligent reader and learner, excels in applying knowledge to achieve tangible results"

      - problemSolving: "Approaches complex problems with clarity and precision, leading to efficient and effective solutions"
  attributes:
      reliability: "Reliability and dedication making him an invaluable teammate"
      dedication: "Beyond professional capabilities, made him a cherished friend"
  endorsement: "Moncef’s blend of technical expertise, commitment to excellence, and collaborative spirit truly sets him apart. Wholeheartedly recommended as a remarkable professional and individual."`,
  },
]
