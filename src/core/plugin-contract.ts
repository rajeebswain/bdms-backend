// FILE: src/core/plugin-contract.ts
// [CORE-1] Plugin Contract
default interface BDMSPlugin {
name: string;
mountPath: string; // e.g., "/api/auth"
register: (app: import("express").Express, di: import("./di.ts").DI) => Promise<void> | void;
}
export type { BDMSPlugin };