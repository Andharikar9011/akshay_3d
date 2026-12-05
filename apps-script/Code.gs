/**
 * Quanta Computers: catalogue, accounts, saved builds and quotes.
 * Deploy as a web app (see README.md in this folder).
 *
 * Script properties needed:
 *   CATALOGUE_SHEET_ID  the owner's product sheet (tab "Products")
 *   CUSTOMER_SHEET_ID   a SEPARATE private sheet, shared with nobody but the owner
 */

var QUOTE_VALID_DAYS = 7;
var SESSION_DAYS = 30;
var CATEGORIES = ['cabinet', 'motherboard', 'cpu', 'psu', 'ram', 'storage', 'gpu', 'cooler', 'fan'];
var MAX_QTY = { ram: 4, storage: 4, gpu: 4, fan: 3 };

var PRODUCT_COLUMNS = ['id', 'active', 'category', 'brand', 'name', 'short_specs', 'price_inr', 'price_digits', 'stock',
  'model_file', 'generic_model', 'image', 'socket', 'memory_type', 'form_factor', 'max_board_size',
  'max_gpu_length_mm', 'max_cooler_height_mm', 'gpu_length_mm', 'cooler_height_mm', 'power_draw_w', 'psu_watts',
  'size_w', 'size_h', 'size_d', 'ram_sticks', 'storage_type', 'gpu_scale', 'gpu_fans', 'cooler_type', 'fan_count'];

var CUSTOMER_TABS = {
  Users: ['username', 'full_name', 'mobile', 'email', 'password', 'consent_at', 'created_at'],
  Sessions: ['token_hash', 'username', 'expires_at'],
  Builds: ['username', 'key', 'record_json', 'saved_at'],
  Quotes: ['quote_id', 'revision', 'created_at', 'valid_until', 'username', 'name', 'mobile', 'email', 'items_json', 'total', 'warnings', 'build_code', 'status', 'whatsapp_opened_at']
};

/* ---------- run once from the editor ---------- */
function setup() {
  var customers = SpreadsheetApp.openById(prop_('CUSTOMER_SHEET_ID'));
  Object.keys(CUSTOMER_TABS).forEach(function (name) {
    var tab = customers.getSheetByName(name) || customers.insertSheet(name);
    if (tab.getLastRow() === 0) tab.appendRow(CUSTOMER_TABS[name]);
    tab.setFrozenRows(1);
  });
  customers.getSheetByName('Users').hideColumns(CUSTOMER_TABS.Users.indexOf('password') + 1);

  var catalogue = SpreadsheetApp.openById(prop_('CATALOGUE_SHEET_ID'));
  var products = catalogue.getSheetByName('Products') || catalogue.insertSheet('Products');
  if (products.getLastRow() === 0) products.appendRow(PRODUCT_COLUMNS);
  products.setFrozenRows(1);
  if (!catalogue.getSheetByName('errors')) catalogue.insertSheet('errors');
}

/* ---------- web app ---------- */
function doGet() {
  return json_({ ok: true, service: 'quanta' });
}

function doPost(e) {
  try {
    var text = e && e.postData && e.postData.contents;
    if (!text || text.length > 20000) throw userError_('Bad request.');
    var body = JSON.parse(text);
    var actions = {
      catalogue: catalogue_, signUp: signUp_, logIn: logIn_, signOut: signOut_,
      requestReset: requestReset_, resetPassword: resetPassword_,
      saveBuild: saveBuild_, listBuilds: listBuilds_, quote: quote_, quoteSent: quoteSent_
    };
    if (!Object.prototype.hasOwnProperty.call(actions, body.action)) throw userError_('Unknown request.');
    if (body.website) throw userError_('Request rejected.'); // spam trap: real visitors leave it empty
    var result = actions[body.action](body) || {};
    result.ok = true;
    return json_(result);
  } catch (error) {
    if (!error.forUser) console.error(error);
    return json_({ ok: false, error: error.forUser ? error.message : 'Something went wrong. Please try again.' });
  }
}

/* ---------- catalogue ---------- */
function readProducts_() {
  var book = SpreadsheetApp.openById(prop_('CATALOGUE_SHEET_ID'));
  var rows = rows_(book.getSheetByName('Products'));
  var products = [];
  var errors = [];
  var seen = {};
  rows.forEach(function (r) {
    if (String(r.active).toLowerCase() !== 'yes') return;
    var id = String(r.id).trim();
    var category = String(r.category).trim().toLowerCase();
    var price = Number(r.price_inr);
    var problem = !/^[A-Za-z0-9_-]+$/.test(id) ? 'id must use only letters, numbers, - and _'
      : seen[id] ? 'duplicate id'
      : CATEGORIES.indexOf(category) < 0 ? 'unknown category'
      : !(price > 0) ? 'missing price'
      : !r.name ? 'missing name' : '';
    if (problem) { errors.push([r.row_, id, problem]); return; }
    seen[id] = true;
    products.push({ id: id, category: category, price: price, row: r });
  });
  return { book: book, products: products, errors: errors };
}

