// Two versions of the same code, compared token by token.
/** `lengths[i][j]` is the length of the longest list both versions share, in order, from token i and token j on. */
function sharedLengths(old: string[], now: string[]) {
  const lengths = Array.from({ length: old.length + 1 }, () => new Uint16Array(now.length + 1))
  for (let i = old.length - 1; i >= 0; i--)
    for (let j = now.length - 1; j >= 0; j--)
      lengths[i]![j] =
        old[i] === now[j] ? lengths[i + 1]![j + 1]! + 1 : Math.max(lengths[i + 1]![j]!, lengths[i]![j + 1]!)
  return lengths
}
/** For each token of the new version, its place in the old one, or -1 when it is new. */
export function matchTokens(old: string[], now: string[]) {
  const lengths = sharedLengths(old, now)
  let i = 0
  return now.map((token, j) => {
    while (i < old.length && old[i] !== token && lengths[i + 1]![j]! >= lengths[i]![j + 1]!) i++
    return i < old.length && old[i] === token ? i++ : -1
  })
}
