import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  ChartNoAxesColumn,
  ChevronDown,
  ClipboardList,
  History,
  LoaderCircle,
  LockKeyhole,
  PanelsTopLeft,
} from 'lucide-react'
import type { State, Analysis } from '../contract'
import { Landing } from './Landing'
import { Dashboard } from './Dashboard'
import { Entries } from './Entries'
import { Modal, time, date } from './Shared'
import '@fontsource-variable/inter/index.css'
import './style.css'

const pages = [
  { label: 'Analisis', icon: ChartNoAxesColumn },
  { label: 'Nonkode', icon: ClipboardList },
  { label: 'Histori', icon: History },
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
    <>
      <header>
        <div className="wrap">
          <button className="brand" disabled={busy} onClick={() => nav(0)}>
            <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true">
              <rect width="40" height="40" rx="11" fill="#5849ef" />
              <path
                d="M8 16v13m8-19v20m8-16v11m8-17v10"
                stroke="white"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
            FairShare
          </button>
          <nav>
            {pages.map(({ label, icon: Icon }, i) => (
              <button
                key={i}
                disabled={!state || busy}
                aria-current={page === i ? 'page' : undefined}
                onClick={() => nav(i)}
              >
                <Icon />
                {label}
              </button>
            ))}
          </nav>
          <button
            className="secondary space"
            disabled={!state || busy}
            onClick={() => showWorkspace(true)}
          >
            <PanelsTopLeft />
            <span>{state?.name || 'Ruang kerja'}</span>
            <ChevronDown />
          </button>
        </div>
      </header>
      <main className="wrap">
        {error && (
          <div role="alert">
            {error}{' '}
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
          <div className="empty">
            <LoaderCircle className="spin" /> Memuat ruang kerja…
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
            {page === 1 && <Entries entries={state.entries} submit={submit} busy={busy} />}
            {page === 2 && (
              <>
                <h1 className="heading">Histori analisis</h1>
                <p>Buka kembali hasil tersimpan tanpa mengambil ulang data GitHub.</p>
                {state.history.length ? (
                  state.history.map((a) => (
                    <button className="card history" key={a.id} onClick={() => nav(0, a)}>
                      <span className="tile">
                        <History />
                      </span>
                      <span className="grow">
                        {a.repos.map((r) => r.name).join(' + ')}{' '}
                        {a.fixture && <b className="tag">Simulasi</b>}{' '}
                        {a.repos.some((r) => r.error) && <b className="tag">Parsial</b>}
                        <small>
                          {date(a.start)} – {date(a.end)} UTC · {a.combined.total} commit unik
                        </small>
                      </span>
                      <small>{time(a.syncedAt)}</small>
                      <ArrowRight />
                    </button>
                  ))
                ) : (
                  <div className="card empty">
                    <History />
                    <h2>Belum ada histori</h2>
                    <button className="secondary" onClick={() => nav(0)}>
                      Mulai analisis
                    </button>
                  </div>
                )}
              </>
            )}
            {workspace && (
              <Modal title="Ruang kerja tamu" close={() => showWorkspace(false)}>
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    void submit('workspace', { name: new FormData(e.currentTarget).get('name') })
                  }}
                >
                  <p>
                    Hanya browser ini yang memiliki akses. Jika cookie dihapus atau kedaluwarsa, akses ke
                    histori dan catatan akan hilang.
                  </p>
                  <label>
                    Nama ruang kerja
                    <input name="name" defaultValue={state.name} required maxLength={60} />
                  </label>
                  {error && <p role="alert">{error}</p>}
                  <button className="primary" disabled={busy}>
                    Simpan
                  </button>
                </form>
              </Modal>
            )}
          </>
        )}
      </main>
      <footer className="wrap">
        <small>
          <LockKeyhole />
          Sesi tamu terikat pada cookie browser ini. Menghapus cookie akan memutus akses.
        </small>
      </footer>
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
