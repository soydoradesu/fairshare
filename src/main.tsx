import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ChartNoAxesColumn,
  ClipboardList,
  ChevronDown,
  History,
  Info,
} from 'lucide-react'
import type { State, Analysis } from '../contract'
import { Landing } from './Landing'
import { Dashboard } from './Dashboard'
import { Entries } from './Entries'
import { Modal, time, date } from './Shared'
import { BrandMark } from './Brand'
import './style.css'

const pages = [
  { label: 'Analisis', icon: ChartNoAxesColumn },
  { label: 'Aktivitas', icon: ClipboardList },
  { label: 'Riwayat', icon: History },
]
async function request(path: string, body?: unknown, method = 'GET'): Promise<State> {
  const response = await fetch('/api/' + path, {
    method,
    headers: { 'content-type': 'application/json', 'X-FairShare': '1' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(35000),
  })
  const data = await response.json()
  if (!response.ok || data.error) throw new Error(data.error || 'Permintaan gagal.')
  return data
}
function App() {
  const [state, setState] = useState<State>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [workspace, showWorkspace] = useState(false)
  const [page, setPage] = useState(0)
  const [current, setCurrent] = useState<Analysis>()
  function nav(i: number, result?: Analysis) {
    setPage(i)
    setCurrent(result)
    setError('')
    window.scrollTo(0, 0)
  }
  async function submit(path: string, body: unknown, method = 'POST') {
    setBusy(true)
    setError('')
    try {
      const data = await request(path, body, method)
      setState(data)
      if (path === 'analyze') nav(0, data.history[0])
      if (path === 'workspace') showWorkspace(false)
      return true
    } catch (e) {
      setError(
        e instanceof Error && e.constructor === Error
          ? e.message
          : 'Layanan tidak dapat dihubungi. Periksa koneksi Anda.',
      )
      window.scrollTo(0, 0)
      return false
    } finally {
      setBusy(false)
    }
  }
  useEffect(() => {
    void submit('state', undefined, 'GET')
  }, [])
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <button className="brand" aria-label="FairShare, beranda" disabled={busy} onClick={() => nav(0)}>
            <BrandMark />
            <span className="brand-name">FairShare</span>
          </button>
          <nav className="primary-nav" aria-label="Navigasi utama">
            {pages.map(({ label, icon: Icon }, i) => (
              <button
                key={i}
                disabled={!state || busy}
                aria-current={page === i ? 'page' : undefined}
                onClick={() => nav(i)}
              >
                <Icon aria-hidden="true" />
                {label}
              </button>
            ))}
          </nav>
          <button
            className="secondary space"
            disabled={!state || busy}
            onClick={() => showWorkspace(true)}
          >
            <span>{state?.name || 'Ruang kerja'}</span>
            <ChevronDown aria-hidden="true" />
          </button>
        </div>
      </header>
      <div className="page-waves" aria-hidden="true">
        <svg viewBox="0 0 1440 180" preserveAspectRatio="none">
          <path className="wave-back" d="M0 93c131 35 184 89 336 86 140-3 201-66 349-68 134-2 241 60 372 67 149 9 246-77 383-107v109H0z" />
          <path className="wave-front" d="M0 127c133 14 229 66 377 52 124-12 198-52 321-50 153 2 213 43 349 48 159 7 259-52 393-77v80H0z" />
        </svg>
      </div>
      <main className="app-main wrap">
          {error && (
            <div className="error-banner" role="alert">
              <span>{error}</span>
              <button
                className="secondary"
                onClick={() => {
                  if (!state) void submit('state', undefined, 'GET')
                  else setError('')
                }}
              >
                {state ? 'Tutup' : 'Coba lagi'}
              </button>
            </div>
          )}
          {!state && !error && (
            <div className="loading-state" role="status">
              <span className="sr-only">Memuat ruang kerja…</span>
              <i className="skeleton skeleton-title" />
              <i className="skeleton skeleton-line" />
              <i className="skeleton skeleton-line short" />
            </div>
          )}
          {state && (
            <>
              {page === 0 &&
                (current ? (
                  <Dashboard analysis={current} back={() => nav(0)} />
                ) : (
                  <Landing busy={busy} submit={submit} />
                ))}
              {page === 1 && (
                <Entries entries={state.entries} submit={submit} busy={busy} message={error} />
              )}
              {page === 2 && (
                <>
                  <div className="page-heading">
                    <h1>Riwayat analisis</h1>
                    <p>Buka hasil tersimpan tanpa mengirim permintaan baru ke GitHub.</p>
                  </div>
                  {state.history.length ? (
                    <div className="history-list">
                      {state.history.map((a) => (
                        <button className="history" key={a.id} onClick={() => nav(0, a)}>
                          <span className="history-main">
                            <span className="history-title">
                              {a.repos.map((r) => r.name).join(' + ')}
                              {a.fixture && <b className="tag">Simulasi</b>}
                              {a.repos.some((r) => r.error) && <b className="tag warning">Parsial</b>}
                            </span>
                            <small>
                              {date(a.start)} – {date(a.end)} UTC · {a.combined.total} commit unik
                            </small>
                          </span>
                          <small className="history-time">{time(a.syncedAt)}</small>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="empty-state">
                      <h2>Belum ada analisis tersimpan</h2>
                      <p>Hasil analisis akan muncul di sini setelah repositori diperiksa.</p>
                      <button className="secondary" onClick={() => nav(0)}>
                        Mulai analisis
                      </button>
                    </div>
                  )}
                </>
              )}
              {workspace && (
                <Modal title="Pengaturan ruang kerja" close={() => showWorkspace(false)}>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      void submit('workspace', { name: new FormData(e.currentTarget).get('name') })
                    }}
                  >
                    <p>
                      Akses ke riwayat dan catatan bergantung pada cookie di browser ini. Menghapus
                      cookie atau berpindah perangkat akan memutus akses.
                    </p>
                    <label>
                      Nama ruang kerja
                      <input name="name" defaultValue={state.name} required maxLength={60} />
                    </label>
                    {error && <p role="alert">{error}</p>}
                    <button className="primary" disabled={busy}>
                      {busy ? 'Menyimpan…' : 'Simpan'}
                    </button>
                  </form>
                </Modal>
              )}
            </>
          )}
      </main>
      {page !== 1 && (
        <footer className="wrap app-footer">
          <small><Info aria-hidden="true" />Akses ke riwayat dan catatan bergantung pada cookie di browser ini.</small>
        </footer>
      )}
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
