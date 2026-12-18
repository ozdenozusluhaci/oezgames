/* BAO’s Ice Cream Sort · © 2026 LumeTech LLC · contact@lumetechllc.com */
importScripts('engine.js');
onmessage=e=>{const d=e.data,board=Array.isArray(d)?d:d.board,cap=Array.isArray(d)?undefined:d.cap;postMessage(BaoEngine.hint(board,30000,cap));};
