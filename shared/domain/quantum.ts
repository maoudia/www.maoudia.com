/** When a secret stops being one. All in years, from `now`. Mosca's rule: what is encrypted until the move is done has to stay secret after it. */
export function secretsAtRisk({
  keep,
  move,
  quantum,
  now,
}: {
  keep: number
  move: number
  quantum: number
  now: number
}) {
  const moved = now + move
  const until = moved + keep
  return { moved, until, exposed: Math.max(0, until - quantum), start: quantum - keep - move }
}
