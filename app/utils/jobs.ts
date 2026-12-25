// Work from each role, with the four answers that decide how to do it today. Used by the factory.
const jobs: { role: string, en: string, fr: string, need: Need }[] = [
  { role: '1.nordnet', en: 'Connect a payment platform', fr: 'Brancher une plateforme de paiement', need: { clear: true, checkable: true, often: false, costly: true } },
  { role: '2.massa', en: 'Publish the API documentation at each version', fr: "Publier la documentation de l'API à chaque version", need: { clear: true, checkable: true, often: true, costly: false } },
  { role: '2.massa', en: 'Find the right words for a worried community', fr: 'Trouver les mots pour une communauté inquiète', need: { clear: false, checkable: false, often: false, costly: true } },
  { role: '3.retail', en: 'Update the libraries of every service', fr: 'Mettre à jour les bibliothèques de tous les services', need: { clear: true, checkable: true, often: true, costly: false } },
  { role: '3.retail', en: 'Restructure a critical module', fr: 'Restructurer un module critique', need: { clear: true, checkable: true, often: false, costly: true } },
  { role: '4.tech-lead', en: 'Agree with the business on what a good price is', fr: "S'accorder avec le métier sur ce qu'est un bon prix", need: { clear: false, checkable: true, often: false, costly: true } },
  { role: '4.tech-lead', en: 'Explore a new kind of chart for decisions', fr: 'Explorer un nouveau graphique pour décider', need: { clear: false, checkable: true, often: false, costly: false } },
  { role: '5.retroboard', en: 'Add a theme to the board', fr: 'Ajouter un thème au tableau', need: { clear: true, checkable: true, often: true, costly: false } },
]
export const factoryJobs = (lang: Lang) => jobs.map((job) => ({ role: job.role, name: job[lang], need: job.need, ...assessNeed(job.need) }))
