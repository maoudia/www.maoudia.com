// A tree drawn with │ ├ └ in a code block, read back as folders and files. The Markdown stays the one that agents and GitHub read.
export interface TreeNode {
  name: string
  folder: boolean
  children: TreeNode[]
}

/** Nothing when the text is not a tree of files. */
export function readTree(code: string): TreeNode[] | undefined {
  const lines = code.split('\n').filter((line) => line.trim())
  if (lines.length < 3 || !lines.some((line) => /[├└]/.test(line))) return
  const top: TreeNode = { name: '', folder: true, children: [] }
  // `edge` is where the branch starts, `at` where the name starts. A line without a branch, as `tree /f` writes files, belongs to the last folder on its left.
  let open = [{ node: top, edge: -2, at: -2 }]
  for (const line of lines) {
    const [, before, name] = line.match(/^([\s│├└─|]*)(.*)$/) as unknown as [string, string, string]
    if (!name) continue
    const branch = before.search(/[├└]/)
    const at = before.length
    const leaf = branch < 0 && at > 0
    open = open.filter((one) => (leaf ? one.at < at : one.edge < (branch < 0 ? -1 : branch)))
    const node: TreeNode = {
      name: name.trim().replace(/(.)\/$/, '$1'),
      folder: name.trim().endsWith('/') || name.trim() === '.',
      children: [],
    }
    open.at(-1)!.node.children.push(node)
    open.at(-1)!.node.folder = true
    if (!leaf) open.push({ node, edge: branch < 0 ? -1 : branch, at })
  }
  // A folder that only holds another folder is read with it: com/maoudia/tutorial.
  const join = (node: TreeNode): TreeNode => {
    const only = node.children[0]
    return node.children.length === 1 && only!.folder && node.name
      ? join({ ...only!, name: `${node.name}/${only!.name}` })
      : { ...node, children: node.children.map(join) }
  }
  const list = top.children.map(join)
  return list.length === 1 && list[0]!.name === '.' ? list[0]!.children : list
}

const ICONS: [RegExp, string][] = [
  [/\.java$/, 'java'],
  [/\.kts?$/, 'kotlin'],
  [/\.rs$|^cargo\./i, 'rust'],
  [/\.tsx?$/, 'typescript'],
  [/\.py$/, 'python'],
  [/\.vue$/, 'vue'],
  [/\.tf$/, 'terraform'],
  [/\.proto$/, 'protobuf'],
  [/\.adoc$/, 'asciidoctor'],
  [/^pom\.xml$/, 'maven'],
  [/^(docker-)?compose\.ya?ml$|^dockerfile$/i, 'docker'],
  [/^\.git/, 'git'],
]
/** The logo of a kind of file, or a plain drawing. */
export function fileIcon(name: string) {
  const logo = ICONS.find(([kind]) => kind.test(name))?.[1]
  return logo
    ? { logo: `/images/logos/${logo}.svg` }
    : {
        icon: /\.(nd)?json$/.test(name)
          ? 'i-lucide-file-braces'
          : /\.(ya?ml|toml|properties|conf)$/.test(name)
            ? 'i-lucide-file-cog'
            : 'i-lucide-file-text',
      }
}
