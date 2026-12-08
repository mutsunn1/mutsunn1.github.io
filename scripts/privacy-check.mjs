import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = process.cwd();
const ALLOWED_EMAIL_SUFFIX = '@users.noreply.github.com';
const IS_CI = Boolean(process.env.CI || process.env.GITHUB_ACTIONS);

const errors = [];
const warnings = [];

function runGit(args) {
  try {
    return execFileSync('git', args, {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return '';
  }
}

// 1. Check repo-local Git identity (skip in CI)
if (!IS_CI && fs.existsSync(path.join(ROOT, '.git'))) {
  const localEmail = runGit(['config', '--local', 'user.email']);
  const localName = runGit(['config', '--local', 'user.name']);
  const effectiveEmail = runGit(['config', 'user.email']);

  if (!localEmail || !localEmail.endsWith(ALLOWED_EMAIL_SUFFIX)) {
    errors.push(
      `Repo-local git user.email must end with "${ALLOWED_EMAIL_SUFFIX}" (got: "${localEmail || 'unset'}").`
    );
  }
  if (!localName) {
    errors.push('Repo-local git user.name is not set. Set it explicitly so global identity is never used.');
  }
  if (effectiveEmail && !effectiveEmail.endsWith(ALLOWED_EMAIL_SUFFIX)) {
    errors.push(`Effective git user.email is not a noreply address: "${effectiveEmail}".`);
  }

  // 2. Check existing git commits for non-noreply emails
  const commitLog = runGit(['log', '--format=%H %ae %ce']);
  if (commitLog) {
    for (const line of commitLog.split('\n')) {
      const [hash, authorEmail, committerEmail] = line.trim().split(/\s+/);
      if (authorEmail && !authorEmail.endsWith(ALLOWED_EMAIL_SUFFIX)) {
        errors.push(`Commit ${hash.slice(0, 7)} exposes author email: ${authorEmail}`);
      }
      if (committerEmail && !committerEmail.endsWith(ALLOWED_EMAIL_SUFFIX)) {
        errors.push(`Commit ${hash.slice(0, 7)} exposes committer email: ${committerEmail}`);
      }
    }
  }
}

// 3. Scan source & build files for leaks
const TEXT_EXTS = new Set([
  '.astro', '.ts', '.tsx', '.js', '.mjs', '.cjs', '.json',
  '.md', '.mdx', '.html', '.css', '.xml', '.svg', '.txt', '.yml', '.yaml',
]);
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const localUsername = (() => {
  try {
    const u = os.userInfo().username;
    if (!u || ['runner', 'root', 'ubuntu', 'admin', 'user', 'node'].includes(u.toLowerCase())) {
      return null;
    }
    return u;
  } catch {
    return null;
  }
})();

const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const absPathRegex = /(\/Users\/[A-Za-z0-9._-]+|\/home\/[A-Za-z0-9._-]+|C:\\Users\\[A-Za-z0-9._-]+)/g;

function walk(targetPath) {
  if (!fs.existsSync(targetPath)) return;
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) {
    inspectFile(targetPath);
    return;
  }
  for (const entry of fs.readdirSync(targetPath, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === '.astro') {
      continue;
    }
    walk(path.join(targetPath, entry.name));
  }
}

function inspectFile(filePath) {
  const rel = path.relative(ROOT, filePath);
  const ext = path.extname(filePath).toLowerCase();

  if (rel.startsWith('dist') && ext === '.map') {
    errors.push(`Sourcemap found in build output: ${rel}`);
    return;
  }

  if (IMAGE_EXTS.has(ext)) {
    const buf = fs.readFileSync(filePath);
    if (buf.includes(Buffer.from('Exif\0\0')) || buf.includes(Buffer.from('http://ns.adobe.com/xap/'))) {
      errors.push(`Image may contain EXIF/XMP metadata: ${rel}`);
    }
    return;
  }

  if (!TEXT_EXTS.has(ext)) return;
  // Skip this script itself when checking pattern literals
  if (rel === 'scripts/privacy-check.mjs') return;

  const content = fs.readFileSync(filePath, 'utf8');

  if (!IS_CI && localUsername) {
    const userRegex = new RegExp(`\\b${localUsername.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (userRegex.test(content)) {
      errors.push(`Local OS username detected in ${rel}`);
    }
  }

  const pathMatches = content.match(absPathRegex);
  if (pathMatches) {
    errors.push(`Local home directory path detected in ${rel}: ${pathMatches[0]}`);
  }

  const emails = content.match(emailRegex) || [];
  for (const email of emails) {
    if (
      !email.endsWith(ALLOWED_EMAIL_SUFFIX) &&
      !email.endsWith('@example.com')
    ) {
      errors.push(`Non-noreply email address detected in ${rel}: ${email}`);
    }
  }
}

for (const target of [
  'src',
  'public',
  'dist',
  'astro.config.mjs',
  'package.json',
  'README.md',
  '.github',
]) {
  walk(path.join(ROOT, target));
}

if (warnings.length > 0) {
  console.warn('Privacy warnings:');
  for (const w of warnings) console.warn(`  - ${w}`);
}

if (errors.length > 0) {
  console.error('Privacy check FAILED:');
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log('Privacy check PASSED: zero real identity, email, path, sourcemap, or EXIF leaks found.');
