import React, {useState} from 'react'
import { generateKey, encryptArrayBuffer, importKey, decryptToArrayBuffer } from './crypto'

const BACKEND = (import.meta.env.VITE_BACKEND_URL) || 'http://localhost:4000'

function base64UrlEncode(s: string) {
  return encodeURIComponent(s);
}

export default function App(){
  const [link, setLink] = useState<string | null>(null)
  const [status, setStatus] = useState<string>('')

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>){
    const f = e.target.files?.[0]
    if (!f) return
    setStatus('Generating key...')
    const {key, raw} = await generateKey()
    setStatus('Reading file...')
    const ab = await f.arrayBuffer()
    setStatus('Encrypting...')
    const {iv, ciphertext} = await encryptArrayBuffer(key, ab)

    const objectKey = `mvp/${Date.now()}_${f.name}`
    setStatus('Requesting upload URL...')
    const presignRes = await fetch(BACKEND + '/presign-upload', {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({key: objectKey, contentType: 'application/octet-stream'})})
    const {url} = await presignRes.json()
    setStatus('Uploading ciphertext...')
    // upload as base64 blob
    const blob = new Blob([Uint8Array.from(atob(ciphertext), c=>c.charCodeAt(0))])
    await fetch(url, {method: 'PUT', body: blob})

    // Create viewer link including exported key and iv (MVP: key in URL)
    const viewer = `${location.origin}/viewer.html?obj=${encodeURIComponent(objectKey)}&key=${base64UrlEncode(raw)}&iv=${base64UrlEncode(iv)}`
    setLink(viewer)
    setStatus('Done')
  }

  return (
    <div style={{padding:20,fontFamily:'sans-serif'}}>
      <h2>HdPag MVP — Web uploader</h2>
      <p>Pick a file to encrypt and upload (client-side).</p>
      <input type="file" onChange={handleFile} />
      <div style={{marginTop:12}}><strong>Status:</strong> {status}</div>
      {link && <div style={{marginTop:12}}><a href={link} target="_blank">Open viewer link</a></div>}

      <hr />
      <ViewerInstruction />
    </div>
  )
}

function ViewerInstruction(){
  return <div style={{marginTop:20}}>To view: open the generated viewer link. The viewer is a separate static page that downloads ciphertext from the backend and attempts to decrypt with the key embedded in the URL (MVP).</div>
}
