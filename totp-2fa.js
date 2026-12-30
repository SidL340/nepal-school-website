/* ============================================================================
   Shree Nepal Secondary School — RFC 6238 Authenticator App 2FA (TOTP)
   - Pure Web Crypto API (HMAC-SHA-1, 30s time step, 6-digit codes, ±1 skew)
   - CSPRNG 160-bit Base32 secret generation + single-use SHA-256 backup codes
   - Renders QR code strictly locally via lib/qrcode.min.js (zero API leaks!)
   ============================================================================ */
(() => {
  'use strict';

  const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

  function base32Encode(bytes) {
    let bits = 0, value = 0, out = '';
    for (let i = 0; i < bytes.length; i++) {
      value = (value << 8) | bytes[i];
      bits += 8;
      while (bits >= 5) {
        out += B32[(value >>> (bits - 5)) & 31];
        bits -= 5;
      }
    }
    if (bits > 0) out += B32[(value << (5 - bits)) & 31];
    return out;
  }

  function base32Decode(str) {
    const clean = String(str || '').toUpperCase().replace(/[^A-Z2-7]/g, '');
    let bits = 0, value = 0;
    const out = [];
    for (let i = 0; i < clean.length; i++) {
      const idx = B32.indexOf(clean[i]);
      if (idx === -1) continue;
      value = (value << 5) | idx;
      bits += 5;
      if (bits >= 8) {
        out.push((value >>> (bits - 8)) & 255);
        bits -= 8;
      }
    }
    return new Uint8Array(out);
  }

  function generateSecret(byteLen = 20) {
    const bytes = new Uint8Array(byteLen);
    crypto.getRandomValues(bytes);
    return base32Encode(bytes);
  }

  function formatSecret(secret) {
    return String(secret || '').replace(/\s+/g, '').replace(/(.{4})/g, '$1 ').trim();
  }

  function buildOtpAuthUri({ secret, account, issuer = 'SNSS Admin' }) {
    const label = encodeURIComponent(issuer) + ':' + encodeURIComponent(account || 'admin@nepalssb.edu.np');
    return `otpauth://totp/${label}?secret=${encodeURIComponent(secret)}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;
  }

  async function totpAt(secret, counter) {
    const keyBytes = base32Decode(secret);
    const buf = new ArrayBuffer(8);
    const view = new DataView(buf);
    const hi = Math.floor(counter / 0x100000000);
    const lo = counter >>> 0;
    view.setUint32(0, hi, false);
    view.setUint32(4, lo, false);

    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      keyBytes,
      { name: 'HMAC', hash: 'SHA-1' },
      false,
      ['sign']
    );
    const sig = new Uint8Array(await crypto.subtle.sign('HMAC', cryptoKey, buf));
    const offset = sig[sig.length - 1] & 0x0f;
    const bin =
      ((sig[offset] & 0x7f) << 24) |
      ((sig[offset + 1] & 0xff) << 16) |
      ((sig[offset + 2] & 0xff) << 8) |
      (sig[offset + 3] & 0xff);
    return String(bin % 1000000).padStart(6, '0');
  }

  async function verifyTotp(secret, code, windowSteps = 1) {
    const clean = String(code || '').replace(/\s+/g, '');
    if (!/^\d{6}$/.test(clean) || !secret) return false;
    const nowCounter = Math.floor(Date.now() / 1000 / 30);
    for (let w = -windowSteps; w <= windowSteps; w++) {
      const expected = await totpAt(secret, nowCounter + w);
      if (constantTimeEqual(expected, clean)) return true;
    }
    return false;
  }

  function constantTimeEqual(a, b) {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return diff === 0;
  }

  async function sha256Hex(str) {
    const data = new TextEncoder().encode(String(str));
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
    return Array.from(hash).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  function generateBackupCodes(count = 8) {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const codes = [];
    for (let i = 0; i < count; i++) {
      const bytes = new Uint8Array(8);
      crypto.getRandomValues(bytes);
      const raw = Array.from(bytes).map(b => alphabet[b % alphabet.length]).join('');
      codes.push(raw.slice(0, 4) + '-' + raw.slice(4, 8));
    }
    return codes;
  }

  async function hashBackupCodes(codes) {
    const out = [];
    for (const c of codes) out.push(await sha256Hex(c.replace(/[^A-Za-z0-9]/g, '').toUpperCase()));
    return out;
  }

  async function matchBackupCode(code, hashes) {
    if (!Array.isArray(hashes) || !hashes.length) return -1;
    const norm = String(code || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    if (norm.length < 6) return -1;
    const digest = await sha256Hex(norm);
    for (let i = 0; i < hashes.length; i++) {
      if (typeof hashes[i] === 'string' && constantTimeEqual(hashes[i], digest)) return i;
    }
    return -1;
  }

  function renderQrSvg(container, uri, cellSize = 4, margin = 2) {
    if (!container) return false;
    if (typeof window.qrcode !== 'function') {
      container.textContent = 'QR library missing. Enter the manual key below in your Authenticator app.';
      return false;
    }
    const qr = window.qrcode(0, 'M');
    qr.addData(uri);
    qr.make();
    const count = qr.getModuleCount();
    const dim = (count + margin * 2) * cellSize;
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', String(dim));
    svg.setAttribute('height', String(dim));
    svg.setAttribute('viewBox', `0 0 ${dim} ${dim}`);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Authenticator QR code');
    svg.style.background = '#ffffff';
    svg.style.borderRadius = '8px';
    svg.style.display = 'block';
    svg.style.maxWidth = '100%';
    svg.style.height = 'auto';

    const bg = document.createElementNS(svgNS, 'rect');
    bg.setAttribute('width', String(dim));
    bg.setAttribute('height', String(dim));
    bg.setAttribute('fill', '#ffffff');
    svg.appendChild(bg);

    let d = '';
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          const x = (c + margin) * cellSize;
          const y = (r + margin) * cellSize;
          d += `M${x},${y}h${cellSize}v${cellSize}h-${cellSize}z`;
        }
      }
    }
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', d);
    path.setAttribute('fill', '#0e2857');
    svg.appendChild(path);

    container.replaceChildren(svg);
    return true;
  }

  window.SNSSTotp = {
    generateSecret,
    formatSecret,
    buildOtpAuthUri,
    totpAt,
    verifyTotp,
    generateBackupCodes,
    hashBackupCodes,
    matchBackupCode,
    renderQrSvg
  };
})();
