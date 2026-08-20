import path from "node:path";
import { mkdir, readFile, writeFile } from "node:fs/promises";

export type GoogleTokens = {
  access_token?: string | null;
  refresh_token?: string | null;
  scope?: string;
  token_type?: string | null;
  expiry_date?: number | null;
  id_token?: string | null;
};

const tokenFilePath = path.join(
  process.cwd(),
  ".secrets",
  "google-tokens.json"
);

export async function readGoogleTokens(): Promise<GoogleTokens | null> {
  try {
    const content = await readFile(tokenFilePath, "utf8");
    return JSON.parse(content) as GoogleTokens;
  } catch (error) {
    const nodeError = error as NodeJS.ErrnoException;

    if (nodeError.code === "ENOENT") {
      return null;
    }

    throw error;
  }
}

export async function saveGoogleTokens(
  newTokens: GoogleTokens
): Promise<GoogleTokens> {
  const currentTokens = await readGoogleTokens();

  const mergedTokens: GoogleTokens = {
    ...currentTokens,
    ...newTokens,
    refresh_token:
      newTokens.refresh_token ??
      currentTokens?.refresh_token ??
      null,
  };

  await mkdir(path.dirname(tokenFilePath), {
    recursive: true,
  });

  await writeFile(
    tokenFilePath,
    JSON.stringify(mergedTokens, null, 2),
    "utf8"
  );

  return mergedTokens;
}