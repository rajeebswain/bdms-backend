// FILE: src/ceor / plugin - loader.ts;
// [CORE-2] Auto-load plugins under src/plugins/*/plugin.ts
import { Express } from "express";
import { DI } from "./di.ts";
import fs from "node:fs";
import path from "node:path";

export async function loadPlugins(app: Express, di: DI) {
  const pluginsDir = path.resolve(process.cwd(), "src", "plugins");
  const entries = fs
    .readdirSync(pluginsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory());

  for (const dirent of entries) {
    const pluginPath = path.join(pluginsDir, dirent.name, "plugin.ts");
    if (fs.existsSync(pluginPath)) {
      const mod = await import(pathToFileUrl(pluginPath));
      const plugin = mod.default as import("./plugin-contract.ts").default;
      await plugin.register(app, di);
      di.logger.info(
        `[PLUGIN-LOAD] Mounted ${plugin.name} at ${plugin.mountPath}`
      );
    }
  }
}

function pathToFileUrl(p: string) {
  const url = new URL(`file://${p}`);
  return url.pathname === p ? url.href : `file://${p}`;
}
