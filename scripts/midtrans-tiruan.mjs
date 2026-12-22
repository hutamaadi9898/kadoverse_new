// Midtrans tiruan untuk tes lokal. Atur hasilnya: POST /atur {"id": "...", "status": "settlement", "jumlah": "14900.00"}
import { createServer } from "node:http";

const transaksi = new Map();
createServer(async (req, res) => {
  let badan = "";
  for await (const b of req) badan += b;
  const isi = badan ? JSON.parse(badan) : {};
  const balas = (kode, data) => {
    res.writeHead(kode, { "content-type": "application/json" });
    res.end(JSON.stringify(data));
  };
  if (
    req.headers.authorization !== `Basic ${btoa("kunci-tiruan:")}` &&
    req.url !== "/atur" &&
    req.method === "POST"
  )
    return balas(401, {});
  if (req.url === "/snap/v1/transactions") {
    const id = isi.transaction_details.order_id;
    if (transaksi.has(id)) return balas(400, { error_messages: ["order_id sudah dipakai"] });
    transaksi.set(id, {
      jumlah: `${isi.transaction_details.gross_amount}.00`,
      webhook: req.headers["x-override-notification"],
      finish: isi.callbacks.finish,
    });
    return balas(201, { redirect_url: `http://localhost:4599/bayar/${encodeURIComponent(id)}` });
  }
  if (req.url === "/atur") {
    Object.assign(transaksi.get(isi.id), isi);
    return balas(200, {});
  }
  const cek = req.url.match(/^\/v2\/(.+)\/status$/);
  if (cek) {
    const t = transaksi.get(decodeURIComponent(cek[1]));
    if (!t?.status) return balas(200, { status_code: "404" });
    return balas(200, {
      status_code: "200",
      transaction_status: t.status,
      fraud_status: t.fraud,
      gross_amount: t.jumlah,
    });
  }
  const t = transaksi.get(decodeURIComponent(req.url.replace("/bayar/", "")));
  res.writeHead(t ? 200 : 404, { "content-type": "text/html" });
  res.end(
    t ? `<a href="${t.finish}">Kembali ke toko</a><pre>${JSON.stringify(t)}</pre>` : "tidak ada",
  );
}).listen(4599);
