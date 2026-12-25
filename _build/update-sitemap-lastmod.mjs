#!/usr/bin/env node
/**
 * Refresh <lastmod> in sitemap.xml and seo/sitemap-additive.xml from real git commit dates.
 * Google uses lastmod only when it is consistently accurate — stale dates (e.g. a page edited
 * in December still marked July) cause it to distrust the field and re-read the sitemap less often.
 * Run from the site root: node _build/update-sitemap-lastmod.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const ORIGIN = 'https://ionity.co.za/';
const today = new Date().toISOString().slice(0, 10);
const cache = new Map();

function gitDate(relFile) {
  if (cache.has(relFile)) return cache.get(relFile);
  let d = '';
  try {
    d = execFileSync('git', ['log', '-1', '--format=%cs', '--', relFile], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch { d = ''; }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d > today) d = '';
  cache.set(relFile, d);
  return d;
}

function fileFor(url) {
  let p = String(url || '').trim();
  if (!p.startsWith(ORIGIN)) return '';
  p = p.slice(ORIGIN.length).split('#')[0].split('?')[0];
  if (!p) return 'index.html';
  if (p.endsWith('/')) return p + 'index.html';
  return decodeURIComponent(p);
}

function refresh(file) {
  const full = path.join(ROOT, file);
  if (!fs.existsSync(full)) { console.log('skip (missing):', file); return; }
  let xml = fs.readFileSync(full, 'utf8');
  let updated = 0, kept = 0, missing = [];
  xml = xml.replace(/<url>([\s\S]*?)<\/url>/g, (block) => {
    const loc = (block.match(/<loc>\s*([^<\s]+)\s*<\/loc>/) || [])[1] || '';
    const rel = fileFor(loc);
    const f = rel ? path.join(ROOT, ...rel.split('/')) : '';
    const gd = rel && fs.existsSync(f) ? gitDate(rel) : '';
    if (!gd) { kept++; if (loc) missing.push(loc); return block; }
    const cur = (block.match(/<lastmod>\s*([^<]+)\s*<\/lastmod>/) || [])[1] || '';
    if (cur === gd) return block;
    updated++;
    if (/<lastmod>/.test(block)) return block.replace(/<lastmod>\s*[^<]+\s*<\/lastmod>/, `<lastmod>${gd}</lastmod>`);
    return block.replace(/<\/loc>/, `</loc>\n    <lastmod>${gd}</lastmod>`);
  });
  fs.writeFileSync(full, xml, 'utf8');
  const dist = {}; for (const m of xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) { const k = m[1].slice(0, 10); dist[k] = (dist[k] || 0) + 1; }
  console.log(`${file}: updated ${updated} lastmod values, kept ${kept}; locs ${(xml.match(/<loc>/g) || []).length}; distribution ${Object.entries(dist).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + '×' + v).join(', ')}`);
  if (missing.length) console.log('  no git date / missing file for:', missing.slice(0, 8).join(' '));
}

refresh('sitemap.xml');
refresh('seo/sitemap-additive.xml');
