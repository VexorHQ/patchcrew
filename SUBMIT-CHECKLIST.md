# PatchCrew — submit checklist (Zyrelyx, tutup 31 Des 2026 22:15 WIB)

Status 19 Des 2026 malam, sesudah Mission flight recorder + audit dalam + audit keamanan. Belum selesai.

Sudah beres:
- Live build https://vexorhq.github.io/patchcrew/ (rombak total graphite
  change-control console +
  Mission flight recorder, commit 42a57da)
- Repo publik https://github.com/VexorHQ/patchcrew + README setup
- 5 agen evidence-gated, Verifier veto + repair loop, hash-chain ledger
- Live auto-patch: 12 rule deterministik / BYO model key, base SHA pinned,
  label jujur "Patch candidate — not validated"
- Proof Room 6 proof state + verification handoff ZIP + import hasil
  maintainer berlabel eksternal
- Mission flight recorder 6 tahap di layar pertama + replay offline
  (hash-chained, ikut bundle import)
- Audit dalam + keamanan: kandidat wajib lolos semua gate pra-reproduksi,
  syntax semua file JS, snapshot basi dibatalkan saat input diedit,
  URL github.com ketat, endpoint model HTTPS-only, import bundle/results
  tersanitasi + cap ukuran, hasil eksternal wajib cocok fingerprint
  kandidat eksak, path terproteksi diperluas (.env/credentials/.github),
  CSP anti inline-script
- Smoke test 87/87 PASS (termasuk Patch Atlas + Dissent/Contract/Counterfactual/Scenario/Evidence Kit + nav animation) (termasuk regresi audit + mobile/desktop
  overflow 0, no page errors); klik semua tombol + 5 download terverifikasi
- Draf submission SUBMISSION.md (arsitektur 35 / inovasi 25 / utility 25
  / demo 15) dan naskah video VIDEO-SCRIPT.md versi produk sekarang

Belum, menunggu ACC Junes:
- Rekam + upload video walkthrough ±2 menit (naskah siap)
- Screenshot final untuk halaman submit (ambil sesudah video, dari live)
- Submit final — hanya sesudah Junes melihat hasil (checkpoint manusia)

Kelemahan tersisa (jujur):
- Live patch belum pernah divalidasi maintainer sungguhan; behaviour +
  repo tests memang belum terbukti, dan itu ditampilkan apa adanya
- Belum ada pengguna nyata di luar demo seeded
- BYO model key belum diuji dengan key sungguhan
