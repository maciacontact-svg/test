// Validador de nichos · regalo del final de la masterclass.
// POST { clave } → si es correcta devuelve la skill (.zip en base64 + texto de SKILL.md).
// Sin la clave no se entrega nada: el recurso no está en ningún archivo público.
// La clave se puede cambiar sin tocar el repo con la variable de entorno VALIDADOR_CLAVE.
const crypto = require('crypto');
const recurso = require('./_validador-recurso.js');

// SHA-256 de la clave por defecto ya normalizada (sin espacios ni tildes, en minúsculas).
const HASH_DEFECTO = 'ed2482e3ac07c239c82008172148512f98ecbe15bbb8ac9f96841395ada33969';

function normaliza(t) {
  return String(t || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]/g, '');
}
const sha = (t) => crypto.createHash('sha256').update(t).digest('hex');

function esValida(clave) {
  const c = normaliza(clave);
  if (!c) return false;
  const propia = process.env.VALIDADOR_CLAVE;
  const esperado = propia ? sha(normaliza(propia)) : HASH_DEFECTO;
  const a = Buffer.from(sha(c)), b = Buffer.from(esperado);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Usa POST' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const clave = (body && body.clave) || '';

  if (!esValida(clave)) {
    await new Promise((r) => setTimeout(r, 600)); // frena a quien pruebe claves a lo loco
    return res.status(401).json({ ok: false, error: 'Contraseña incorrecta' });
  }
  return res.status(200).json({ ok: true, zip: recurso.zip, skill: recurso.skill, nombre: 'validador-de-nicho.zip' });
};
