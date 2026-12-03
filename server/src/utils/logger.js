function write(stream, args) {
  const line = args
    .map((arg) => {
      if (arg instanceof Error) return arg.stack || arg.message;
      if (typeof arg === 'string') return arg;
      try {
        return JSON.stringify(arg);
      } catch {
        return String(arg);
      }
    })
    .join(' ');
  stream.write(`${line}\n`);
}

export const logger = {
  info: (...args) => write(process.stdout, args),
  error: (...args) => write(process.stderr, args),
};
