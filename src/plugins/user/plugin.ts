// FILE: src/plugins/user/plugin.ts
import type BDMSPlugin from "../../core/plugin-contract.ts"; // [USER-PLUG-1]
import { registerUserRoutes } from "./routes.ts";

const plugin: BDMSPlugin = {
  name: "user",
  mountPath: "/api/user",
  async register(app, di) {
    await registerUserRoutes(app, di, this.mountPath);
  },
};

export default plugin;
