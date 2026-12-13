import { useState } from 'react'
import {
  ArrowRight,
  ChartNoAxesColumn,
  Code2,
  Github,
  Layers,
  LoaderCircle,
  Monitor,
  Smartphone,
  UsersRound,
} from 'lucide-react'
import { today, type Submit } from './Shared'
import { HeroContours, HeroGraph } from './Hero'

const demos = ['BaKet', 'baket-mobile']
const base = 'https://github.com/PBP-F-F01/'
const options = [
  {
    name: demos[0],
    detail: 'Aplikasi web',
    path: 'PBP-F-F01/BaKet',
    icon: Code2,
    kindIcon: Monitor,
  },
  {
    name: demos[1],
    detail: 'Aplikasi seluler',
    path: 'PBP-F-F01/baket-mobile',
    icon: Smartphone,
    kindIcon: Smartphone,
  },
  {
    name: 'Gabungan',
    detail: '2 repositori',
    path: 'BaKet + baket-mobile',
    icon: Layers,
    kindIcon: Layers,
  },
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
      <section className="analysis-stage">
        <HeroContours />
        <HeroGraph />
        <div className="analysis-intro">
          <h1>
            Analisis<br />
            kontribusi <em>tim</em>
          </h1>
          <p>Lihat aktivitas GitHub dan catatan kerja tim dalam satu laporan yang terukur.</p>
          <div className="hero-proof" aria-label="Fitur analisis">
            <span><Github aria-hidden="true" />Data commit</span>
            <span><UsersRound aria-hidden="true" />Kontribusi tim</span>
            <span><ChartNoAxesColumn aria-hidden="true" />Insight aktivitas</span>
          </div>
        </div>
        <form
          className="analyzer"
          onSubmit={(event) => {
            event.preventDefault()
            run(-1)
          }}
        >
          <div className="fields">
            <label className="control grow">
              <span>URL repositori</span>
              <span className="repo-input">
                <Github aria-hidden="true" />
                <input
                  type="url"
                  id="repo"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://github.com/pemilik/repositori"
                  autoComplete="url"
                />
              </span>
            </label>
            <label className="control period-control">
              <span>Periode</span>
              <select
                aria-label="Periode analisis"
                value={manual ? 'manual' : 'auto'}
                onChange={(e) => setManual(e.target.value === 'manual')}
              >
                <option value="auto">30 hari terakhir</option>
                <option value="manual">Tanggal manual</option>
              </select>
            </label>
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
          <p className="form-note">
            Hanya repositori publik. FairShare membaca riwayat commit, bukan isi berkas kode.
          </p>
        </form>
      </section>
      <section className="demo">
        <div className="demo-heading">
          <div>
            <h2>Repositori contoh</h2>
            <p className="section-copy">Pilih contoh untuk membuka laporan analisis.</p>
          </div>
          <label className="toggle">
            <input type="checkbox" checked={fixture} onChange={(e) => setFixture(e.target.checked)} />
            Data simulasi
          </label>
        </div>
        <div className="sample-list">
          <div className="sample-columns" aria-hidden="true">
            <span />
            <span>Repositori</span>
            <span>Jenis</span>
            <span>Periode</span>
            <span>Aksi</span>
          </div>
          {options.map(({ name, detail, path, icon: Icon, kindIcon: KindIcon }, i) => (
            <button
              className={'sample-row' + (i === 2 ? ' featured' : '')}
              aria-label={'Analisis contoh ' + name}
              disabled={busy || invalid}
              key={name}
              onClick={() => run(i)}
            >
              <span className="repo-icon"><Icon aria-hidden="true" /></span>
              <span className="repo-identity">
                <strong>{name}</strong>
                <small>{path}</small>
              </span>
              <span className="repo-kind">
                <KindIcon aria-hidden="true" />
                {detail}
              </span>
              <span className="repo-period">
                {fixture ? 'Simulasi' : manual ? 'Periode pilihan' : '90 hari'}
              </span>
              <span className="repo-action">
                {busy && target === i ? 'Memuat' : 'Analisis'}
                {busy && target === i ? (
                  <LoaderCircle className="spin" aria-hidden="true" />
                ) : (
                  <ArrowRight aria-hidden="true" />
                )}
              </span>
            </button>
          ))}
        </div>
        {fixture && <p className="demo-note">Data sintetis; tidak ada permintaan ke GitHub.</p>}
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
