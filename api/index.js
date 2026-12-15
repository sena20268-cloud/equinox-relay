module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Key, Sign');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const commonHeaders = {
    'Accept': 'application/json, text/plain, */*',
    'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
    'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36',
    'Referer': 'https://indodax.com/',
  };

  try {
    const fullUrl = req.url || '';
    const [pathname, rawQuery = ''] = fullUrl.split('?');
    const subPath = pathname.replace(/^\/api\/?/, '');

    if (req.method === 'GET') {
      const q = req.query || {};
      const rawUrl = rawQuery.startsWith('http') ? decodeURIComponent(rawQuery) : null;

      let target =
        q.url ||
        q.target ||
        q.u ||
        q.link ||
        q.proxy ||
        q.fetch ||
        rawUrl ||
        (q.endpoint ? `https://indodax.com${q.endpoint.startsWith('/') ? '' : '/'}${q.endpoint}` : null) ||
        (q.path ? `https://indodax.com${q.path.startsWith('/') ? '' : '/'}${q.path}` : null);

      if (!target && subPath && subPath !== 'index.js') {
        const cleanSub = subPath.startsWith('http')
          ? decodeURIComponent(subPath)
          : `https://indodax.com/${subPath.startsWith('api/') ? subPath : 'api/' + subPath}`;
        target = rawQuery ? `${cleanSub}?${rawQuery}` : cleanSub;
      }

      if (!target) {
        return res.status(200).json({ status: 'EQUINOX VERCEL AKTIF', region: process.env.VERCEL_REGION || 'sin1' });
      }

      const r = await fetch(target, { headers: commonHeaders });
      const text = await r.text();
      res.setHeader('Content-Type', 'application/json');
      return res.status(r.status).send(text);
    }

    let p = {};
    if (typeof req.body === 'string') {
      try { p = JSON.parse(req.body); } catch (_) { p = {}; }
    } else if (req.body && typeof req.body === 'object') {
      p = req.body;
    }

    const targetUrl = p.url || p.target || (subPath && subPath !== 'index.js' && subPath !== 'tapi'
      ? `https://indodax.com/${subPath.startsWith('api/') ? subPath : 'api/' + subPath}`
      : 'https://indodax.com/tapi');

    const isPublicGet =
      p.method === 'GET' ||
      (!p.key && !p.sign && !p.body && !targetUrl.includes('/tapi'));

    if (isPublicGet) {
      const r = await fetch(targetUrl, { headers: commonHeaders });
      const text = await r.text();
      res.setHeader('Content-Type', 'application/json');
      return res.status(r.status).send(text);
    }

    const r = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        ...commonHeaders,
        'Content-Type': 'application/x-www-form-urlencoded',
        'Key': p.key || '',
        'Sign': p.sign || '',
      },
      body: p.body || '',
    });
    const text = await r.text();
    res.setHeader('Content-Type', 'application/json');
    return res.status(r.status).send(text);
  } catch (e) {
    return res.status(500).json({ success: 0, error: e.message });
  }
};
