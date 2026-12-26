#!/usr/bin/env python3
"""kreatorlab-video-editor · sandbox_ca.py  (imported by render-video.py; not run by hand)

Sandbox certificates. Some cloud sandboxes (the Gemini app, Codex cloud, an office network) send every HTTPS request
through their own proxy. curl and Python trust that proxy because its certificate sits in the system store, but Node
and npm carry their own list, so `npm install` fails with SELF_SIGNED_CERT_IN_CHAIN / UNABLE_TO_VERIFY_LEAF_SIGNATURE
although the internet is there (and keeps retrying for minutes). The fix is to hand the sandbox's own certificate
file to Node and npm. Certificate checking is never switched off.

  python3 sandbox_ca.py        # prints what npm can reach here: NPM OK | NPM OK WITH CA <file> | NPM CERT BLOCKED | NPM OFFLINE
"""
import json, os, re, shutil, subprocess, tempfile, time
from pathlib import Path

# npm / Node messages that mean "reached a server, but its certificate is not trusted"
CERT_ERROR = re.compile(
    r"\b(SELF_SIGNED_CERT_IN_CHAIN|DEPTH_ZERO_SELF_SIGNED_CERT|UNABLE_TO_GET_ISSUER_CERT_LOCALLY|UNABLE_TO_GET_ISSUER_CERT"
    r"|UNABLE_TO_VERIFY_LEAF_SIGNATURE|CERT_UNTRUSTED)\b|self[- ]signed certificate|unable to get local issuer certificate"
    r"|unable to verify the first certificate", re.I)


def is_cert_file(p):
    try:
        p = Path(p)
        return p.is_file() and 200 < p.stat().st_size < 8e6 and "-----BEGIN CERTIFICATE-----" in p.read_text(errors="ignore")
    except Exception:  # noqa: BLE001
        return False


def ca_candidates():
    """Certificate files this machine already has, most specific first: what the sandbox names in its environment, then
    the system bundles, then single certificates an administrator added. KREATORLAB_CA=<file> forces one."""
    out = []

    def add(p):
        if not p or not is_cert_file(p): return
        try: real = str(Path(p).resolve())
        except Exception: real = str(p)  # noqa: BLE001
        if real not in out: out.append(real)

    if os.environ.get("KREATORLAB_CA"):
        add(os.environ["KREATORLAB_CA"]); return out
    add(known_ca())
    for k in ("NODE_EXTRA_CA_CERTS", "CODEX_PROXY_CERT", "SSL_CERT_FILE", "REQUESTS_CA_BUNDLE", "CURL_CA_BUNDLE", "PIP_CERT", "GIT_SSL_CAINFO"):
        add(os.environ.get(k))
    for p in ("/etc/ssl/certs/ca-certificates.crt", "/etc/pki/tls/certs/ca-bundle.crt",
              "/etc/pki/ca-trust/extracted/pem/tls-ca-bundle.pem", "/etc/ssl/ca-bundle.pem", "/etc/ssl/cert.pem"):
        add(p)
    for d in ("/usr/local/share/ca-certificates", "/etc/pki/ca-trust/source/anchors"):
        try: names = sorted(os.listdir(d))
        except OSError: continue
        for n in names[:20]:
            if re.search(r"\.(crt|pem|cer)$", n, re.I): add(os.path.join(d, n))
    return out


def ca_env(file):
    """Environment that makes Node and npm trust the file."""
    return {"NODE_EXTRA_CA_CERTS": file, "npm_config_cafile": file}


def _stores():
    # same files as Kreatorlab Motion Graphics, so one skill's finding serves the other
    return [Path.home() / ".kreatorlab" / "sandbox-ca.json", Path(tempfile.gettempdir()) / "kreatorlab-sandbox-ca.json"]


def remember_ca(file):
    for store in _stores():
        try:
            store.parent.mkdir(parents=True, exist_ok=True)
            store.write_text(json.dumps({"cafile": file, "saved": time.strftime("%Y-%m-%dT%H:%M:%S")}) + "\n")
            return store
        except Exception:  # noqa: BLE001
            continue
    return None


def known_ca():
    """The certificate file later steps should use: the command's own environment first, then what was remembered."""
    for k in ("KREATORLAB_CA", "NODE_EXTRA_CA_CERTS"):
        if os.environ.get(k) and is_cert_file(os.environ[k]): return os.environ[k]
    for store in _stores():
        try:
            f = json.loads(store.read_text()).get("cafile")
            if f and is_cert_file(f): return f
        except Exception:  # noqa: BLE001
            continue
    return None


def node_env(env):
    """Add the remembered certificate to an environment for a Node process (Remotion downloads its browser over HTTPS).
    NODE_EXTRA_CA_CERTS only ADDS to Node's own list, so this is harmless where it is not needed."""
    f = known_ca()
    if f: env.setdefault("NODE_EXTRA_CA_CERTS", f)
    return env


def npm_probe(env, timeout=40):
    """One small registry request without retries -> (ok, output tail). Fast where `npm install` would hang for minutes.
    It runs on an empty throw-away cache: with the normal cache npm answers a blocked request from an old copy and the
    probe would say "fine" on a machine where the install then fails."""
    npm = shutil.which("npm")
    if not npm: return False, "npm not found"
    cache = tempfile.mkdtemp(prefix="kreatorlab-npm-probe-")
    try:
        r = subprocess.run([npm, "view", "remotion", "version", "--prefer-online", "--fetch-retries=0",
                            "--fetch-timeout=15000", "--no-update-notifier", "--cache", cache],
                           capture_output=True, text=True, env=env, timeout=timeout)
    except subprocess.TimeoutExpired:
        return False, "timeout: the npm registry did not answer"
    except Exception as ex:  # noqa: BLE001
        return False, str(ex)
    finally:
        shutil.rmtree(cache, ignore_errors=True)
    return r.returncode == 0, (r.stdout + r.stderr)[-1500:]


def npm_ready(log=print, base=None):
    """-> (state, env, detail).
    "ok":      npm reaches the registry with `env` (which carries the sandbox certificate when one was needed).
    "cert":    a server answers, but no certificate file on this machine makes npm trust it.
    "offline": the registry cannot be reached at all."""
    env = dict(base if base is not None else os.environ)
    ok, out = npm_probe(env)
    if ok: return "ok", env, ""
    if not CERT_ERROR.search(out):
        lines = [l.strip() for l in out.splitlines() if l.strip()]
        tell = next((l for l in lines if re.search(r"ENOTFOUND|EAI_AGAIN|ECONNRE|ETIMEDOUT|ENETUNREACH|EHOSTUNREACH|E40\d|E50\d|timeout|network", l, re.I)), None)
        return "offline", env, (tell or (lines[-1] if lines else "no answer"))[:300]
    log("npm does not trust this sandbox's HTTPS certificate -> trying the certificate files this machine already has "
        "(checking is NOT switched off)")
    tried = ca_candidates()[:6]
    for f in tried:
        e2 = {**env, **ca_env(f)}
        ok, out2 = npm_probe(e2)
        if ok:
            remember_ca(f); log(f"npm works with {f}")
            return "ok", e2, f
        out = out2 or out
    return "cert", env, f"tried {len(tried)} certificate file(s): {', '.join(tried) or 'none found'}"


if __name__ == "__main__":
    state, _, detail = npm_ready(lambda *a: print("[sandbox-ca]", *a))
    print({"ok": f"NPM OK WITH CA {detail}" if detail else "NPM OK", "cert": f"NPM CERT BLOCKED ({detail})",
           "offline": f"NPM OFFLINE ({detail})"}[state])
