// The words of the factory game. Kept apart, so that only the game loads them.
const en = {
  title: 'The factory', ask: 'Bring a need, leave with an app', text: 'A software factory for software. You choose what to build, answer one question, and decide if it ships. The line does the rest.', journal: 'What happens on the line',
  vague: 'An agent found one point that is not clear', yours: 'The line stops here, until a person decides', review: 'Try it. Does it do what you asked?', reviewText: 'The checks are green, but they only know the specification. You know what you really wanted.', approve: 'Ship it', change: 'Ask for a calmer colour',
  live: 'It is live, and it is yours to use', liveText: 'It behaves the way you chose in the specification. In a real factory, what users say becomes the next need.', another: 'Build another one', more: 'How a real one works',
  steps: [
    { icon: 'i-lucide-message-circle', name: 'Need', who: 'People', text: 'Somebody has a problem worth solving.' },
    { icon: 'i-lucide-file-text', name: 'Spec', who: 'People and agents', text: 'The agent reads the need and looks for what is missing.' },
    { icon: 'i-lucide-bot', name: 'Build', who: 'Agents', text: 'Agents assemble the app from the specification.' },
    { icon: 'i-lucide-flask-conical', name: 'Tests', who: 'The pipeline', text: 'Every sentence of the specification is tried for real.' },
    { icon: 'i-lucide-shield-check', name: 'Security', who: 'The pipeline', text: 'Secrets, dependencies and access rights are checked.' },
    { icon: 'i-lucide-user-round-check', name: 'Review', who: 'A person', text: 'Nothing goes out without a decision.' },
    { icon: 'i-lucide-rocket', name: 'Release', who: 'The pipeline', text: 'Online, with a way back if something goes wrong.' },
  ],
  needs: [
    { id: 'split', icon: 'i-lucide-receipt', name: 'Split a bill', need: 'We are three, the bill is not a round number.', question: 'Who pays the cents that are left?', options: ['The first person', 'Round up, the rest is a tip'], fault: 'Test failed: €50.00 for 3 people gives €49.98. Two cents are lost.' },
    { id: 'breathe', icon: 'i-lucide-wind', name: 'Breathe', need: 'I want one calm minute before a meeting.', question: 'How long should breathing out last?', options: ['4 seconds, like breathing in', '6 seconds, slower'], fault: 'Test failed: after “Stop”, the circle keeps moving.' },
    { id: 'pick', icon: 'i-lucide-shuffle', name: 'Who starts?', need: 'Nobody wants to speak first in our meeting.', question: 'Can the same person come out twice in a row?', options: ['Yes, chance decides', 'No, somebody else goes'], fault: 'Test failed: with only one name, the draw never ends.' },
  ],
  said: { reads: 'I read the need. One point is open: I ask before I guess.', builds: 'The specification is clear. We build, with a test for each sentence.', fixes: 'I see it. Fixed, and the test stays for next time.', green: 'All tests pass.', safe: 'No secret in the code, no risky dependency.', asks: 'It works. I would like a calmer colour.', changes: 'New colour, same behaviour.', approves: 'Approved.' },
  apps: {
    split: { title: 'Split the bill', total: 'Total', people: 'People', first: (sum: string) => `The first person pays ${sum}`, tip: (sum: string) => `${sum} left as a tip`, even: 'Everybody pays the same' },
    breathe: { title: 'One calm minute', ready: 'Ready?', in: 'Breathe in', out: 'Breathe out', start: 'Start', stop: 'Stop' },
    pick: { title: 'Who starts?', who: 'Names', names: 'Ada, Grace, Linus, Margaret', go: 'Draw a name' },
  },
}
const fr: typeof en = {
  title: "L'usine", ask: 'Apportez un besoin, repartez avec une app', text: "Une usine à logiciels. Vous choisissez quoi construire, répondez à une question, et décidez si ça sort. La chaîne fait le reste.", journal: 'Ce qui se passe sur la chaîne',
  vague: "Un agent a trouvé un point qui n'est pas clair", yours: "La chaîne s'arrête ici, jusqu'à ce qu'une personne décide", review: 'Essayez. Est-ce bien ce que vous vouliez ?', reviewText: 'Les contrôles sont verts, mais ils ne connaissent que la spécification. Vous, vous savez ce que vous vouliez vraiment.', approve: 'Mettre en ligne', change: 'Demander une couleur plus calme',
  live: "C'est en ligne, et vous pouvez vous en servir", liveText: "L'app se comporte comme vous l'avez choisi dans la spécification. Dans une vraie usine, ce que disent les utilisateurs devient le besoin suivant.", another: 'En construire une autre', more: 'Comment tourne une vraie usine',
  steps: [
    { icon: 'i-lucide-message-circle', name: 'Besoin', who: 'Des personnes', text: "Quelqu'un a un problème qui mérite une solution." },
    { icon: 'i-lucide-file-text', name: 'Spec', who: 'Des personnes et des agents', text: "L'agent lit le besoin et cherche ce qui manque." },
    { icon: 'i-lucide-bot', name: 'Construction', who: 'Des agents', text: "Les agents assemblent l'app à partir de la spécification." },
    { icon: 'i-lucide-flask-conical', name: 'Tests', who: 'Le pipeline', text: 'Chaque phrase de la spécification est essayée pour de vrai.' },
    { icon: 'i-lucide-shield-check', name: 'Sécurité', who: 'Le pipeline', text: "Les secrets, les dépendances et les droits d'accès sont vérifiés." },
    { icon: 'i-lucide-user-round-check', name: 'Relecture', who: 'Une personne', text: 'Rien ne sort sans une décision.' },
    { icon: 'i-lucide-rocket', name: 'Livraison', who: 'Le pipeline', text: 'En ligne, avec un retour arrière si quelque chose tourne mal.' },
  ],
  needs: [
    { id: 'split', icon: 'i-lucide-receipt', name: "Partager l'addition", need: 'On est trois, et le compte ne tombe pas juste.', question: 'Qui paie les centimes qui restent ?', options: ['La première personne', "On arrondit, le reste en pourboire"], fault: 'Test en échec : 50,00 € pour 3 personnes donnent 49,98 €. Deux centimes sont perdus.' },
    { id: 'breathe', icon: 'i-lucide-wind', name: 'Respirer', need: 'Je veux une minute de calme avant une réunion.', question: "Combien de temps dure l'expiration ?", options: ["4 secondes, comme l'inspiration", '6 secondes, plus lente'], fault: 'Test en échec : après « Arrêter », le cercle bouge encore.' },
    { id: 'pick', icon: 'i-lucide-shuffle', name: 'Qui commence ?', need: 'Personne ne veut parler en premier dans nos réunions.', question: 'La même personne peut-elle sortir deux fois de suite ?', options: ['Oui, le hasard décide', "Non, quelqu'un d'autre y va"], fault: 'Test en échec : avec un seul prénom, le tirage ne finit jamais.' },
  ],
  said: { reads: "J'ai lu le besoin. Un point reste ouvert : je demande avant de deviner.", builds: 'La spécification est claire. On construit, avec un test pour chaque phrase.', fixes: "Je vois. C'est corrigé, et le test reste pour la prochaine fois.", green: 'Tous les tests passent.', safe: 'Aucun secret dans le code, aucune dépendance à risque.', asks: 'Ça marche. Je voudrais une couleur plus calme.', changes: 'Nouvelle couleur, même comportement.', approves: 'Accepté.' },
  apps: {
    split: { title: "Partager l'addition", total: 'Total', people: 'Personnes', first: (sum) => `La première personne paie ${sum}`, tip: (sum) => `${sum} de pourboire`, even: 'Tout le monde paie pareil' },
    breathe: { title: 'Une minute de calme', ready: 'Prêt ?', in: 'Inspirez', out: 'Expirez', start: 'Commencer', stop: 'Arrêter' },
    pick: { title: 'Qui commence ?', who: 'Prénoms', names: 'Ada, Grace, Linus, Margaret', go: 'Tirer un prénom' },
  },
}
export const factoryText = { en, fr }
