// Vibe Cart live-mode backend.
// Signs in to Swiggy's official Food MCP server (OAuth 2.1 + PKCE, dynamic client
// registration) and exposes one small REST route per tool for the app's pages.
// Tokens live only in this process's memory. They are never logged, written to disk
// or sent to the browser.
import http from 'node:http';
import crypto from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { exec } from 'node:child_process';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { UnauthorizedError } from '@modelcontextprotocol/sdk/client/auth.js';
import { readMood, MOOD_MODEL } from './mood.js';
import vm from 'node:vm';
// The delivery pricing model, the same file the pages use (it sets globalThis.VCPricing).
const Pricing = vm.runInNewContext(await readFile(new URL('../assets/pricing.js', import.meta.url), 'utf8') + ';VCPricing', {});

const PORT = Number(process.env.PORT || 8787);
const MCP_URL = process.env.SWIGGY_MCP_URL || 'https://mcp.swiggy.com/food';
const ALLOW_REAL_ORDERS = process.env.ALLOW_REAL_ORDERS === 'true';
const OPEN_BROWSER = process.env.OPEN_BROWSER !== 'false';
const ORIGIN = `http://localhost:${PORT}`;
const CART_CAP = 1000; // Builders Club v1 cap on to_pay, per the order-food recipe

// ---- OAuth client provider (memory only) ----
const mem = {};
const provider = {
  get redirectUrl() { return `${ORIGIN}/callback`; },
  get clientMetadata() {
    return {
      client_name: 'Vibe Cart (student prototype)',
      redirect_uris: [`${ORIGIN}/callback`],
      grant_types: ['authorization_code', 'refresh_token'],
      response_types: ['code'],
      token_endpoint_auth_method: 'none',
      scope: 'mcp:tools',
    };
  },
  state() { return (mem.state = crypto.randomBytes(16).toString('hex')); },
  clientInformation() { return mem.client; },
  saveClientInformation(info) { mem.client = info; },
  tokens() { return mem.tokens; },
  saveTokens(t) { mem.tokens = t; },
  redirectToAuthorization(url) {
    mem.authUrl = url.toString();
    console.log('\nSign in to Swiggy in your browser (phone number + OTP):\n' + mem.authUrl + '\n');
    if (OPEN_BROWSER) openBrowser(mem.authUrl);
  },
  saveCodeVerifier(v) { mem.verifier = v; },
  codeVerifier() { return mem.verifier; },
  invalidateCredentials(scope) {
    if (scope === 'all' || scope === 'tokens') delete mem.tokens;
    if (scope === 'all' || scope === 'client') delete mem.client;
    if (scope === 'all' || scope === 'verifier') delete mem.verifier;
  },
};

function openBrowser(url) {
  const cmd = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'start ""' : 'xdg-open';
  exec(`${cmd} "${url.replace(/"/g, '')}"`, () => {});
}

// ---- MCP connection ----
let client = null;
let pending = null; // the transport waiting for the OAuth callback

async function connect() {
  const transport = new StreamableHTTPClientTransport(new URL(MCP_URL), { authProvider: provider });
  const c = new Client({ name: 'vibe-cart', version: '1.0.0' });
  try {
    await c.connect(transport);
    client = c;
    pending = null;
    const { tools } = await c.listTools();
    console.log(`Connected to ${MCP_URL}. Tools available to you: ${tools.map(t => t.name).join(', ')}`);
    return true;
  } catch (e) {
    if (e instanceof UnauthorizedError) { pending = transport; return false; }
    throw e;
  }
}

// Read structuredContent; fall back to the JSON envelope in content (docs: "Read tool results").
function readToolData(result) {
  const structured = result.structuredContent;
  const text = result.content?.find(b => b.type === 'text')?.text;
  let envelope;
  try { envelope = text ? JSON.parse(text) : undefined; } catch { /* prose summary */ }
  const failed = p => p?.success === false && p?.error != null;
  if (result.isError || failed(structured) || failed(envelope)) {
    const error = structured?.error ?? envelope?.error;
    throw new Error(error?.message ?? (typeof error === 'string' ? error : text) ?? 'Tool call failed');
  }
  if (structured && Object.keys(structured).length) return structured;
  if (envelope && typeof envelope === 'object') {
    const { success, message, data, ...rest } = envelope;
    if (data === undefined) return rest;
    return data && typeof data === 'object' && !Array.isArray(data) ? { ...rest, ...data } : data;
  }
  throw new Error('Tool result has no machine-readable payload');
}

