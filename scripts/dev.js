import { spawn } from "node:child_process";
import process from "node:process";

const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const comando = process.env.npm_execpath ? process.execPath : npm;
const prefijo = process.env.npm_execpath ? [process.env.npm_execpath] : [];
const children = [
    spawn(comando, [...prefijo, "run", "dev"], { cwd: new URL("../backend", import.meta.url), stdio: "inherit" }),
    spawn(comando, [...prefijo, "run", "dev"], { cwd: new URL("../frontend", import.meta.url), stdio: "inherit" })
];
let closing = false;
function stop(code = 0) {
    if (closing) return;
    closing = true;
    for (const child of children) if (!child.killed) child.kill("SIGTERM");
    process.exitCode = code;
}
for (const child of children) child.on("error", error => { console.error("No se pudo iniciar uno de los servidores:", error.message); stop(1); });
for (const child of children) child.on("exit", code => { if (!closing && code !== 0) stop(code ?? 1); });
process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
