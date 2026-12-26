// Sandbox certificates (v2.3.1). Shared by preflight.mjs and bootstrap.mjs. Node built-ins only.
//
// Some cloud sandboxes (the Gemini app, Codex cloud, an office network) send every HTTPS request through their own
// proxy. curl and Python trust that proxy because its certificate sits in the system store, but Node and npm carry
// their own list, so npm fails with SELF_SIGNED_CERT_IN_CHAIN although the internet is there. The fix is to hand the
// sandbox's own certificate file to Node, npm and Python. Certificate checking is never switched off.
import {existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, statSync, writeFileSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/** npm / Node error codes that mean "reached a server, but its certificate is not trusted". */
export const CERT_ERROR = /\b(SELF_SIGNED_CERT_IN_CHAIN|DEPTH_ZERO_SELF_SIGNED_CERT|UNABLE_TO_GET_ISSUER_CERT_LOCALLY|UNABLE_TO_GET_ISSUER_CERT|UNABLE_TO_VERIFY_LEAF_SIGNATURE|CERT_UNTRUSTED)\b|self[- ]signed certificate|unable to get local issuer certificate/i;

const isCertFile = (p) => {
  try {
    const st = statSync(p);
    return st.isFile() && st.size > 200 && st.size < 8e6 && readFileSync(p, 'utf8').includes('-----BEGIN CERTIFICATE-----');
  } catch { return false; }
};

/** Certificate files this machine already has, most specific first: what the sandbox names in its environment, then
 * the system bundles, then single certificates an administrator added. KREATORLAB_CA=<file> forces one. */
export function caCandidates() {
  const out = [];
  const add = (p) => {
    if (!p || !isCertFile(p)) return;
    let real = p;
    try { real = realpathSync(p); } catch {}
    if (!out.includes(real)) out.push(real);
  };
  if (process.env.KREATORLAB_CA) { add(process.env.KREATORLAB_CA); return out; }
  for (const k of ['NODE_EXTRA_CA_CERTS', 'CODEX_PROXY_CERT', 'SSL_CERT_FILE', 'REQUESTS_CA_BUNDLE', 'CURL_CA_BUNDLE', 'PIP_CERT', 'GIT_SSL_CAINFO']) add(process.env[k]);
  for (const p of ['/etc/ssl/certs/ca-certificates.crt', '/etc/pki/tls/certs/ca-bundle.crt',
    '/etc/pki/ca-trust/extracted/pem/tls-ca-bundle.pem', '/etc/ssl/ca-bundle.pem', '/etc/ssl/cert.pem']) add(p);
  for (const dir of ['/usr/local/share/ca-certificates', '/etc/pki/ca-trust/source/anchors']) {
    let names = [];
    try { names = readdirSync(dir).sort(); } catch { continue; }
    for (const n of names.slice(0, 20)) if (/\.(crt|pem|cer)$/i.test(n)) add(path.join(dir, n));
  }
  return out;
}

/** Environment that makes Node, npm, pip, Python and curl trust the file. */
export const caEnv = (file) => ({NODE_EXTRA_CA_CERTS: file, npm_config_cafile: file, SSL_CERT_FILE: file,
  REQUESTS_CA_BUNDLE: file, PIP_CERT: file, CURL_CA_BUNDLE: file});

/** One line an agent can put in front of a shell command (bash / zsh; PowerShell agents set the same names). */
export const caPrefix = (file) => `export ${Object.entries(caEnv(file)).map(([k, v]) => `${k}="${v}"`).join(' ')}; `;

const stores = () => [path.join(os.homedir(), '.kreatorlab', 'sandbox-ca.json'), path.join(os.tmpdir(), 'kreatorlab-sandbox-ca.json')];

/** Remember the working file for bootstrap.mjs (best effort: a read-only home falls back to the temp folder). */
export function rememberCa(file) {
  for (const store of stores()) {
    try {
      mkdirSync(path.dirname(store), {recursive: true});
      writeFileSync(store, JSON.stringify({cafile: file, saved: new Date().toISOString()}) + '\n');
      return store;
    } catch {}
  }
  return null;
}

/** The certificate file later steps should use: the command's own environment first, then what preflight remembered. */
export function knownCa() {
  if (process.env.KREATORLAB_CA && isCertFile(process.env.KREATORLAB_CA)) return process.env.KREATORLAB_CA;
  if (process.env.NODE_EXTRA_CA_CERTS && isCertFile(process.env.NODE_EXTRA_CA_CERTS)) return process.env.NODE_EXTRA_CA_CERTS;
  for (const store of stores()) {
    try {
      const {cafile} = JSON.parse(readFileSync(store, 'utf8'));
      if (cafile && isCertFile(cafile)) return cafile;
    } catch {}
  }
  return null;
}

export const hasCaFile = (p) => !!p && existsSync(p) && isCertFile(p);
