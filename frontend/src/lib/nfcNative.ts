// Couche d'abstraction NFC native (Capacitor).
// En app iOS/Android, utilise le plugin @capgo/capacitor-nfc (Core NFC côté iOS).
// En navigateur, ce module n'est pas utilisé (le hook bascule sur WebNFC via NDEFReader).
import type { ParsedNfcRecord } from '../types/nfc'

export type NativeNfcTag = {
    id: string // UID sous forme hexadécimale "AA:BB:CC:..."
    records: ParsedNfcRecord[]
    tagLabel?: string
}

function bytesToUtf8(bytes: number[]): string {
    try {
        return new TextDecoder('utf-8').decode(new Uint8Array(bytes))
    } catch {
        return ''
    }
}

/**
 * Convertit les records NDEF bruts (byte arrays) du plugin @capgo/capacitor-nfc
 * en ParsedNfcRecord exploitable par l'app.
 * Un record texte a tnf=1 (WKT) / type=[0x54] ('T'), payload = [status, lang..., text...].
 * Un record URL a tnf=1 / type=[0x55] ('U'), payload = [prefixCode, url...].
 */
export function parseCapgoNdefRecords(records: unknown[]): ParsedNfcRecord[] {
    return (records ?? []).map((raw) => {
        const record = raw as {
            tnf: number
            type: number[]
            id: number[]
            payload: number[]
        }
        const typeStr = bytesToUtf8(record.type ?? [])
        const text = bytesToUtf8(record.payload ?? [])

        // Décode un record WKT 'T' (text) : le premier octet donne la taille de la langue
        let decodedText: string | undefined
        const payload = record.payload ?? []
        if (record.tnf === 1 && typeStr === 'T' && payload.length > 1) {
            const langLength = payload[0] & 0x3f
            decodedText = bytesToUtf8(payload.slice(1 + langLength))
        } else if (record.tnf === 1 && typeStr === 'U') {
            decodedText = text
        } else {
            decodedText = text
        }

        return {
            recordType: typeStr || 'unknown',
            id: bytesToUtf8(record.id ?? []),
            text: decodedText,
        }
    })
}

/**
 * Lit un tag NFC natif via le plugin Capacitor.
 * Résout avec l'UID + les records NDEF du premier tag scanné.
 */
export async function readNativeTag(): Promise<NativeNfcTag> {
    const { CapacitorNfc } = await import('@capgo/capacitor-nfc')

    return new Promise<NativeNfcTag>((resolve, reject) => {
        let resolved = false
        let removeListener: () => Promise<void> = async () => {}

        const handleEvent = async (event: { type: string; tag?: any }) => {
            if (resolved) return
            resolved = true

            try {
                await removeListener()
                await CapacitorNfc.stopScanning()

                const uidBytes: number[] = event.tag?.id ?? []
                const uidHex = uidBytes
                    .map((b) => b.toString(16).padStart(2, '0'))
                    .join(':')

                const rawRecords: unknown[] = event.tag?.ndefMessage ?? []
                const records = parseCapgoNdefRecords(rawRecords)

                resolve({
                    id: uidHex || 'unknown-tag',
                    records,
                    tagLabel:
                        records.find((r) => r.text && r.text.length > 0)?.text ??
                        undefined,
                })
            } catch (err) {
                reject(err)
            }
        }

        const run = async () => {
            try {
                const handler = await CapacitorNfc.addListener('nfcEvent', handleEvent)
                removeListener = async () => {
                    await handler.remove()
                }
                await CapacitorNfc.startScanning({
                    invalidateAfterFirstRead: true,
                    alertMessage: 'Approchez le badge NFC du dos du téléphone.',
                })
            } catch (err) {
                reject(err)
            }
        }

        void run()
    })
}

/**
 * Vérifie que le téléphone a bien un lecteur NFC natif.
 */
export async function isNativeNfcSupported(): Promise<boolean> {
    const { CapacitorNfc } = await import('@capgo/capacitor-nfc')
    const { supported } = await CapacitorNfc.isSupported()
    return supported
}
