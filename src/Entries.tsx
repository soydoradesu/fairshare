import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import type { Entry } from '../contract'
import { date, Modal, today, type Submit } from './Shared'

function Totals({ entries, field }: { entries: Entry[]; field: 'name' | 'category' }) {
  const totals = new Map<string, number>()
  for (const e of entries) totals.set(e[field], (totals.get(e[field]) ?? 0) + e.hours)
  const list = [...totals].sort((a, b) => b[1] - a[1])
  return (
    <section className="panel chart">
      <h2>{field === 'name' ? 'Jam per orang' : 'Jam per kategori'}</h2>
      {list.map(([name, h]) => (
        <div key={name} className="hours">
          <div className="row">
            {name}
            <strong>{h.toLocaleString('id-ID')} jam</strong>
          </div>
          <div>
            <i style={{ width: (h / list[0][1]) * 100 + '%' }} />
          </div>
        </div>
      ))}
    </section>
  )
}

export function Entries({
  entries,
  submit,
  busy,
  message = '',
}: {
  entries: Entry[]
  submit: Submit
  busy: boolean
  message?: string
}) {
  const [edit, setEdit] = useState<Entry>()
  const [remove, setRemove] = useState<Entry>()
  const [error, fail] = useState(false)
  const [deleteError, failDelete] = useState(false)
  const open = (item?: Entry) => {
    fail(false)
    setEdit(item)
  }
  return (
    <>
      <div className="page-heading row">
        <h1>Aktivitas di luar GitHub</h1>
        <button
          className="primary"
          disabled={busy}
          onClick={() =>
            open({ name: '', title: '', date: today(), id: '', category: 'Dokumentasi', hours: 1 })
          }
        >
          <Plus />
          Tambah aktivitas
        </button>
      </div>
      <p>
        Catat aktivitas tim yang tidak terlihat di riwayat GitHub. Durasi ditampilkan terpisah dari
        jumlah commit.
      </p>
      <p className="workspace-note">
        Catatan aktivitas tersimpan pada sesi browser ini. Hapus cookie dan aksesnya akan hilang.
      </p>
      {entries.length ? (
        <>
          <div className="pair">
            <Totals entries={entries} field="category" />
            <Totals entries={entries} field="name" />
          </div>
          <section className="breakdown activity-list">
            <h2>Catatan aktivitas</h2>
            {entries.map((item) => (
              <div key={item.id} className="activity">
                <div className="grow">
                  <b>{item.title}</b>
                  <small>
                    {item.name} · {item.category} · {date(item.date)}
                  </small>
                </div>
                <strong>{item.hours.toLocaleString('id-ID')} jam</strong>
                <button
                  className="icon"
                  disabled={busy}
                  aria-label={'Ubah ' + item.title}
                  onClick={() => open(item)}
                >
                  <Pencil />
                </button>
                <button
                  className="icon"
                  disabled={busy}
                  aria-label={'Hapus ' + item.title}
                  onClick={() => {
                    failDelete(false)
                    setRemove(item)
                  }}
                >
                  <Trash2 />
                </button>
              </div>
            ))}
          </section>
        </>
      ) : (
        <div className="empty-state">
          <h2>Belum ada aktivitas</h2>
          <p>Tambahkan rapat, dokumentasi, atau aktivitas lain yang tidak tercatat di GitHub.</p>
        </div>
      )}
      {edit && (
        <Modal title={edit.id ? 'Ubah aktivitas' : 'Tambah aktivitas'} close={() => open()}>
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              const data = new FormData(e.currentTarget)
              const ok = await submit(
                'entries' + (edit.id ? '/' + edit.id : ''),
                { ...Object.fromEntries(data), hours: Number(data.get('hours')) },
                edit.id ? 'PUT' : 'POST',
              )
              if (ok) open()
              else fail(true)
            }}
          >
            <p>Gunakan nama panggilan dan hindari data sensitif.</p>
            <label>
              Nama
              <input name="name" defaultValue={edit.name} required maxLength={60} pattern=".*\S.*" />
            </label>
            <label>
              Judul aktivitas
              <input name="title" defaultValue={edit.title} required maxLength={120} pattern=".*\S.*" />
            </label>
            <label>
              Kategori
              <select name="category" defaultValue={edit.category}>
                {['Dokumentasi', 'Desain', 'Rapat', 'Riset', 'Pengujian', 'Presentasi', 'Lainnya'].map(
                  (c) => (
                    <option key={c}>{c}</option>
                  ),
                )}
              </select>
            </label>
            <div className="pair">
              <label>
                Tanggal
                <input type="date" name="date" defaultValue={edit.date} required />
              </label>
              <label>
                Durasi (jam)
                <input
                  type="number"
                  name="hours"
                  step=".01"
                  defaultValue={edit.hours}
                  min=".01"
                  max="24"
                  required
                />
              </label>
            </div>
            {error && (
              <p role="alert">{message || 'Gagal menyimpan. Cek data dan koneksi lalu coba lagi.'}</p>
            )}
            <button className="primary" disabled={busy}>
              {busy ? 'Menyimpan…' : 'Simpan'}
            </button>
          </form>
        </Modal>
      )}
      {remove && (
        <Modal title="Hapus aktivitas" close={() => setRemove(undefined)}>
          <p>Hapus aktivitas “{remove.title}”?</p>
          {deleteError && (
            <p role="alert">{message || 'Gagal menghapus. Periksa koneksi lalu coba lagi.'}</p>
          )}
          <div className="dialog-actions">
            <button className="secondary" disabled={busy} onClick={() => setRemove(undefined)}>
              Batal
            </button>
            <button
              className="danger"
              disabled={busy}
              onClick={async () => {
                const ok = await submit('entries/' + remove.id, undefined, 'DELETE')
                if (ok) setRemove(undefined)
                else failDelete(true)
              }}
            >
              {busy ? 'Menghapus…' : 'Hapus'}
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}
