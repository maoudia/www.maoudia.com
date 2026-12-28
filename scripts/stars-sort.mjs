// Finds the shelf of a new project (shared/domain/star-themes.ts). It follows the words of each subject, and the projects of the list it looks like. The list was read by a person, so a project that is on a shelf stays there.
/** The words that point to a subject, as whole words. The longest expressions say the most. */
const WORDS = {
  'agent-coding': 'coding agents?|claude code|codex|copilot|ai coding|vibe coding|agentic coding|opencode',
  'agent-mcp': 'mcp|mcp servers?|model context protocol',
  'agent-frameworks': 'agents|ai agents?|agentic|multi agent|agent framework|agent orchestration|a2a',
  'agent-skills': 'skills|agent skills|prompts?|system prompts?|spec driven|openspec|agents md',
  'ai-local': 'ollama|llama cpp|gguf|local llm|local ai|mlx|vllm|llm inference|run llms?|quantization',
  'ai-chat': 'chatgpt|chatbot|chat ui|ai assistant',
  'ai-rag':
    'rag|langchain|langchain4j|llm|llms|openai|embeddings?|vector search|vector database|semantic search|llmops',
  'ai-media':
    'stable diffusion|text to speech|speech recognition|speech to text|whisper|tts|image generation|video generation|ocr|computer vision|face recognition|asr|voice',
  'ai-ml':
    'machine learning|deep learning|tensorflow|pytorch|neural networks?|keras|data science|jupyter|numpy|reinforcement learning',
  'ai-models': 'gemma|foundation models?|pretrained|language models?|diffusion model|weights',
  'data-sql':
    'postgresql|postgres|mysql|mariadb|sqlite|sql database|relational database|distributed sql|oltp|duckdb|clickhouse',
  'data-nosql':
    'redis|mongodb|cassandra|nosql|key value|kv store|cache|caching|memcached|rocksdb|object storage|s3|graph database|neo4j|time series database|embedded database|etcd|dynamodb',
  'data-messaging':
    'kafka|rabbitmq|message queue|messaging|message broker|mqtt broker|pulsar|nats|event streaming|cdc|change data capture|kafka streams|kafka connect|jms|activemq|amqp|pubsub',
  'data-search': 'elasticsearch|search engine|full text search|lucene|opensearch|solr|tantivy|kibana|fulltext',
  'data-analytics':
    'spark|flink|big data|etl|data pipelines?|analytics|bi|business intelligence|data engineering|hadoop|airflow|parquet|dataframe|data warehouse|stream processing|crawler|scraping|web scraping|scraper|data catalog|data lake|olap',
  'data-access':
    'orm|jdbc|sql builder|migrations?|database migrations?|hibernate|jpa|jooq|mybatis|r2dbc|connection pool|schema migration|sql client|database client|spring data|query builder|database management|flyway|liquibase|sql parser',
  'api-graphql': 'graphql|graphql java|graphql server|graphql client|apollo|relay|graphql schema|graphql federation',
  'api-grpc': 'grpc|protobuf|protocol buffers|rpc|thrift|json rpc|avro|protoc|grpc web',
  'api-rest':
    'openapi|openapi3|swagger|rest api|rest|restful|api documentation|json api|asyncapi|raml|jsonschema|json schema|hateoas|api design|swagger ui',
  'api-clients': 'api client|api testing|postman|mock server|api mocking|wiremock|http client gui|fake api|rest client',
  'api-gateways':
    'api gateway|reverse proxy|load balancer|proxy|http proxy|nginx|envoy|haproxy|gateway|ingress|socks5|proxy server',
  'api-http':
    'http client|http server|http2|http3|quic|websockets?|dns|tcp|udp|networking|network|webhooks?|p2p|libp2p|webrtc|curl|url|sse|bandwidth|ssh',
  'cloud-kubernetes':
    'kubernetes|k8s|helm|helm charts?|kubectl|kubernetes operator|operator|istio|service mesh|gitops|argocd|openshift|kustomize|k3s|crd|kubernetes cluster',
  'cloud-containers':
    'docker|containers?|docker compose|docker image|dockerfile|podman|oci|containerd|docker images?|docker container|container image|virtual machines?|virtualization|kvm|qemu|hypervisor|vagrant',
  'cloud-ci':
    'ci|cd|github actions?|github action|jenkins|continuous integration|continuous delivery|continuous deployment|gitlab|gitlab ci|travis ci|circleci|semver|semantic release|changelog|release automation|build automation|deployment automation|dependabot|actions',
  'cloud-iac':
    'terraform|ansible|infrastructure as code|iac|pulumi|packer|ansible role|puppet|chef|opentofu|cloudformation|provisioning|configuration management|terraform provider',
  'cloud-observability':
    'monitoring|observability|prometheus|grafana|tracing|opentelemetry|logging|logs?|metrics|apm|distributed tracing|jaeger|zipkin|alerting|influxdb|statsd|log management|logback|log4j|slf4j|uptime|status page|datadog|elk|fluentd|telemetry|logger|structured logging',
  'cloud-platforms':
    'aws|gcp|google cloud|azure|serverless|lambda|aws lambda|paas|faas|cloud native|cloudflare|heroku|cloudflare workers|cloud foundry|deploy|hosting|feature flags?|feature toggles?|google cloud platform|chaos engineering|s3 bucket',
  'sec-identity':
    'oauth2?|oidc|openid connect|sso|saml|authentication|authorization|jwt|identity|keycloak|rbac|2fa|totp|webauthn|passkeys?|access control|auth|login|ldap|fido2|iam|single sign on',
  'sec-secrets':
    'password manager|passwords?|secrets?|secrets management|vault|credentials|password hashing|bcrypt|secret management|secret scanning',
  'sec-crypto':
    'cryptography|encryption|crypto library|tls|ssl|openssl|elliptic curves?|ed25519|zero knowledge|signature|hashing|pki|certificates?|x509|aes|zk snarks|rustls|end to end encryption|post quantum|letsencrypt|acme|bouncycastle|hash|steganography|pgp|gpg',
  'sec-scan':
    'pentesting|penetration testing|vulnerability|vulnerabilities|vulnerability scanner|security scanner|hacking|exploit|osint|malware|reverse engineering|security audit|security tools?|bug bounty|owasp|fuzzing|fuzzer|disassembler|decompiler|forensics|port scanner|infosec|sbom|security',
  'sec-network':
    'vpn|wireguard|tunnel|firewall|zero trust|tor|openvpn|tailscale|privacy|adblock|ad blocker|censorship|shadowsocks|anonymity|mesh vpn|dns over https',
  'jvm-spring':
    'spring|spring boot|spring cloud|spring framework|spring boot starter|spring security|spring mvc|springboot|webflux|spring webflux|spring batch|starter',
  'jvm-frameworks':
    'quarkus|quarkus extension|micronaut|vert x|vertx|dropwizard|jakarta ee|java ee|microprofile|jax rs|java framework|jhipster|osgi|payara|wildfly|tomcat|jetty|undertow|javalin|servlet',
  'jvm-kotlin':
    'kotlin|kotlin library|kotlin multiplatform|kotlin native|kotlin dsl|kotlin js|kotlin coroutines|arrow kt|ksp|compose multiplatform',
  'jvm-async':
    'reactive streams|rxjava|reactor|rxjava2|reactive|coroutines|akka|actor model|disruptor|project loom|virtual threads|reactive programming|project reactor|rx|mutiny|scheduler|quartz|loom|actors',
  'jvm-libraries':
    'java library|java 8|jackson|json parser|bean mapping|annotation processor|dependency injection|di|java agent|excel|apache poi|java bean validation|rule engine|rules engine|java utility|state machine|expression language|bytecode|guice|javafx|swing|code generation|gson|object mapper|validation|money|datetime|commons|collections',
  'jvm-build':
    'maven|maven plugin|gradle|gradle plugin|jvm|openjdk|graalvm|jdk|garbage collector|java agent profiler|bazel|native image|class files|jmx|jshell|jar|heap dump|build tool|java compiler|garbage collection|jenv|sdkman',
  'rust-language':
    'learn rust|rust book|rust tutorial|rustlang|rust programming|rust language|rust by example|rust course|rust exercises|rfcs?|rust patterns',
  'rust-web':
    'tokio|async runtime|axum|actix|actix web|web framework rust|rust web|tower|futures|async rust|warp|hyper|rocket|async await|leptos|yew|async',
  'rust-crates':
    'crate|rust library|serde|macros|procedural macros?|derive macro|proc macro|no std|error handling|iterator|command line arguments parser|allocator|ffi|data structures|bindings|simd|concurrency|lock free|derive|parser combinators|collection|bitflags|arena|serialization',
  'rust-cargo':
    'cargo|cargo subcommand|cargo plugin|rust analyzer|clippy|rustfmt|cargo extension|rustup|rustc|rustdoc|miri|crates io|cross compile|docs rs',
  'rust-gui':
    'gui|wgpu|egui|bevy|game engine|gamedev|opengl|vulkan|ecs|rendering|renderer|ray tracing|raytracing|gui framework|immediate mode|graphics|gpu|windowing|gtk|skia|2d|ratatui',
  'rust-systems':
    'embedded rust|kernel module|bare metal|syscalls?|ebpf|bpf|libc|epoll|io uring|unix|rtos|winapi|usb|posix|cortex m|avr|embedded hal|stm32|drivers?',
  'web-frameworks':
    'react|vue|angular|svelte|nuxt|next js|nextjs|web framework|ssr|vuejs|reactjs|express|nestjs|nodejs framework|state management|redux|vue3|astro|django|flask|rails|laravel|solidjs|preact|htmx|router|mvc|web components|signals',
  'web-components':
    'ui components?|components|component library|design system|material design|tailwind|tailwindcss|css|css framework|bootstrap|icons?|fonts?|scss|sass|forms|datepicker|ui kit|storybook|figma|shadcn|ui library|theme|color|table|datagrid|animation css|typography|rich text editor|wysiwyg|editor component|drag and drop',
  'web-tooling':
    'typescript|webpack|bundler|vite|babel|npm|npm package|es6|javascript library|rollup|esbuild|monorepo|yarn|pnpm|package manager|minifier|eslint config|nodejs|node js|browser extension|chrome extension|promises?|jquery|firefox extension|lodash|web workers?|userscript|bookmarklet',
  'web-graphics':
    'webgl|threejs|three js|charts?|charting|d3|canvas|svg|visualization|data visualization|animations?|3d|webgpu|svg animation|maps|leaflet|particles|plotting|graph visualization|konva|creative coding|video|diagramming library',
  'web-sites':
    'cms|headless cms|blog|static site generator|website|wordpress|ghost|jekyll|hugo|hugo theme|portfolio|landing page|ecommerce|e commerce|forum|comments|seo|rss feed|personal website|webmention|web app|gatsby|github pages|jamstack|markdown blog',
  'web-desktop':
    'electron|tauri|webview|desktop app|desktop application|pwa|cross platform desktop|chromium|browser engine',
  'mobile-android':
    'android library|android sdk|jetpack|android architecture|dagger|dagger2|android development|retrofit|okhttp|image loading|bluetooth|permissions|android utils|android studio|android',
  'mobile-ui':
    'recyclerview|android ui|material|android view|jetpack compose|custom view|imageview|textview|viewpager|android animation|android widget|floating action button|navigation drawer|bottomsheet|shimmer|progressbar|listview|edittext|toolbar|fragment|splash|android layout',
  'mobile-apps':
    'android app|android application|f droid|fdroid|launcher|material you|android client|ios app|wear os|mobile app',
  'mobile-ios': 'ios|swift|swiftui|uikit|objective c|cocoapods|xcode|iphone|swift package|carthage|ipados|watchos',
  'mobile-cross':
    'flutter|dart|react native|cross platform mobile|ionic|cordova|capacitor|flutter package|expo|flutter widgets?|xamarin|kmm',
  'mobile-tools':
    'adb|apk|scrcpy|apktool|android emulator|xposed|magisk|root|smali|android debug|mobile testing|dex|fastboot|crash reporting|app store|google play|proguard|gradle android|emulator android|hot reload',
  'quality-tests':
    'testing|unit testing|test automation|junit|junit5|mocking|mockito|selenium|assertions?|testcontainers|end to end testing|e2e|bdd|cucumber|integration testing|testing tools?|test framework|testing framework|test data|contract testing|mutation testing|snapshot testing|property based testing|faker|tests?|tdd|pact|kotest|spock',
  'quality-load':
    'benchmark|benchmarks?|load testing|performance testing|jmeter|gatling|stress testing|profiler|profiling|performance|jmh|k6|flamegraph|load generator|benchmarking|microbenchmarks|memory leak',
  'quality-lint':
    'linter|static analysis|code quality|lint|code formatter|formatter|checkstyle|sonarqube|code review|eslint|pmd|static code analysis|code style|spotbugs|detekt|ktlint|code coverage|sast|pre commit hook|code analysis|refactoring|findbugs|errorprone|nullness',
  'quality-architecture':
    'architecture|clean architecture|hexagonal architecture|ddd|domain driven design|cqrs|event sourcing|microservices?|design patterns?|system design|event driven|modular monolith|adr|clean code|software architecture|c4|archunit|microservices architecture|solid|jmolecules|saga|architecture diagrams|event driven architecture|axon',
  'quality-resilience':
    'circuit breaker|resilience|workflow engine|rate limiting|rate limiter|fault tolerance|temporal|bpmn|saga pattern|durable execution|retry|workflow|chaos monkey|orchestration|distributed systems|raft|consensus algorithm|distributed lock|camunda|resilience4j|job scheduler|job queue|background jobs|task queue|bulkhead|paxos',
  'tool-terminal':
    'terminal|shell|zsh|bash|fish|terminal emulator|prompt|tmux|shell script|oh my zsh|zsh plugin|dotfiles|powershell|tui|console|terminal based|ansi|terminal ui|shell prompt|iterm2|fish shell|ncurses|readline',
  'tool-cli':
    'cli|command line|command line tool|command line interface|grep|find|disk usage|file manager|rust cli|jq|file search|json processor|htop|ls|cat|task runner|command line utility|process viewer|makefile|rename|fuzzy finder|utility|cli tool|diff|cli app|args|snippets',
  'tool-git':
    'git|github|git client|git hooks|github api|github cli|commit|version control|git extension|gitignore|git history|commits|pull requests?|commitizen|merge|conventional commits|git repository|vcs|blame|git log',
  'tool-editors':
    'vim|neovim|vscode|editor|ide|intellij|intellij plugin|vscode extension|text editor|code editor|emacs|jetbrains|lsp|language server|vim plugin|neovim plugin|sublime text|eclipse|jetbrains plugin|syntax highlighting|intellij idea|visual studio code|web ide|jupyterlab|color scheme|treesitter|atom|dracula',
  'tool-docs':
    'documentation|docs|documentation generator|diagrams?|markdown|pdf|asciidoc|asciidoctor|plantuml|latex|presentations?|javadoc|uml|slides|markdown editor|pandoc|epub|docs as code|documentation tool|pdf generation|sphinx|docbook|mermaid|screenshot|readme|wiki|code snippets|technical writing|sphinx extension|word|docx|flowchart|changelog generator|whiteboard',
  'tool-environments':
    'version manager|nix|nixos|devcontainer|development environment|homebrew|dev environments?|direnv|environment variables|dotenv|package management|nvm|pyenv|node version|devenv|remote development|cloud ide|localhost|bootstrap machine|setup|flake|homebrew tap',
  'app-selfhosted':
    'self hosted|selfhosted|homelab|self hosting|proxmox|nas|synology|dashboard selfhosted|file sharing|backup|file sync|sync|file server|cloud storage|rss|rss reader|bookmark manager|read later|webdav|homeserver|nextcloud|email server|mail server|torrent client|feed reader|url shortener|pastebin|raspberry pi server|start page|server management|unraid|inventory|backups|webmail',
  'app-home':
    'home assistant|home automation|iot|smart home|zigbee|esp32|esp8266|mqtt|raspberry pi|arduino|internet of things|homeassistant|homekit|hacs|sensors?|lorawan|3d printing|3d printer|knx|esphome|drone|z wave|tesla|robotics|robot|ros|wifi router|matter|solar|energy|tasmota',
  'app-media':
    'music|audio|video player|media server|photos?|photo gallery|youtube|ffmpeg|spotify|podcast|streaming server|video editor|image editor|media player|music player|video downloader|downloader|subtitles|hls|rtmp|screen recorder|plex|kodi|ebook|ebooks|mp3|gallery|synthesizer|dlna|video streaming|image processing|image viewer|gif|webcam|camera|recording|twitch|audio player',
  'app-work':
    'notes?|note taking|todo|kanban|productivity|office|project management|knowledge base|chat|team chat|collaboration|calendar|email|slack|time tracking|matrix|messenger|email client|video conferencing|spreadsheet|task management|telegram|discord|pomodoro|crm client|jira|xmpp|whatsapp|zettelkasten|personal knowledge|email marketing|bookmarks|translation|translate|reader|dictionary|spell checker',
  'app-desktop':
    'macos|windows|linux|menubar|menu bar|window manager|mac app|macos app|gnome|kde|tiling window manager|windows 10|windows 11|keyboard|remote desktop|desktop environment|clipboard|wayland|mouse|customization|keyboard layout|hammerspoon|launcher macos|tweaks|system tray|touchpad|statusbar|x11|debloat|installer|linux distribution|ubuntu|wallpaper|hotkeys|autohotkey|screen sharing|disk cleaner|taskbar|bluetooth keyboard|sway wm|i3|archlinux|keybindings|rofi|usb boot|fan control|displays?',
  'app-games':
    'games?|emulator|emulation|minecraft|game boy|gameboy|nes|playstation|nintendo|chess|steam|doom|retro|gaming|unity|unity3d|godot|game development|snes|nintendo switch|wine|roguelike|tetris|switch|arcade|pokemon|flight simulator|simulator|simracing|puzzle',
  'app-business':
    'finance|accounting|erp|crm|invoicing|trading platform|payments?|personal finance|billing|stock market|invoice|budgeting|hr|low code|no code|automation platform|business|marketing|e signature|stocks|stripe|banking|fintech|survey|booking|expenses|quantitative finance|ledger|fiscal|legal|government|gouv|covid 19|open data|internal tools',
  'chain-ethereum':
    'ethereum|solidity|smart contracts?|evm|web3j|erc20|erc 20|dapp|dapps|vyper|hardhat|web3js|foundry|ens|defi|nft|ethereum client|layer 2|web3',
  'chain-bitcoin': 'bitcoin|lightning network|btc|bitcoin cash|lightning|bip39|satoshi|bitcoinj|litecoin|bitcoin core',
  'chain-nodes':
    'blockchain|substrate|polkadot|cosmos|tezos|solana|near|consensus|hyperledger|cardano|monero|ripple|distributed ledger|massa|aptos|move|blockchain platform|avalanche|filecoin|zcash|stellar|starknet|cairo|zero knowledge proofs|sui|corda|tendermint|hyperledger fabric|eosio|iota|dag|hedera|parachain',
  'chain-tools':
    'wallet|cryptocurrency|crypto wallet|trading|trading bot|exchange|binance|crypto trading|cryptocurrency exchange|coinbase|ledger wallet|hd wallet|block explorer|token|mining|miner|faucet|crypto exchange|coinmarketcap|arbitrage|airdrop|kraken',
  'sys-languages':
    'programming language|compiler|interpreter|language implementation|llvm|lisp|type system|functional language|virtual machine|scripting language|esolang|jit|transpiler|clojure|haskell|elixir|zig|elm|assembly|erlang|static typing|jit compiler|brainfuck|ocaml|formal verification|theorem prover|lean|prolog|scheme|dsl|proof assistant|bytecode interpreter',
  'sys-os':
    'operating system|os|kernel|osdev|linux kernel|microkernel|firmware|bootloader|unikernel|uefi|x86|risc v|riscv|hobby os|filesystem|file system|fuse|bios|init system|systemd|openwrt|embedded linux|gpu drivers?|cpu|device drivers?|busybox',
  'sys-wasm': 'webassembly|wasm|wasi|wasm bindgen|webassembly runtime|wasm runtime|emscripten|wasm pack|wasmtime|wit',
  'sys-formats':
    'parser|algorithms?|data structures algorithms|json|yaml|xml|csv|toml|regex|serialization format|compression|msgpack|uuid|parsing|binary format|parser generator|base64|messagepack|zstd|cbor|antlr|grammar|regular expressions?|diff algorithm|crdt|bloom filter|unicode|zip|gzip|string matching|sorting|date|geohash|checksum|merkle tree|lexer|template engine|snowflake|ulid|probabilistic|json path|levenshtein|markdown parser|syntax tree|sudoku|qrcode|qr code|barcode',
  'sys-libraries':
    'python library|golang library|go library|python3|asyncio|pypi|pip|django|c library|cpp library|go package|ruby gem|php library|header only|python package|c plus plus|dotnet|c sharp|golang package|rubygem|composer|poetry|conda',
  'sys-science':
    'physics|math|mathematics|gis|openstreetmap|geospatial|astronomy|robot arm|simulation|fpga|hardware|electronics|satellite|bioinformatics|science|quantum computing|quantum|statistics|weather|scientific computing|routing engine|navigation|space|map|biology|verilog|signal processing|sdr|optimization|solver|geometry|computational|chemistry|earth|graph theory|medical|pcb|ham radio|flipper zero|numerical',
  'learn-lists':
    'awesome|awesome list|curated list|curated|resources|lists?|collection of links|collection of awesome|list of',
  'learn-courses':
    'tutorials?|course|courses|learning|workshop|exercises|bootcamp|training|kata|katas|koans|lessons?|learn to code|learning by doing|hands on|learn|education|advent of code|academy|lab|labs|curriculum|leetcode|codelab|challenges|mooc',
  'learn-books':
    'books?|guide|handbook|cheat ?sheets?|cheatsheet|best practices|style guide|guidelines|documentation book|ebook free|paper|papers|manifesto|essay|principles|specification|code of conduct|reference|tips|notes on|whitepaper|checklist|standards|playbook|articles?|methodology|faq|translation of',
  'learn-interviews':
    'interviews?|interview questions|interview preparation|career|resume|cv|hiring|jobs|coding interview|roadmap|remote work|salary|job search|quiz|algorithms interview|curriculum vitae',
  'learn-samples':
    'examples?|samples?|demo|sample app|sample code|reference application|example project|boilerplate|template|starter kit|quickstart|poc|proof of concept|petclinic|showcase|playground|scaffold|demo application|realworld|demo project|todo app|code samples|starter template|skeleton|seed|hello world|talks?|conference|archetype|presentation code|blog code|source code for',
}
const ids = Object.keys(WORDS)
const rules = ids.map(
  (id) =>
    new RegExp(
      `(?<![\\p{L}\\d])(?:${WORDS[id]
        .split('|')
        .sort((a, b) => b.length - a.length)
        .join('|')})(?![\\p{L}\\d])`,
      'gu',
    ),
)
const flat = (text) => text.toLowerCase().replace(/[-_./]+/g, ' ')
/** The words of a project, for the comparison with the sorted ones. */
const bag = ({ name, description, topics, language }) =>
  new Set([
    ...(flat(`${name} ${description}`).match(/[\p{L}\d+#]{3,}/gu) ?? []),
    ...topics.map((one) => `t:${one}`),
    `l:${language}`,
    `o:${name.split('/')[0].toLowerCase()}`,
  ])
/** The points of each subject for the words of a project. */
function wordScore({ name, description, topics }) {
  const title = flat(name.split('/')[1])
  const text = flat(description)
  const tags = topics.map(flat)
  const worth = (found) => 0.6 + 0.4 * found.split(' ').length
  const score = Object.fromEntries(ids.map((id) => [id, 0]))
  rules.forEach((rule, i) => {
    // The start of a description says what a project is, its end what it works with.
    for (const hit of text.matchAll(rule)) score[ids[i]] += worth(hit[0]) * (hit.index < 45 ? 1.3 : 0.8)
    for (const hit of title.matchAll(rule)) score[ids[i]] += worth(hit[0]) * 1.5
    for (const tag of tags) if (tag.match(rule)?.[0] === tag) score[ids[i]] += worth(tag) * 1.1
  })
  if (/^awesome\b|\bawesome list\b|\bcurated list\b/.test(`${title} ${text}`)) score['learn-lists'] += 6
  if (/\b(examples?|samples?|demo|tutorial|workshop|playground|kata)\b/.test(title))
    score[/tutorial|workshop|kata/.test(title) ? 'learn-courses' : 'learn-samples'] += 3
  return score
}

/** A word of the shelf of a language only counts for that language. */
function languageWeight(id, language) {
  if (id.startsWith('rust-') && language !== 'Rust') return 0.15
  if (id.startsWith('jvm-') && !['Java', 'Kotlin', 'Scala', 'Groovy'].includes(language)) return 0.3
  if (id.startsWith('mobile-') && ['Rust', 'Go', 'Python'].includes(language)) return 0.6
  return 1
}

/** The shelf of a project whose words say too little. */
const BY_LANGUAGE = {
  Rust: 'rust-crates',
  Java: 'jvm-libraries',
  Kotlin: 'jvm-kotlin',
  Scala: 'jvm-libraries',
  TypeScript: 'web-tooling',
  JavaScript: 'web-tooling',
  HTML: 'web-sites',
  CSS: 'web-components',
  Shell: 'tool-terminal',
  Swift: 'mobile-ios',
  'Objective-C': 'mobile-ios',
  C: 'sys-libraries',
  'C++': 'sys-libraries',
}

/** Compares projects by their words: a rare word they share says more than a common one. */
function likeness(all) {
  const bags = new Map(all.map((one) => [one.name, bag(one)]))
  const count = new Map()
  for (const words of bags.values()) for (const word of words) count.set(word, (count.get(word) ?? 0) + 1)
  const weight = (word) => Math.log(all.length / count.get(word)) ** 2 * (word.startsWith('l:') ? 0.5 : 1)
  const size = new Map(
    [...bags].map(([name, words]) => [name, Math.sqrt([...words].reduce((sum, word) => sum + weight(word), 0)) || 1]),
  )
  return (one, other) => {
    const own = bags.get(one.name) ?? bag(one)
    let sum = 0
    for (const word of bags.get(other.name)) if (own.has(word)) sum += weight(word)
    return sum / size.get(other.name) / (size.get(one.name) ?? 1)
  }
}

/** `sorted` gives the shelf of the projects that already have one: name, then subject. */
export function sorter(all, sorted = {}) {
  const like = likeness(all)
  const examples = all.filter((one) => sorted[one.name])
  return (one) => {
    if (sorted[one.name]) return sorted[one.name]
    const score = wordScore(one)
    const near = examples
      .filter((other) => other.name !== one.name)
      .map((other) => [sorted[other.name], like(one, other)])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
    for (const [id, close] of near) score[id] += close * 9
    for (const id of ids) score[id] *= languageWeight(id, one.language)
    const [best, most] = Object.entries(score).reduce((a, b) => (b[1] > a[1] ? b : a))
    return most > 0.9 ? best : (BY_LANGUAGE[one.language] ?? 'sys-libraries')
  }
}
