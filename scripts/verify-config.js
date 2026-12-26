'use strict';

// Local pre-flight check. Fails loudly if the Store identity, required files
// or AppX tile assets drift from what Partner Center expects.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
let failures = 0;

function check(label, ok) {
  console.log((ok ? 'PASS' : 'FAIL') + '  ' + label);
  if (!ok) failures += 1;
}

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const appx = (pkg.build && pkg.build.appx) || {};

check('identityName exact', appx.identityName === 'SelfEarningZone.ImageCompressorbyNexPlay');
check('publisher exact', appx.publisher === 'CN=977A644C-8D7C-4D59-938E-631212326A28');
check('publisherDisplayName exact', appx.publisherDisplayName === 'Self Earning Zone');
check('displayName exact', appx.displayName === 'Image Compressor by Nex Play');
check('applicationId segments start with a letter',
  typeof appx.applicationId === 'string' &&
  appx.applicationId.split('.').every((part) => /^[A-Za-z][A-Za-z0-9]*$/.test(part)));
check('version is x.y.z (Store reserves the 4th part as 0)', /^\d+\.\d+\.\d+$/.test(pkg.version));
const winTargets = (pkg.build.win && pkg.build.win.target) || [];
check('win target is appx x64',
  winTargets.length === 1 &&
  winTargets[0].target === 'appx' &&
  JSON.stringify(winTargets[0].arch) === JSON.stringify(['x64']));

for (const rel of [
  'main.js',
  'preload.js',
  'app/index.html',
  'app/manifest.webmanifest',
  'app/icons/icon-192.png',
  'app/icons/icon-512.png',
  'build/icon.png',
  '.github/workflows/build-microsoft-appx.yml'
]) {
  check('exists ' + rel, fs.existsSync(path.join(root, rel)));
}

function pngSize(rel) {
  const buf = fs.readFileSync(path.join(root, rel));
  const signature = '89504e470d0a1a0a';
  if (buf.subarray(0, 8).toString('hex') !== signature) return null;
  return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
}

const tiles = {
  'build/appx/StoreLogo.png': [50, 50],
  'build/appx/Square44x44Logo.png': [44, 44],
  'build/appx/Square150x150Logo.png': [150, 150],
  'build/appx/Wide310x150Logo.png': [310, 150],
  'build/icon.png': [512, 512]
};
for (const [rel, expected] of Object.entries(tiles)) {
  const size = fs.existsSync(path.join(root, rel)) ? pngSize(rel) : null;
  check(rel + ' is ' + expected.join('x'), JSON.stringify(size) === JSON.stringify(expected));
}

const indexHtml = fs.readFileSync(path.join(root, 'app/index.html'), 'utf8');
check('tool page loads no external script or stylesheet',
  !/<script[^>]+src="https?:/i.test(indexHtml) && !/<link[^>]+href="https?:/i.test(indexHtml));

const workflow = fs.readFileSync(
  path.join(root, '.github/workflows/build-microsoft-appx.yml'), 'utf8');
check('workflow runs on windows-latest', workflow.includes('windows-latest'));
check('workflow uploads the appx artifact',
  workflow.includes('microsoft-store-appx-image-compressor') && workflow.includes('dist/*.appx'));

if (failures > 0) {
  console.error(failures + ' check(s) failed.');
  process.exit(1);
}
console.log('All checks passed.');
