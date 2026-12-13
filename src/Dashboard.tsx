import { useState } from 'react'
import { ArrowLeft, GitCommitHorizontal } from 'lucide-react'
import type { Analysis, Stats } from '../contract'
import { date, time } from './Shared'

const palette = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
]
const share = (count: number, total: number) =>
  (count / total).toLocaleString('id-ID', { style: 'percent', maximumFractionDigits: 1 })

function Trend({ daily }: Pick<Stats, 'daily'>) {
  const [active, setActive] = useState<number>()
  const values = Object.entries(daily).sort(([a], [b]) => a.localeCompare(b))
  const max = Math.max(2, ...values.map(([, n]) => n))
  const peak = Math.ceil(max / 2) * 2
  const ticks = Math.min(values.length, 4)
  return (
    <section className="panel chart">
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
          <button
            type="button"
            key={d}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(undefined)}
            aria-label={date(d) + ' · ' + n + ' commit'}
            className="column"
          >
            <i style={{ height: (n / peak) * 100 + '%' }} />
          </button>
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
  if (rest)
    parts.push({
      login: linked.length > 4 ? 'Lainnya / tak terhubung' : 'Tak terhubung',
      count: rest,
    })
  return (
    <>
      <div className="charts">
        <Trend daily={stats.daily} />
        <section className="panel chart distribution-chart">
          <div className="row chart-title">
            <h2>Bagian commit</h2>
            <span>{total} total</span>
          </div>
          <div className="share-stack" aria-hidden="true">
            {parts.map((m, i) => (
              <span
                key={m.login}
                style={{ width: ((m.count / total) * 100).toFixed(1) + '%', background: palette[i] }}
              />
            ))}
          </div>
          <div className="share-legend">
            {parts.map((m, i) => (
              <div className="legend-row" key={m.login}>
                <i style={{ background: palette[i] }} aria-hidden="true" />
                <span>{m.login}</span>
                <strong>{share(m.count, total)}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>
      <section className="breakdown">
        <h2>Rincian kontributor</h2>
        <p>
        Persentase menunjukkan bagian commit untuk tiap akun dari seluruh commit unik, termasuk bot
        dan akun yang tidak terhubung.
        </p>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Akun GitHub</th>
                <th>Jenis</th>
                <th>Commit</th>
                <th>Persentase</th>
              </tr>
            </thead>
            <tbody>
              {linked.map((m) => (
                <tr key={m.id}>
                  <th scope="row">{m.login}</th>
                  <td data-label="Jenis">{m.kind === 'bot' ? 'Bot' : 'Pengguna'}</td>
                  <td data-label="Commit">{m.count}</td>
                  <td data-label="Persentase">
                    <span className="contribution-cell">
                      <span
                        className="contribution-meter"
                        role="meter"
                        aria-label={`Bagian commit ${m.login}`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={(m.count / total) * 100}
                        aria-valuetext={share(m.count, total)}
                      >
                        <span style={{ width: `${((m.count / total) * 100).toFixed(1)}%` }} />
                      </span>
                      <span>{share(m.count, total)}</span>
                    </span>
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
      </section>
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
    { label: 'Commit unik', value: stats.total },
    { label: 'Kontributor', value: users.length },
    { label: 'Hari aktif', value: days.length },
    { label: 'Commit merge', value: stats.merges },
  ]
  return (
    <>
      <button className="back" onClick={back}>
        <ArrowLeft />
        Kembali ke analisis
      </button>
      <h1>{a.repos.length > 1 ? 'Ringkasan kontribusi' : a.repos[0].name}</h1>
      <div className="meta">
        {a.fixture && <b className="tag">Data simulasi</b>}
        <small>{date(a.start)} – {date(a.end)} UTC</small>
        <small>Sinkronisasi {time(a.syncedAt)}</small>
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
            <span>Gabungan</span>
            <small>{a.combined.total} commit</small>
          </button>
          {a.repos.map((r, i) => (
            <button
              key={r.name}
              disabled={!!r.error}
              aria-pressed={index === i}
              onClick={() => select(i)}
            >
              <span>{r.name}</span>
              <small>{r.error ? 'Gagal' : r.stats.total + ' commit'}</small>
            </button>
          ))}
        </div>
      )}
      <div className="repo-meta">
        {(repo ? [repo] : a.repos)
          .filter((r) => !r.error)
          .map((r) => (
            <small key={r.name}>
              {r.name} / {r.branch} · Sampel {r.stats.total} commit{' '}
              {r.truncated && <b className="tag warning">Sampel terpotong</b>}
            </small>
          ))}
      </div>
      <div className="metrics">
        {metrics.map(({ label, value }) => (
          <div key={label} className="metric">
            <div>
              {label}
              <strong>{value}</strong>
            </div>
          </div>
        ))}
      </div>
      <p className="disclaimer">
        Setiap commit dihitung satu kali. Jumlah commit tidak menunjukkan jam kerja, kualitas, atau
        besarnya kontribusi. Aktivitas di luar GitHub dicatat terpisah.
      </p>
      {stats.total ? (
        <>
          <div className="insight">
            <strong>Puncak harian</strong>
            <span>
              <b>{days[0]?.[1]} commit</b> pada {days[0] && date(days[0][0])}.
              Hanya akun pengguna yang dihitung sebagai kontributor.
            </span>
          </div>
          <Breakdown stats={stats} />
        </>
      ) : (
        <div className="empty-state">
          <GitCommitHorizontal />
          <h2>Tidak ada commit</h2>
          <p>Coba rentang tanggal lain untuk repositori ini.</p>
          <button className="secondary" onClick={back}>
            Ubah periode
          </button>
        </div>
      )}
    </>
  )
}