function catalogue_() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('catalogue');
  if (hit) return { products: JSON.parse(hit) };

  var data = readProducts_();
  var tab = data.book.getSheetByName('errors');
  if (tab) {
    tab.clearContents();
    var report = [['row', 'id', 'problem']].concat(data.errors);
    tab.getRange(1, 1, report.length, 3).setValues(report);
  }
  var products = data.products.map(publicProduct_);
  var packed = JSON.stringify(products);
  if (packed.length < 95000) cache.put('catalogue', packed, 300);
  return { products: products };
}

/** What the browser is allowed to see. The real price never leaves this script here. */
function publicProduct_(p) {
  var r = p.row;
  var compat = {};
  var model = {};
  function put(target, key, value, numeric) {
    if (value === '' || value == null) return;
    target[key] = numeric ? Number(value) : String(value).trim();
  }
  if (p.category === 'cooler' && r.socket) compat.sockets = split_(r.socket);
  else put(compat, 'socket', r.socket);
  put(compat, 'memoryType', r.memory_type);
  put(compat, 'formFactor', r.form_factor);
  put(compat, 'maxBoardSize', r.max_board_size);
  put(compat, 'maxGpuLengthMm', r.max_gpu_length_mm, true);
  put(compat, 'maxCoolerHeightMm', r.max_cooler_height_mm, true);
  put(compat, 'gpuLengthMm', r.gpu_length_mm, true);
  put(compat, 'coolerHeightMm', r.cooler_height_mm, true);
  put(compat, 'powerDrawW', r.power_draw_w, true);
  put(compat, 'psuWatts', r.psu_watts, true);
  put(model, 'glb', r.model_file);
  put(model, 'sticks', r.ram_sticks, true);
  put(model, 'scale', r.gpu_scale, true);
  put(model, 'fans', r.gpu_fans, true);
  put(model, 'count', r.fan_count, true);
  put(model, 'type', p.category === 'storage' ? r.storage_type : r.cooler_type);
  if (r.size_w && r.size_h && r.size_d) model.size = [Number(r.size_w), Number(r.size_h), Number(r.size_d)];
  return {
    id: p.id, category: p.category, brand: String(r.brand), name: String(r.name),
    shortSpecs: split_(r.short_specs, ';'), compat: compat, model: model,
    priceMasked: mask_(Number(r.price_digits) || String(Math.round(p.price)).length),
    stock: String(r.stock || '').toLowerCase(), image: String(r.image || '')
  };
}

/** Built from the digit count only. */
function mask_(digits) {
  if (!(digits >= 4 && digits <= 9)) return 'Price on quote';
  var left = digits - 3;
  var groups = [];
  while (left > 0) { var n = Math.min(2, left); groups.unshift(new Array(n + 1).join('★')); left -= n; }
  return '₹ ' + groups.join(',') + ',999';
}

/* ---------- accounts ----------
 * The client chose to keep passwords as entered (spec section 10.4).
 * To move to salted hashes later, change only encodePassword_ and passwordMatches_
 * (and convert the existing column).
 */
function encodePassword_(password) { return password; }
function passwordMatches_(stored, given) { return String(stored) === String(given); }

