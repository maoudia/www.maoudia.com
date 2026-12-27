/** The rules of the small apps of the factory. Amounts are in cents, so that nothing is lost. */
export function shareBill(total: number, people: number, option: number) {
  // Option 0: the first person pays the cents that are left. Option 1: everybody pays the next full euro, and the rest is a tip.
  if (option) {
    const each = Math.ceil(total / people / 100) * 100
    return { each, first: each, tip: each * people - total }
  }
  const each = Math.floor(total / people)
  return { each, first: total - each * (people - 1), tip: 0 }
}
/** Option 1 never picks the same person twice in a row, except when they are alone. */
export function drawName(names: string[], last: string, option: number, dice = Math.random()) {
  const able = option && names.length > 1 ? names.filter((name) => name !== last) : names
  return able[Math.floor(dice * able.length)]!
}
