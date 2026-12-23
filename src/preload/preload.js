'use strict';

/** preload.js — contextBridge 暴露状态查询与动作 API */

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('petAPI', {
  getState: () => ipcRenderer.invoke('pet:getState'),
  showMenu: () => ipcRenderer.invoke('pet:showMenu'),
  getMenu: () => ipcRenderer.invoke('pet:getMenu'),
  menuAction: (cmd) => ipcRenderer.invoke('pet:menuAction', cmd),
  closeMenu: () => ipcRenderer.invoke('pet:closeMenu'),
  dragBy: (dx, dy) => ipcRenderer.invoke('pet:dragBy', { dx, dy }),
  onState: (cb) => ipcRenderer.on('pet:state', (_e, snap) => cb(snap)),
  onWalking: (cb) => ipcRenderer.on('pet:walking', (_e, walking) => cb(walking)),
  onBehavior: (cb) => ipcRenderer.on('pet:behavior', (_e, name) => cb(name)),
  onLanded: (cb) => ipcRenderer.on('pet:landed', () => cb()),
  onFacing: (cb) => ipcRenderer.on('pet:facing', (_e, dir) => cb(dir)),
  onSkill: (cb) => ipcRenderer.on('pet:skill', (_e, skill) => cb(skill)),
});
