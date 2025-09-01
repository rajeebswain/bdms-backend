// FILE: src/plugins/bus/plugin.ts
import type BDMSPlugin from "../../core/plugin-contract.ts"; // [BUS-PLUG-1]
import { registerBusRoutes } from "./routes.ts";

const plugin: BDMSPlugin = {
  name: "bus",
  mountPath: "/api/bus",
  async register(app, di) {
    await registerBusRoutes(app, di, this.mountPath);
  },
};

export default plugin;
