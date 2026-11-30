
/// <reference types="node" />

function requiredEnvironmentVariable(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(
      `Missing required environment variable: ${name}`
    );
  }

  return value;
}

export const evalCredentials = {
  admin: {
    username: requiredEnvironmentVariable("EVAL_ADMIN_USERNAME"),
    password: requiredEnvironmentVariable("EVAL_ADMIN_PASSWORD")
  },

  auditor: {
    username: requiredEnvironmentVariable("EVAL_AUDITOR_USERNAME"),
    password: requiredEnvironmentVariable("EVAL_AUDITOR_PASSWORD")
  },

  technician: {
    username: requiredEnvironmentVariable("EVAL_TECHNICIAN_USERNAME"),
    password: requiredEnvironmentVariable("EVAL_TECHNICIAN_PASSWORD")
  }
};
