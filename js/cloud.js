/* PARADOXICAL | Supabase communication. */

// Public catalogue reads and authenticated admin writes use Supabase REST.
const cloud = window.PX_CLOUD;
const configured = () => Boolean(cloud.url && cloud.key);
async function cloudRequest(path, options = {}, token = cloud.key) {
    if (!configured())
        throw new Error('Cloud configuration is missing. See README.');
    const response = await fetch(cloud.url.replace(/\/$/, '') + path, {
        ...options, signal: options.signal || AbortSignal.timeout(8000), headers: { apikey: cloud.key, Authorization: 'Bearer ' + token,
            ...options.headers }
    });
    if (!response.ok)
        throw new Error('Request failed (' + response.status + '): ' + (await response.text()).slice(0, 200));
    const body = await response.text();
    return body ? JSON.parse(body) : null;
}
async function loadCatalogueImages() {
    if (!configured())
        return;
    const rows = await cloudRequest('/rest/v1/product_images?select=product_id,slot,url');
    for (const row of rows) {
        const product = products.find(p => p.id === row.product_id);
        if (!product || !Number.isInteger(row.slot) || row.slot < 0 || row.slot >= product.images.length)
            continue;
        const prefix = cloud.url.replace(/\/$/, '') + '/storage/v1/object/public/catalogue/';
        if (!row.url.startsWith(prefix) || !/^https:\/\/[^\s"<>]+$/.test(row.url))
            continue;
        product.images[row.slot] = row.url;
        if (row.slot === 0)
            product.image = row.url;
    }
}
