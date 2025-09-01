// FILE: src/plugins/auth/plugin.ts
import type BDMSPlugin from "../../core/plugin-contract.ts"; // [AUTH-PLUG-1]
import { registerAuthRoutes } from "./routes.ts";

const plugin: BDMSPlugin = {
  name: "auth",
  mountPath: "/api/auth",
  async register(app, di) {
    await registerAuthRoutes(app, di, this.mountPath);
  },
};

export default plugin;
