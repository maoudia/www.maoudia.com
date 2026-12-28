// The machines that check a transaction, and how the news travels between them.
interface Machine {
  x: number
  y: number
  near: number[]
}
/** The same network for everyone: each machine knows its closest neighbours. */
export function createNetwork(count = 34): Machine[] {
  const machines: Machine[] = Array.from({ length: count }, (_, i) => {
    const turn = i * 2.39996
    const far = Math.sqrt((i + 0.5) / count)
    return { x: 300 + Math.cos(turn) * far * 270, y: 170 + Math.sin(turn) * far * 145, near: [] }
  })
  machines.forEach((one, i) => {
    const closest = machines
      .map((other, j) => ({ j, far: Math.hypot(one.x - other.x, one.y - other.y) }))
      .filter(({ j }) => j !== i)
      .sort((a, b) => a.far - b.far)
      .slice(0, 3)
    for (const { j } of closest) {
      if (!one.near.includes(j)) one.near.push(j)
      if (!machines[j]!.near.includes(i)) machines[j]!.near.push(i)
    }
  })
  return machines
}
/** The machines a message reaches at each hop. */
export function spread(network: Machine[], from: number) {
  const seen = new Set([from])
  const hops = [[from]]
  for (let last = hops[0]!; last.length; last = hops.at(-1)!) {
    const next = [...new Set(last.flatMap((i) => network[i]!.near))].filter((i) => !seen.has(i))
    next.forEach((i) => seen.add(i))
    hops.push(next)
  }
  return hops.slice(0, -1)
}
