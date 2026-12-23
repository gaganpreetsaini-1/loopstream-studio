import { File } from "expo-file-system";

export interface PreparedUpload {
  sizeBytes: number;
  send(url: string, mimeType: string, onProgress: (fraction: number) => void): Promise<void>;
}

/** Reads the picked file's size and sends it straight from disk, so a large video never sits in memory. */
export async function prepareUpload(uri: string, knownSize?: number): Promise<PreparedUpload> {
  const file = new File(uri);
  return {
    sizeBytes: knownSize ?? file.size ?? 0,
    async send(url, mimeType, onProgress) {
      const result = await file.upload(url, {
        httpMethod: "PUT",
        mimeType,
        headers: { "Content-Type": mimeType, "x-upsert": "false" },
        onProgress: (p) => onProgress(p.totalBytes > 0 ? p.bytesSent / p.totalBytes : 0),
      });
      if (result.status < 200 || result.status >= 300) throw new Error("Upload failed");
    },
  };
}
