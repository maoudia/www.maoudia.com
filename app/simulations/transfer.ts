// One transfer, signed for real with the keys of the platform. Only the two addresses are made up.
const SIGNATURE = { name: 'ECDSA', hash: 'SHA-256' }
const KEY = { name: 'ECDSA', namedCurve: 'P-256' }
export const ALICE = 'AU12FAKE8vQm4aLiCe'
export const BOB = 'AU12FAKE3xRt9bOb'

const encode = (text: string) => new TextEncoder().encode(text)
const transferBytes = (amount: number) => encode(`${ALICE}>${BOB}:${amount}`)
const toHex = (data: ArrayBuffer) =>
  [...new Uint8Array(data)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
const fingerprint = async (data: Uint8Array<ArrayBuffer>) => toHex(await crypto.subtle.digest('SHA-256', data))

/** Alice signs one amount with a new key. `isValidFor` is what every machine asks before it passes the transfer on. */
export async function signTransfer(amount: number) {
  const { privateKey, publicKey } = await crypto.subtle.generateKey(KEY, false, ['sign', 'verify'])
  const signed = await crypto.subtle.sign(SIGNATURE, privateKey, transferBytes(amount))
  return {
    signature: toHex(signed),
    isValidFor: (claimed: number) => crypto.subtle.verify(SIGNATURE, publicKey, signed, transferBytes(claimed)),
  }
}
export const transferPrint = (amount: number) => fingerprint(transferBytes(amount))
/** A block holds the fingerprint of the one before, so nobody can change the past. */
export const nextBlockPrint = async (previous: string, transfer: string) =>
  (await fingerprint(encode(previous + transfer))).slice(0, 8)
