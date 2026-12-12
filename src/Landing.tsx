import { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  CodeXml,
  Layers,
  Link2,
  LoaderCircle,
  ShieldCheck,
  Smartphone,
} from 'lucide-react'
import { Hero } from './Hero'
import { today, type Submit } from './Shared'

const demos = ['BaKet', 'baket-mobile']
const base = 'https://github.com/PBP-F-F01/'
const options = [
  { image: CodeXml, name: demos[0], detail: 'Aplikasi web' },
  { image: Smartphone, name: demos[1], detail: 'Aplikasi seluler' },
  { image: Layers, name: 'Analisis keduanya', detail: 'Gabungan 2 repositori' },
]
export function Landing({ submit, busy }: { submit: Submit; busy: boolean }) {
  const [url, setUrl] = useState('')
  const [manual, setManual] = useState(false)
  const [start, setStart] = useState(() =>
    new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10),
  )
  const [end, setEnd] = useState(today)
  const [fixture, setFixture] = useState(false)
  const [target, setTarget] = useState(-1)
  const invalid =
    manual && (!start || !end || end < start || Date.parse(end) - Date.parse(start) > 365 * 86400000)
  function run(index: number) {
    setTarget(index)
    const urls =
      index < 0 ? [url.trim()] : (index === 2 ? demos : [demos[index]]).map((name) => base + name)
    void submit('analyze', {
      urls,
      fixture: index >= 0 && fixture,
      historical: index >= 0 && !manual,
      ...(manual ? { start, end } : {}),
    })
  }
  return (
    <>
      <div className="hero">
        <div>
          <div className="kicker">
            <span /> Analisis GitHub
          </div>
          <h1>
            Pahami kontribusi
            <br />
            <em>tim Anda.</em>
          </h1>
          <p>Lihat tren commit, sebaran aktivitas, dan kontribusi nonkode tim dalam satu ruang kerja.</p>
        </div>
        <Hero />
      </div>
      <form
        className="card analyzer"
        onSubmit={(event) => {
          event.preventDefault()
          run(-1)
        }}
      >
        <h2>
          <label htmlFor="repo">Repositori GitHub</label>
        </h2>
        <div className="fields">
          <div className="control grow">
            <Link2 />
            <input
              type="url"
              id="repo"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://github.com/owner/repo"
              autoComplete="url"
            />
          </div>
          <div className="control">
            <CalendarDays />
            <select
              aria-label="Periode analisis"
              value={manual ? 'manual' : 'auto'}
              onChange={(e) => setManual(e.target.value === 'manual')}
            >
              <option value="auto">30 hari terakhir</option>
              <option value="manual">Tanggal manual</option>
            </select>
            <ChevronDown />
          </div>
          <button className="primary" disabled={busy || invalid}>
            Analisis {busy && target < 0 ? <LoaderCircle className="spin" /> : <ArrowRight />}
          </button>
        </div>
        {manual && (
          <div className="fields custom">
            <label>
              Mulai (UTC)
              <input type="date" value={start} onChange={(e) => setStart(e.target.value)} required />
            </label>
            <label>
              Selesai (UTC)
              <input
                type="date"
                value={end}
                min={start}
                onChange={(e) => setEnd(e.target.value)}
                required
              />
            </label>
            {invalid && <small role="alert">Pilih rentang yang valid, maksimal 366 hari.</small>}
          </div>
        )}
        <small>
          <ShieldCheck /> Hanya repositori publik. FairShare tidak menyimpan isi kode.
        </small>
      </form>
      <section className="demo">
        <div className="row">
          <h2>Coba repositori demo</h2>
          <label className="toggle">
            <input type="checkbox" checked={fixture} onChange={(e) => setFixture(e.target.checked)} />
            Data simulasi
          </label>
        </div>
        <p>
          {fixture ? 'Contoh buatan, tanpa akses GitHub. ' : 'PBP-F-F01 · '}
          {manual
            ? 'Mengikuti tanggal manual di atas.'
            : 'Periode historis 90 hari hingga commit terakhir.'}
        </p>
        <div className="grid3">
          {options.map(({ name, image: Icon, detail }, i) => (
            <button className="card sample" disabled={busy || invalid} key={name} onClick={() => run(i)}>
              <span className="tile">
                <Icon />
              </span>
              <span>
                {name}
                <small>{detail}</small>
              </span>
              {busy && target === i ? <LoaderCircle className="spin" /> : <ArrowUpRight />}
            </button>
          ))}
        </div>
      </section>
      {busy && (
        <div className="toast" role="status">
          <LoaderCircle className="spin" />
          {target === 2
            ? 'Menganalisis BaKet dan baket-mobile secara berurutan…'
            : 'Menganalisis commit…'}
        </div>
      )}
    </>
  )
}
