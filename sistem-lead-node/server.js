import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const fields = {
  nama: 120, no_lead: 40, tarikh: 10, sales: 120, alamat: 500,
  jenis_rumah: 100, terima_kunci: 5, bajet: 13, sumber: 100,
};
const columns = Object.keys(fields);
const assets = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
};

function validate(input) {
  const values = {};
  const errors = {};
  for (const [field, limit] of Object.entries(fields)) {
    const value = typeof input?.[field] === 'string' ? input[field].trim() : '';
    values[field] = value;
    if (!value || [...value].length > limit) errors[field] = 'Semak nilai medan ini.';
  }
  const date = new Date(values.tarikh + 'T00:00:00Z');
  if (!/^[1-9][0-9]{3}-[0-9]{2}-[0-9]{2}$/.test(values.tarikh)
      || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== values.tarikh) {
    errors.tarikh = 'Masukkan tarikh yang sah.';
  }
  if (!['Ya', 'Belum'].includes(values.terima_kunci)) errors.terima_kunci = 'Pilih Ya atau Belum.';
  if (!/^[0-9]{1,10}(?:\.[0-9]{1,2})?$/.test(values.bajet)) {
    errors.bajet = 'Masukkan jumlah RM yang sah dengan maksimum dua tempat perpuluhan.';
  }
  return { values, errors };
}

function json(response, status, data) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(data));
}

export function createLeadServer(db) {
  return createServer(async (request, response) => {
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    const path = request.url.split('?')[0];
    try {
      if (request.method === 'GET' && Object.hasOwn(assets, path)) {
        const [file, type] = assets[path];
        const content = await readFile(new URL('./public/' + file, import.meta.url));
        response.writeHead(200, { 'Content-Type': type });
        return response.end(content);
      }
      if (path !== '/api/leads') return json(response, 404, { error: 'Halaman tidak dijumpai.' });
      if (request.method === 'GET') {
        const [rows] = await db.execute('SELECT ' + columns.join(', ') +
          ' FROM leads ORDER BY tarikh DESC, id DESC');
        return json(response, 200, rows);
      }
      if (request.method !== 'POST') return json(response, 405, { error: 'Kaedah tidak disokong.' });
      if (request.headers['content-type']?.split(';')[0] !== 'application/json') {
        return json(response, 415, { error: 'Format data tidak disokong.' });
      }
      const chunks = [];
      let size = 0;
      for await (const chunk of request.iterator({ destroyOnReturn: false })) {
        size += chunk.length;
        if (size > 16384) {
          request.resume();
          return json(response, 413, { error: 'Saiz borang melebihi had.' });
        }
        chunks.push(chunk);
      }
      let input;
      try {
        input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      } catch {
        return json(response, 400, { error: 'Data borang tidak sah.' });
      }
      const { values, errors } = validate(input);
      if (Object.keys(errors).length) return json(response, 422, { errors });
      await db.execute('INSERT INTO leads (' + columns.join(', ') + ') VALUES (' +
        columns.map(() => '?').join(', ') + ')', columns.map(field => values[field]));
      return json(response, 201, { saved: true });
    } catch (error) {
      console.error('Ralat sistem lead:', error.code ?? error.name);
      return json(response, 503, { error: 'Perkhidmatan tidak tersedia. Semak sambungan MySQL dan cuba lagi.' });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { createPool } = await import('mysql2/promise');
  const db = createPool({
    host: process.env.LEAD_DB_HOST || '127.0.0.1',
    port: Number(process.env.LEAD_DB_PORT || 3306),
    user: process.env.LEAD_DB_USER || 'lead_app',
    password: process.env.LEAD_DB_PASSWORD || '',
    database: 'sistem_lead',
    charset: 'utf8mb4',
    dateStrings: true,
  });
  createLeadServer(db).listen(8000, '127.0.0.1', () => {
    console.log('Pengurusan Lead: http://127.0.0.1:8000/');
  });
}
