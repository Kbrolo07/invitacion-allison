export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Método no permitido' });
  }

  const baseUrl = process.env.NOCODB_BASE_URL;
  const tableId = process.env.NOCODB_TABLE_ID;
  const apiToken = process.env.NOCODB_API_TOKEN;

  if (!baseUrl || !tableId || !apiToken) {
    return res.status(500).json({
      ok: false,
      error: 'Faltan variables de entorno de NocoDB en Vercel',
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;

    if (!body?.nombre || !body.nombre.trim()) {
      return res.status(400).json({ ok: false, error: 'El nombre es obligatorio' });
    }

    const cleanBase = baseUrl.replace(/\/$/, '');
    const response = await fetch(`${cleanBase}/api/v2/tables/${tableId}/records`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xc-token': apiToken,
      },
      body: JSON.stringify({
        fecha: new Date().toLocaleString('es-GT', { timeZone: 'America/Guatemala' }),
        nombre: body.nombre.trim(),
        asistencia: body.asistencia || 'Sí',
        cantidad: Number(body.cantidad ?? 0),
        acompanantes: (body.acompanantes || '').trim(),
        invitado_url: (body.invitadoUrl || '').trim(),
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({ ok: false, error: errText });
    }

    const data = await response.json();
    return res.status(200).json({ ok: true, id: data?.Id ?? null });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
