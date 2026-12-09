// utils/response.js
// Penyeragaman bentuk respons. Seluruh endpoint memakai dua fungsi ini agar
// pemanggil API tidak perlu menebak bentuk keluaran.
function sukses(res, data = null, message = 'Berhasil', status = 200, meta = null) {
  const body = { success: true, message, data };
  if (meta) body.meta = meta;
  return res.status(status).json(body);
}

function gagal(res, message, status = 400, code = 'BAD_REQUEST', errors = null) {
  const body = { success: false, message, code };
  if (errors) body.errors = errors;
  return res.status(status).json(body);
}

module.exports = { sukses, gagal };