async function callTool(name, args) {
  if (!client) throw Object.assign(new Error('Not signed in to Swiggy'), { status: 401 });
  try {
    return readToolData(await client.callTool({ name, arguments: args }));
  } catch (e) {
    if (e instanceof UnauthorizedError) { client = null; throw Object.assign(new Error('Swiggy sign-in expired. Sign in again.'), { status: 401 }); }
    throw e;
  }
}

// ---- input checks: only these tools, only these arguments ----
const str = v => typeof v === 'string' && v.length > 0 && v.length < 200;
const num = v => typeof v === 'number' && Number.isFinite(v);
const location = a => (str(a.addressId) ? { addressId: a.addressId }
  : num(a.latitude) && num(a.longitude) ? { latitude: a.latitude, longitude: a.longitude } : null);
const bad = m => { throw Object.assign(new Error(m), { status: 400 }); };

const TOOLS = {
  get_addresses: a => (num(a.page) ? { page: a.page } : {}),
  search_restaurants: a => {
    if (!str(a.query)) bad('query is required');
    return { query: a.query, ...(location(a) || bad('addressId or latitude/longitude is required')) };
  },
  search_menu: a => {
    if (!str(a.query)) bad('query is required');
    return { query: a.query, ...(location(a) || {}), ...(a.vegFilter === 1 ? { vegFilter: 1 } : {}),
      ...(str(a.restaurantIdOfAddedItem) ? { restaurantIdOfAddedItem: a.restaurantIdOfAddedItem } : {}), ...(num(a.offset) ? { offset: a.offset } : {}) };
  },
  create_address: a => {
    const req = ['fullAddress', 'addressLine', 'city', 'postalCode', 'userName', 'userPhone'];
    for (const k of req) if (!str(a[k])) bad(`${k} is required`);
    if (!/^\d{10}$/.test(a.userPhone)) bad('userPhone must be 10 digits');
    if (!/^\d{6}$/.test(a.postalCode)) bad('postalCode must be 6 digits');
    if (!['HOME', 'WORK', 'OFFICE', 'FRIENDS_AND_FAMILY', 'OTHER'].includes(a.addressCategory)) bad('addressCategory is not valid');
    return { fullAddress: a.fullAddress, addressLine: a.addressLine, addressLine2: typeof a.addressLine2 === 'string' ? a.addressLine2.slice(0, 199) : '',
      city: a.city, postalCode: a.postalCode, addressCategory: a.addressCategory, userName: a.userName, userPhone: a.userPhone,
      ...(str(a.addressTag) ? { addressTag: a.addressTag } : {}), ...(num(a.latitude) && num(a.longitude) ? { latitude: a.latitude, longitude: a.longitude } : {}) };
  },
  get_restaurant_menu: a => {
    if (!str(a.restaurantId)) bad('restaurantId is required');
    return { restaurantId: a.restaurantId, ...(location(a) || bad('addressId or latitude/longitude is required')),
      ...(num(a.page) ? { page: a.page } : {}), ...(num(a.pageSize) ? { pageSize: Math.min(8, a.pageSize) } : {}) };
  },
  get_food_orders: a => {
    if (!str(a.addressId)) bad('addressId is required');
    return { addressId: a.addressId, ...(num(a.orderCount) ? { orderCount: Math.max(1, Math.min(15, Math.round(a.orderCount))) } : {}) };
  },
  update_food_cart: a => {
    if (!str(a.restaurantId)) bad('restaurantId is required');
    if (!Array.isArray(a.cartItems) || !a.cartItems.length || a.cartItems.length > 10) bad('cartItems must have 1 to 10 items');
    const cartItems = a.cartItems.map(i => {
      if (!str(i?.menu_item_id) || !Number.isInteger(i.quantity) || i.quantity < 1 || i.quantity > 10) bad('each cart item needs menu_item_id and quantity 1-10');
      return { menu_item_id: i.menu_item_id, quantity: i.quantity };
    });
    return { restaurantId: a.restaurantId, cartItems, ...(str(a.restaurantName) ? { restaurantName: a.restaurantName } : {}),
      ...(location(a) || bad('addressId or latitude/longitude is required')) };
  },
  flush_food_cart: () => ({}),
  fetch_food_coupons: a => {
    if (!str(a.restaurantId) || !str(a.addressId)) bad('restaurantId and addressId are required');
    return { restaurantId: a.restaurantId, addressId: a.addressId, ...(str(a.couponCode) ? { couponCode: a.couponCode } : {}) };
  },
  apply_food_coupon: a => {
    if (!str(a.couponCode) || !str(a.addressId)) bad('couponCode and addressId are required');
    return { couponCode: a.couponCode, addressId: a.addressId };
  },
  get_payment_options: a => (str(a.addressId) ? { addressId: a.addressId } : {}),
  get_food_cart: a => {
    if (!str(a.addressId)) bad('addressId is required');
    return { addressId: a.addressId, ...(str(a.restaurantName) ? { restaurantName: a.restaurantName } : {}) };
  },
  place_food_order: a => {
    if (!ALLOW_REAL_ORDERS) throw Object.assign(new Error('Real ordering is turned off on this server (ALLOW_REAL_ORDERS is not true).'), { status: 403 });
    if (a.confirm !== true) bad('confirm: true is required');
    if (!str(a.addressId) || !str(a.paymentMethod)) bad('addressId and paymentMethod are required');
    return { addressId: a.addressId, paymentMethod: a.paymentMethod };
  },
  track_food_order: a => (str(a.orderId) ? { orderId: a.orderId } : {}),
  get_food_order_details: a => (str(a.orderId) ? { orderId: a.orderId } : bad('orderId is required')),
  get_food_delivery_status: a => (str(a.orderId) ? { orderId: a.orderId } : bad('orderId is required')),
};

