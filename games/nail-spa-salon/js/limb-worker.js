// limb-worker.js — builds hand/foot meshes off the main thread.
import { buildHand, buildFoot } from "./anatomy.js";

self.onmessage = (e) => {
  const { id, kind, opts } = e.data;
  try {
    const m = kind === "hand" ? buildHand(opts) : buildFoot(opts);
    self.postMessage({ id, m }, [m.positions.buffer, m.normals.buffer, m.colors.buffer, m.uvs.buffer, m.indices.buffer]);
  } catch (err) {
    self.postMessage({ id, error: String(err) });
  }
};
