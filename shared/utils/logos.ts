// The product behind a name, for the radar and the diagrams. The files come from scripts/logo.mjs. The first match wins.
const LOGOS: [RegExp, string][] = [
  [/livebox/i, 'orange'], [/udm|unifi/i, 'unifi'], [/github actions/i, 'github-actions'], [/copilot app/i, 'copilot-app'], [/copilot/i, 'copilot'], [/claude code/i, 'claude-code'], [/pull request|github/i, 'github'], [/^git\b/i, 'git'], [/argo ?cd/i, 'argo-cd'], [/^(k3s|master node|worker \d)/i, 'k3s'],
  [/browser tests|navigateur|playwright/i, 'playwright'], [/unit tests|tests unitaires/i, 'vitest'], [/^(deploy|déploiement|déployer|mise en ligne)$|cloudflare/i, 'cloudflare-workers'],
  [/mcp/i, 'mcp'], [/promtail/i, 'loki'], [/uptime ?kuma/i, 'uptime-kuma'], [/durable|temporal/i, 'temporal'], [/^java\b(?!script)/i, 'java'], [/gitlab/i, 'gitlab'], [/webflux|reactor/i, 'webflux'], [/spring ?boot/i, 'spring-boot'], [/modulith/i, 'spring-modulith'], [/retroboard/i, 'retroboard'], [/^massa$/i, 'massa'], [/lmkit/i, 'lmkit'], [/vue\.js/i, 'vue'], [/google cloud/i, 'google-cloud'], [/pub\/sub/i, 'pubsub'],
  [/android studio/i, 'android-studio'], [/visual studio|vs ?code/i, 'vscode'], [/toolbox/i, 'jetbrains'], [/windows terminal/i, 'windows-terminal'], [/dell/i, 'dell'], [/macbook/i, 'apple'], [/elastic ?stack/i, 'elastic'], [/^diagrams\.net$/i, 'drawio'], [/^mise$/i, 'mise'], [/codex/i, 'openai'], [/three\.js/i, 'threejs'], [/deepin/i, 'deepin'],
  [/lm studio/i, 'lm-studio'], [/t3 code/i, 't3-code'], [/focus to-do/i, 'focus-to-do'], [/^domain\.com$/i, 'domain'],
  ...['bruno', 'heidisql', 'jmeter', 'mremoteng', 'nosqlbooster', 'octoperf', 'ollama', 'omlx', 'rainbow', 'unsloth', 'visualvm', 'angular', 'ansible', 'authentik', 'datadog', 'dell', 'elasticsearch', 'grafana', 'graphql', 'grpc', 'heimdall', 'helm', 'kafka', 'kotlin', 'kubernetes', 'lenovo', 'loki', 'longhorn', 'metallb', 'mongodb', 'mysql', 'nestjs', 'nextcloud', 'nuxt', 'opencode', 'photoprism', 'pi-hole', 'plex', 'portainer', 'postgresql', 'prometheus', 'proxmox', 'python', 'quarkus', 'rancher', 'redis', 'rocksdb', 'rust', 'spring', 'supabase', 'syncthing', 'terraform', 'traefik', 'truenas', 'typescript', 'vault', 'valkey', 'wireguard', 'activemq', 'algolia', 'camel', 'giscus', 'ubuntu', 'altair', 'apicurio', 'apollo', 'asciidoctor', 'brave', 'calibre', 'claude', 'consul', 'corsair', 'docker', 'filezilla', 'gemini', 'gitkraken', 'google', 'hugo', 'intellij', 'jira', 'joplin', 'keepassxc', 'kong', 'lighthouse', 'liquibase', 'logitech', 'maven', 'microcks', 'oneplus', 'openapi', 'openspec', 'opentelemetry', 'opentofu', 'postman', 'protobuf', 'samsung', 'sony', 'steelseries', 'wakatime', 'warp', 'zsh']
    .map((name): [RegExp, string] => [new RegExp(`\\b${name}\\b`, 'i'), name]),
]
export const logoOf = (name: string) => { const found = LOGOS.find(([pattern]) => pattern.test(name)); return found && `/images/logos/${found[1]}.svg` }

/** Mermaid source where each block named after a product shows its logo. The Markdown stays simple. */
export function withLogos(code: string) {
  if (!/^\s*(graph|flowchart)\b/.test(code)) return code
  const nodes = [...code.matchAll(/(?<![\w"])(\w+)(?:\[\(|\[)([^[\](){}"]+)\)?\]/g)].flatMap(([, id, label]) => { const logo = logoOf(label!); return logo ? [`  ${id}@{ img: "${logo}", label: "${label}", pos: "b", w: 60, h: 60, constraint: "on" }`] : [] })
  return [code.trimEnd(), ...nodes].join('\n')
}
