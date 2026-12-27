/** Public proofs, newest first. Each address is the official page of the certificate. */
const CREDLY = 'https://www.credly.com/badges/';
  const ACCREDIBLE = 'https://www.credential.net/'
export const certs: { name: string; by: string; logo: string; date: string; to: string }[] = [
  {
    name: 'Claude Code in Action',
    by: 'Anthropic',
    logo: '/images/logos/claude.svg',
    date: '2025-11-24',
    to: 'https://verify.skilljar.com/c/d2ca4vp58nnf',
  },
  {
    name: 'Getting Started with OpenTofu',
    by: 'The Linux Foundation',
    logo: '/images/certs/opentofu.webp',
    date: '2025-11-21',
    to: `${CREDLY}15fada3f-692d-4176-a630-df19a1b118bf`,
  },
  {
    name: 'Getting Started with OpenTelemetry',
    by: 'The Linux Foundation',
    logo: '/images/certs/opentelemetry.webp',
    date: '2025-11-20',
    to: `${CREDLY}44d290be-a0b8-4d27-8f1c-365034492288`,
  },
  {
    name: 'Introduction to GitOps',
    by: 'The Linux Foundation',
    logo: '/images/certs/gitops.webp',
    date: '2025-11-20',
    to: `${CREDLY}bc7663fc-ab04-4ddc-a1f9-c157cae8fef6`,
  },
  {
    name: 'Feature Flagging with OpenFeature',
    by: 'The Linux Foundation',
    logo: '/images/certs/openfeature.webp',
    date: '2025-11-16',
    to: `${CREDLY}9b8b5ba3-e403-4683-9ddc-e3b6989d3c7d`,
  },
  {
    name: 'OpenAPI Fundamentals',
    by: 'The Linux Foundation',
    logo: '/images/certs/openapi.webp',
    date: '2025-11-15',
    to: `${CREDLY}f26d5841-fb24-4a8b-812d-1a625df15a1a`,
  },
  {
    name: 'Event-native API Management Foundations',
    by: 'Gravitee',
    logo: '/images/certs/gravitee.webp',
    date: '2025-10-29',
    to: `${ACCREDIBLE}4400566e-0c6a-452d-8875-444f760bda25`,
  },
  {
    name: 'Liquibase Certified Practitioner',
    by: 'Liquibase',
    logo: '/images/logos/liquibase.svg',
    date: '2025-10-27',
    to: `${ACCREDIBLE}6e9dc3ad-886a-4a0f-b5e6-ac444d3598c3`,
  },
  {
    name: 'Graph Developer, Associate',
    by: 'Apollo GraphQL',
    logo: '/images/certs/apollo-graph.svg',
    date: '2025-10-26',
    to: 'https://www.apollographql.com/tutorials/certifications/50eaaf16-f78a-4695-8518-1e333f101080',
  },
  {
    name: 'Fundamentals of Liquibase',
    by: 'Liquibase',
    logo: '/images/logos/liquibase.svg',
    date: '2025-10-26',
    to: `${ACCREDIBLE}88586289-b18b-487d-9518-296d106f3c58`,
  },
  {
    name: 'Liquibase Pro Policy Checks',
    by: 'Liquibase',
    logo: '/images/logos/liquibase.svg',
    date: '2025-10-26',
    to: `${ACCREDIBLE}b027a596-fc8c-4703-921e-50cc28c26672`,
  },
  {
    name: 'API Orchestration, Associate',
    by: 'Apollo GraphQL',
    logo: '/images/certs/apollo-api.svg',
    date: '2025-10-25',
    to: 'https://www.apollographql.com/tutorials/certifications/80ed85ab-2447-4a6f-839e-2ca5141b8737',
  },
]
export const certsMarkdown = () =>
  certs.map((one) => `- [${one.name}](${one.to}), ${one.by}, ${one.date.slice(0, 7)}`).join('\n')