async function runTool(name, body) {
  const args = TOOLS[name](body || {});
  if (name === 'place_food_order') {
    // Re-check the live cart right before placing: payment method must be offered, total under the cap.
    const cart = await callTool('get_food_cart', { addressId: args.addressId });
    const toPay = cart?.data?.pricing?.to_pay;
    if (!(toPay > 0)) bad('The Swiggy cart is empty.');
    if (toPay > CART_CAP) bad(`Cart total ₹${toPay} is over the ₹${CART_CAP} cap.`);
    if (!(cart.availablePaymentMethods || []).includes(args.paymentMethod)) bad('That payment method is not offered for this cart.');
    console.log(`Placing a REAL order: ₹${toPay}, ${args.paymentMethod}`);
    // Never retried: place_food_order is not idempotent.
  }
  return callTool(name, args);
}

// ---- HTTP ----
const allowedOrigin = o => /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o || '');
function send(res, status, body, origin) {
  const h = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
  if (allowedOrigin(origin)) Object.assign(h, { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' });
  res.writeHead(status, h);
  res.end(JSON.stringify(body));
}
async function readBody(req) {
  let size = 0; const chunks = [];
  for await (const c of req) { size += c.length; if (size > 32 * 1024) bad('Request too large'); chunks.push(c); }
  if (!chunks.length) return {};
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { bad('Body must be JSON'); }
}

const HTML = 'text/html; charset=utf-8';
const STATIC = {
  '/index.html': HTML, '/login.html': HTML, '/checkout.html': HTML, '/done.html': HTML,
  '/assets/app.css': 'text/css; charset=utf-8',
  '/assets/app.js': 'text/javascript; charset=utf-8',
  '/assets/pricing.js': 'text/javascript; charset=utf-8',
  '/pricing.html': HTML,
  '/assets/fixtures.js': 'text/javascript; charset=utf-8',
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, ORIGIN);
  const origin = req.headers.origin;
  try {
    if (req.method === 'OPTIONS') {
      if (!allowedOrigin(origin)) { res.writeHead(403); return res.end(); }
      res.writeHead(204, { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET,POST', 'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin' });
      return res.end();
    }
    // Every POST must come from the app itself: no foreign Origin, and a JSON content type, which makes a
    // browser on any other site ask first (and be refused above). Stops other sites from calling tools,
    // spending AI credits or attempting an order through this server.
    if (req.method === 'POST' && ((origin && !allowedOrigin(origin)) || !/^application\/json\b/i.test(req.headers['content-type'] || ''))) {
      return send(res, 403, { success: false, error: { message: 'Requests must come from the Vibe Cart app (localhost, JSON).' } }, origin);
    }
    // The app's own static files, and nothing else: a fixed list, so no path from the URL ever reaches the disk.
    const file = STATIC[url.pathname === '/' ? '/index.html' : url.pathname];
    if (req.method === 'GET' && file) {
      const body = await readFile(new URL('..' + (url.pathname === '/' ? '/index.html' : url.pathname), import.meta.url));
      res.writeHead(200, { 'Content-Type': file, 'Cache-Control': 'no-store' });
      return res.end(body);
    }
    if (req.method === 'GET' && url.pathname === '/api/status') {
      return send(res, 200, { signedIn: !!client, allowRealOrders: ALLOW_REAL_ORDERS, server: MCP_URL.replace(/^https?:\/\//, '') }, origin);
    }
    if (req.method === 'GET' && url.pathname === '/auth/start') {
      if (client) { res.writeHead(302, { Location: '/?mode=live' }); return res.end(); }
      mem.authUrl = null;
      await connect();
      if (client) { res.writeHead(302, { Location: '/?mode=live' }); return res.end(); }
      if (!mem.authUrl) throw new Error('Swiggy did not return a sign-in page.');
      res.writeHead(302, { Location: mem.authUrl });
      return res.end();
    }
    if (req.method === 'GET' && url.pathname === '/callback') {
      const code = url.searchParams.get('code');
      if (!code || !pending || url.searchParams.get('state') !== mem.state) {
        res.writeHead(400, { 'Content-Type': 'text/plain' });
        return res.end('Sign-in did not complete (missing code or state mismatch). Go back and try again.');
      }
      await pending.finishAuth(code);
      await connect();
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(`<p style="font:18px system-ui;padding:40px">${client ? 'Signed in to Swiggy. Go back to Vibe Cart and press “I’ve signed in”.' : 'Sign-in failed. Try again.'}</p>`);
    }
    // "Tell us how you feel": Claude reads the text and returns mood tags (see mood.js). Not a Swiggy tool.
    if (req.method === 'POST' && url.pathname === '/api/mood') {
      const body = await readBody(req);
      try { return send(res, 200, { success: true, data: await readMood(body.text) }, origin); }
      catch (e) { console.error(`✕ mood: ${e.message}`); return send(res, e.status || 502, { success: false, error: { message: e.message, code: e.code || 'error' } }, origin); }
    }
    // Delivery price for each slot, from the pricing model (assets/pricing.js). The page shows only the price.
    if (req.method === 'POST' && url.pathname === '/api/delivery') {
      const body = await readBody(req), solo = Number(body.solo), slots = body.slots;
      if (!(solo >= 0 && solo <= 500) || !Array.isArray(slots) || slots.length > 12 || !slots.every(n => Number.isInteger(n) && n >= 0 && n <= 100))
        return send(res, 400, { success: false, error: { message: 'Send solo (rupees) and slots (orders per slot, 0 = free slot).' } }, origin);
      return send(res, 200, { success: true, data: { fees: slots.map(n => (n ? Pricing.poolFee(n, solo) : 0)) } }, origin);
    }
    const m = /^\/api\/([a-z_]+)$/.exec(url.pathname);
    if (req.method === 'POST' && m && TOOLS[m[1]]) {
      const body = await readBody(req);
      console.log(`→ ${m[1]}(${Object.keys(body).filter(k => k !== 'confirm').join(', ')})`);
      const data = await runTool(m[1], body);
      return send(res, 200, { success: true, data }, origin);
    }
    send(res, 404, { success: false, error: { message: 'Not found' } }, origin);
  } catch (e) {
    console.error(`✕ ${url.pathname}: ${e.message}`);
    send(res, e.status || 502, { success: false, error: { message: e.message } }, origin);
  }
});

server.listen(PORT, '127.0.0.1', async () => {
  console.log(`Vibe Cart live mode: ${ORIGIN}/login.html?mode=live`);
  console.log(`Mood reading: ${MOOD_MODEL} (needs ant auth login or ANTHROPIC_API_KEY; falls back to word rules without it)`);
  console.log(`Swiggy MCP server: ${MCP_URL}. Real orders: ${ALLOW_REAL_ORDERS ? 'ON (confirmation still required)' : 'off'}`);
  console.log(`Open ${ORIGIN}/auth/start to sign in to Swiggy.`);
});
