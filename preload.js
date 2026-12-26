'use strict';

// The renderer is the existing local tool page and needs no Node or Electron
// APIs. This preload only exposes read-only app information for future use;
// it grants no file, network or system access.
const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('nexPlayApp', Object.freeze({
  name: 'Image Compressor by Nex Play',
  platform: process.platform,
  windowsStore: process.windowsStore === true
}));
