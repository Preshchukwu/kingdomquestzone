import "server-only";

type Level = "debug" | "info" | "warn" | "error";
type Fields = { event: string; [key: string]: unknown };

/** Structured JSON logs. Never pass secrets, full webhook payloads, or addresses. The only allowed console user. */
function write(level: Level, fields: Fields) {
  const line = JSON.stringify({ level, time: new Date().toISOString(), ...fields });
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

export const logger = {
  debug: (f: Fields) => {
    if (process.env.NODE_ENV !== "production") write("debug", f);
  },
  info: (f: Fields) => write("info", f),
  warn: (f: Fields) => write("warn", f),
  error: (f: Fields) => write("error", f),
};
