import { useState } from 'react'
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  GitBranch,
  GitCommitHorizontal,
  GitMerge,
  Info,
  Users,
} from 'lucide-react'
import type { Analysis, Stats } from '../contract'
import { date, time } from './Shared'

const palette = ['#5748ee', '#14a99a', '#feb357', '#a78bfa', '#b6bfd4']
const share = (count: number, total: number) =>
  (count / total).toLocaleString('id-ID', { style: 'percent', maximumFractionDigits: 1 })

function Trend({ daily }: Pick<Stats, 'daily'>) {
  const [active, setActive] = useState<number>()
  const values = Object.entries(daily).sort(([a], [b]) => a.localeCompare(b))
  const max = Math.max(2, ...values.map(([, n]) => n))
  const peak = Math.ceil(max / 2) * 2
  const ticks = Math.min(values.length, 4)
  return (
    <section className="card chart">
      <div className="row">
        <h2>Commit harian</h2>
        <small>UTC</small>
      </div>
      <div className="plot" onMouseLeave={() => setActive(undefined)}>
        {[peak, peak / 2, 0].map((v, i) => (
          <span key={v} style={{ top: i * 50 + '%' }}>
            {v}
          </span>
        ))}
        {values.map(([d, n], i) => (
          <div key={d} onMouseEnter={() => setActive(i)} className="column">
            <i style={{ height: (n / peak) * 100 + '%' }} />
          </div>
        ))}
        {active !== undefined && values[active] && (
          <output
            style={{ left: Math.min(82, Math.max(18, ((active + 0.5) / values.length) * 100)) + '%' }}
          >
            {date(values[active][0], false)} · {values[active][1]} commit
          </output>
        )}
      </div>
      <div className="axis">
        {Array.from({ length: ticks }, (_, i) => (
          <span key={i}>
            {date(values[Math.round(((values.length - 1) * i) / Math.max(ticks - 1, 1))][0], false)}
          </span>
        ))}
      </div>
      <details>
        <summary>Data harian</summary>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Tanggal UTC</th>
                <th>Commit</th>
              </tr>
            </thead>
            <tbody>
              {values.map(([d, n]) => (
                <tr key={d}>
                  <td>{date(d)}</td>
                  <td>{n}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  )
}
function Breakdown({ stats }: { stats: Stats }) {
  const { total, members } = stats
  const linked = members.filter((m) => m.kind !== 'unknown').sort((a, b) => b.count - a.count)
  const unknown = members.filter((m) => m.kind === 'unknown').reduce((n, m) => n + m.count, 0)
  const parts = linked.slice(0, 4).map(({ login, count }) => ({ login, count }))
  const rest = total - parts.reduce((n, m) => n + m.count, 0)
  if (rest) parts.push({ login: linked.length > 4 ? 'Lainnya' : 'Tak terhubung', count: rest })
  const stops = parts.map(({ count }, i) => {
    const start = parts.slice(0, i).reduce((n, m) => n + m.count, 0)
    return palette[i] + ' ' + (100 * start) / total + '% ' + (100 * (start + count)) / total + '%'
  })
  return (
    <>
      <div className="charts">
        <Trend daily={stats.daily} />
        <section className="card chart">
          <h2>Distribusi commit</h2>
          <div className="distribution">
            <div
              className="ring"
              aria-hidden="true"
              style={{ background: 'conic-gradient(' + stops.join(',') + ')' }}
            >
              <span>
                {total}
                <small>commit</small>
              </span>
            </div>
            <div className="grow">
              {parts.map((m, i) => (
                <div className="legend" key={i}>
                  <i style={{ background: palette[i] }} />
                  {m.login}
                  <strong>{share(m.count, total)}</strong>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
      <div className="card breakdown">
        <h2>Rincian kontributor</h2>
        <p>
          Porsi = commit akun dibagi seluruh commit unik dalam sampel, termasuk bot dan author tak
          terhubung.
        </p>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Akun GitHub</th>
                <th>Jenis</th>
                <th>Commit</th>
                <th>Porsi</th>
              </tr>
            </thead>
            <tbody>
              {linked.map((m) => (
                <tr key={m.id}>
                  <th scope="row">
                    <b className="initial">{m.login[0]?.toUpperCase()}</b>
                    {m.login}
                  </th>
                  <td data-label="Jenis">{m.kind === 'bot' ? 'Bot' : 'Pengguna'}</td>
                  <td data-label="Commit">{m.count}</td>
                  <td data-label="Porsi">
                    <meter min="0" max={total} value={m.count} />
                    {share(m.count, total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {unknown > 0 && (
          <p>
            {unknown} commit ({share(unknown, total)}) tanpa akun terhubung. Setiap commit tersebut tetap
            terpisah dan tidak dihitung sebagai akun.
          </p>
        )}
      </div>
    </>
  )
}
export function Dashboard({ analysis: a, back }: { analysis: Analysis; back: () => void }) {
  const [index, select] = useState(-1)
  const repo = a.repos[index]
  const stats = repo?.stats ?? a.combined
  const users = stats.members.filter((m) => m.kind === 'user')
  const days = Object.entries(stats.daily)
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1])
  const metrics = [
    { icon: GitCommitHorizontal, label: 'Commit unik', value: stats.total },
    { icon: Users, label: 'Kontributor', value: users.length },
    { icon: CalendarDays, label: 'Hari aktif', value: days.length },
    { icon: GitMerge, label: 'Commit merge', value: stats.merges },
  ]
  return (
    <>
      <button className="back" onClick={back}>
        <ArrowLeft />
        Analisis baru
      </button>
      <h1>{a.repos.length > 1 ? 'Ringkasan kontribusi' : a.repos[0].name}</h1>
      <div className="meta">
        {a.fixture && <b className="tag">Data simulasi</b>}
        {a.historical && <b className="tag">Historis</b>}
        <small>
          <CalendarDays />
          {date(a.start)} – {date(a.end)} UTC
        </small>
        <small>
          <Clock3 />
          Sinkronisasi {time(a.syncedAt)}
        </small>
      </div>
      {a.repos.map(
        (r) =>
          r.error && (
            <div role="alert" key={r.name}>
              Hasil parsial · {r.name} — {r.error}
            </div>
          ),
      )}
      {a.repos.length > 1 && (
        <div className="tabs">
          <button aria-pressed={index === -1} onClick={() => select(-1)}>
            Gabungan · {a.combined.total}
          </button>
          {a.repos.map((r, i) => (
            <button
              key={r.name}
              disabled={!!r.error}
              aria-pressed={index === i}
              onClick={() => select(i)}
            >
              {r.name} · {r.error ? 'Gagal' : r.stats.total}
            </button>
          ))}
        </div>
      )}
      <div className="meta">
        {(repo ? [repo] : a.repos)
          .filter((r) => !r.error)
          .map((r) => (
            <small key={r.name}>
              <GitBranch />
              {r.name} / {r.branch} · Sampel {r.stats.total} commit{' '}
              {r.truncated && <b className="tag">Sampel terpotong</b>}
            </small>
          ))}
      </div>
      <div className="metrics">
        {metrics.map(({ icon: Icon, label, value }) => (
          <div key={label} className="card">
            <span className="tile">
              <Icon />
            </span>
            <div>
              {label}
              <strong>{value}</strong>
            </div>
          </div>
        ))}
      </div>
      {stats.total ? (
        <>
          <div className="insight">
            <Info />
            <span>
              Puncak harian mencapai <b>{days[0]?.[1]} commit</b> pada {days[0] && date(days[0][0])}.
              Hanya akun pengguna yang dihitung sebagai kontributor.
            </span>
          </div>
          <Breakdown stats={stats} />
        </>
      ) : (
        <div className="card empty">
          <GitCommitHorizontal />
          <h2>Tidak ada commit</h2>
          <p>Coba rentang tanggal lain untuk repositori ini.</p>
          <button className="secondary" onClick={back}>
            Ubah periode
          </button>
        </div>
      )}
      <p>
        Setiap SHA dihitung sekali dan akun dicocokkan melalui ID GitHub. Jumlah commit tidak mengukur
        jam kerja, kualitas, atau keadilan. Anggota yang tidak muncul mungkin berkontribusi lewat cara
        lain.
      </p>
    </>
  )
}
