// Vercel storage integrations may add an env var prefix (this project's Neon integration uses "AERE_"),
// so accept both the plain and the prefixed names.

export const databaseUrl =
  process.env.DATABASE_URL ?? process.env.AERE_DATABASE_URL ?? process.env.POSTGRES_URL ?? process.env.AERE_POSTGRES_URL

export const blobToken =
  process.env.BLOB_READ_WRITE_TOKEN ?? process.env.AERE_READ_WRITE_TOKEN ?? process.env.AERE_BLOB_READ_WRITE_TOKEN
