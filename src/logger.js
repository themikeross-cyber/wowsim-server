import pino from "pino";

const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  base: undefined,
  timestamp: () => `,"timestamp":${JSON.stringify(new Date().toISOString())}`,
  formatters: {
    level(label) {
      return { level: label };
    },
  },
});

function write(level, event, details) {
  if (details === undefined) {
    logger[level]({ event });
    return;
  }

  logger[level]({ event, details });
}

export const log = {
  debug(event, details) {
    write("debug", event, details);
  },
  info(event, details) {
    write("info", event, details);
  },
  warn(event, details) {
    write("warn", event, details);
  },
  error(event, details) {
    write("error", event, details);
  },
};
