export interface PreparedUpload {
  sizeBytes: number;
  send(url: string, mimeType: string, onProgress: (fraction: number) => void): Promise<void>;
}

/** Quick view's upload: the browser holds the picked file as a blob. */
export async function prepareUpload(uri: string): Promise<PreparedUpload> {
  const blob = await (await fetch(uri)).blob();
  return {
    sizeBytes: blob.size,
    async send(url, mimeType, onProgress) {
      const response = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": mimeType, "x-upsert": "false" },
        body: blob,
      });
      if (!response.ok) throw new Error("Upload failed");
      onProgress(1);
    },
  };
}