function signUp_(b) {
  limit_('signup', 'all', 60, 3600);
  var username = clean_(b.username, 30);
  var fullName = clean_(b.fullName, 80);
  var mobile = String(b.mobile || '');
  var email = clean_(b.email, 120).toLowerCase();
  var password = String(b.password || '');
  if (!/^[A-Za-z0-9._-]{3,30}$/.test(username)) throw userError_('Choose a different username.');
  if (fullName.length < 2 || !/^[6-9]\d{9}$/.test(mobile) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw userError_('Check your details.');
  if (password.length < 8 || password.length > 100) throw userError_('Choose a password of 8 to 100 characters.');
  if (b.consent !== true) throw userError_('Consent is required to create an account.');
  return locked_(function () {
    if (findUser_(username)) throw userError_('That username is already taken.');
    var now = new Date().toISOString();
    append_('Users', [username, fullName, mobile, email, encodePassword_(password), now, now]);
    return { session: openSession_({ username: username, fullName: fullName, mobile: mobile, email: email }) };
  });
}

function logIn_(b) {
  var username = clean_(b.username, 30);
  limit_('login', username.toLowerCase(), 8, 900);
  limit_('login', 'all', 300, 900);
  var user = findUser_(username);
  if (!user || !passwordMatches_(user.password, b.password)) throw userError_('Wrong username or password.');
  return { session: locked_(function () { return openSession_(profile_(user)); }) };
}

function signOut_(b) {
  var hash = hash_(b.token);
  locked_(function () {
    var tab = tab_('Sessions');
    rows_(tab).reverse().forEach(function (r) { if (r.token_hash === hash) tab.deleteRow(r.row_); });
  });
}

function requestReset_(b) {
  var username = clean_(b.username, 30);
  limit_('reset', username.toLowerCase(), 3, 3600);
  limit_('reset', 'all', 40, 3600);
  var user = findUser_(username);
  if (user) {
    var code = String(100000 + (parseInt(Utilities.getUuid().replace(/-/g, '').slice(0, 8), 16) % 900000));
    CacheService.getScriptCache().put('code:' + username.toLowerCase(), code, 900);
    MailApp.sendEmail(String(user.email), 'Your Quanta password reset code',
      'Your code is ' + code + '. It works for 15 minutes. If you did not ask for it, ignore this email.');
  }
  // Same answer either way, so usernames cannot be probed.
}

function resetPassword_(b) {
  var username = clean_(b.username, 30);
  limit_('code', username.toLowerCase(), 6, 900);
  var cache = CacheService.getScriptCache();
  var expected = cache.get('code:' + username.toLowerCase());
  if (!expected || expected !== String(b.code)) throw userError_('That code is wrong or has expired.');
  var password = String(b.password || '');
  if (password.length < 8 || password.length > 100) throw userError_('Choose a password of 8 to 100 characters.');
  locked_(function () {
    var user = findUser_(username);
    if (!user) throw userError_('That code is wrong or has expired.');
    tab_('Users').getRange(user.row_, CUSTOMER_TABS.Users.indexOf('password') + 1).setValue(asText_(encodePassword_(password)));
    cache.remove('code:' + username.toLowerCase());
    var sessions = tab_('Sessions');
    rows_(sessions).reverse().forEach(function (r) {
      if (String(r.username).toLowerCase() === username.toLowerCase()) sessions.deleteRow(r.row_);
    });
  });
}

function openSession_(user) {
  var token = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
  var expires = Date.now() + SESSION_DAYS * 86400000;
  append_('Sessions', [hash_(token), user.username, new Date(expires).toISOString()]);
  return { token: token, expires: expires, user: user };
}

function userFor_(token) {
  if (!token) return null;
  var hash = hash_(token);
  var found = rows_(tab_('Sessions')).filter(function (r) { return r.token_hash === hash && new Date(r.expires_at) > new Date(); })[0];
  return found ? findUser_(String(found.username)) : null;
}

function requireUser_(token) {
  var user = userFor_(token);
  if (!user) throw userError_('Please log in again.');
  return user;
}

function findUser_(username) {
  var name = String(username).toLowerCase();
  return rows_(tab_('Users')).filter(function (r) { return String(r.username).toLowerCase() === name; })[0] || null;
}

function profile_(u) {
  return { username: String(u.username), fullName: String(u.full_name), mobile: String(u.mobile), email: String(u.email) };
}

/* ---------- saved builds ---------- */
function saveBuild_(b) {
  var user = requireUser_(b.token);
  limit_('save', String(user.username), 60, 3600);
  var record = b.record || {};
  var packed = JSON.stringify(record);
  if (!record.key || packed.length > 4000 || !/^\/(?!\/)/.test(String(record.link))) throw userError_('That build could not be saved.');
  locked_(function () {
    var tab = tab_('Builds');
    rows_(tab).reverse().forEach(function (r) {
      if (r.username === user.username && String(r.key) === String(record.key)) tab.deleteRow(r.row_);
    });
    append_('Builds', [user.username, record.key, packed, new Date().toISOString()]);
  });
}

function listBuilds_(b) {
  var user = requireUser_(b.token);
  var builds = rows_(tab_('Builds'))
    .filter(function (r) { return r.username === user.username; })
    .map(function (r) { return JSON.parse(r.record_json); })
    .reverse().slice(0, 30);
  return { builds: builds };
}

/* ---------- quotes ---------- */
function quote_(b) {
  var user = userFor_(b.token);
  var customer = b.customer || {};
  var name = clean_(customer.name, 80);
  var mobile = String(customer.mobile || '');
  var email = clean_(customer.email, 120);
  if (name.length < 2 || !/^[6-9]\d{9}$/.test(mobile)) throw userError_('Enter your name and a valid mobile number.');
  limit_('quote', mobile, 10, 3600);
  limit_('quote', 'all', 200, 3600);

  var wanted = Array.isArray(b.items) ? b.items.slice(0, CATEGORIES.length) : [];
  if (!wanted.length) throw userError_('Choose at least one part.');
  var byId = {};
  readProducts_().products.forEach(function (p) { byId[p.id] = p; });
  var used = {};
  var items = wanted.map(function (w) {
    var p = byId[String(w.id)];
    if (!p || used[p.category]) throw userError_('A selected part is no longer available. Please reload the page.');
    used[p.category] = true;
    var qty = Math.min(MAX_QTY[p.category] || 1, Math.max(1, Math.round(Number(w.qty) || 1)));
    return { id: p.id, name: String(p.row.name), qty: qty, price: p.price };
  });
  var total = items.reduce(function (sum, i) { return sum + i.price * i.qty; }, 0);
  var warnings = (Array.isArray(b.warnings) ? b.warnings : []).slice(0, 12).map(function (w) { return clean_(w, 300); }).join('\n');
  var now = new Date();
  var validUntil = new Date(now.getTime() + QUOTE_VALID_DAYS * 86400000);

  return locked_(function () {
    // A revision keeps its ID only if it belongs to the same mobile number.
    var earlier = b.quoteId ? rows_(tab_('Quotes')).filter(function (r) { return r.quote_id === b.quoteId && String(r.mobile) === mobile; }) : [];
    var id = earlier.length ? String(b.quoteId) : 'QC-' + Utilities.getUuid().replace(/-/g, '').slice(0, 8).toUpperCase();
    append_('Quotes', [id, earlier.length + 1, now.toISOString(), validUntil.toISOString(), user ? user.username : '', name, mobile, email,
      JSON.stringify(items), total, warnings, clean_(b.code, 500), 'created', '']);
    return {
      quote: {
        quoteId: id, revised: earlier.length > 0, createdAt: now.toISOString(), validUntil: validUntil.toISOString(),
        items: items.map(function (i) { return { id: i.id, qty: i.qty, price: i.price }; }), total: total
      }
    };
  });
}

/** The visitor opened WhatsApp. Delivery itself cannot be confirmed with click-to-chat. */
function quoteSent_(b) {
  limit_('sent', 'all', 300, 3600);
  locked_(function () {
    var tab = tab_('Quotes');
    var latest = rows_(tab).filter(function (r) { return r.quote_id === b.quoteId; }).pop();
    if (latest) tab.getRange(latest.row_, CUSTOMER_TABS.Quotes.indexOf('whatsapp_opened_at') + 1).setValue(new Date().toISOString());
  });
}

/* ---------- helpers ---------- */
function prop_(name) {
  var value = PropertiesService.getScriptProperties().getProperty(name);
  if (!value) throw new Error('Missing script property ' + name);
  return value;
}
function tab_(name) { return SpreadsheetApp.openById(prop_('CUSTOMER_SHEET_ID')).getSheetByName(name); }

function rows_(tab) {
  if (!tab || tab.getLastRow() < 2) return [];
  var values = tab.getDataRange().getValues();
  var head = values.shift();
  return values.map(function (line, i) {
    var row = { row_: i + 2 };
    head.forEach(function (h, c) { row[String(h).trim()] = line[c]; });
    return row;
  });
}

// A leading apostrophe stores the value as plain text, so nothing a visitor types runs as a formula.
function asText_(value) { return typeof value === 'number' ? value : "'" + String(value); }
function append_(name, values) { tab_(name).appendRow(values.map(asText_)); SpreadsheetApp.flush(); }
function clean_(value, max) { return String(value == null ? '' : value).trim().slice(0, max); }
function split_(value, separator) {
  return String(value || '').split(separator || ',').map(function (s) { return s.trim(); }).filter(String);
}
function hash_(value) {
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(value || '')));
}
function limit_(kind, who, max, seconds) {
  var cache = CacheService.getScriptCache();
  var key = 'limit:' + kind + ':' + who;
  var count = Number(cache.get(key) || 0) + 1;
  cache.put(key, String(count), seconds);
  if (count > max) throw userError_('Too many attempts. Please try again later.');
}
function locked_(work) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return work(); } finally { lock.releaseLock(); }
}
function userError_(message) { var e = new Error(message); e.forUser = true; return e; }
function json_(value) { return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON); }
