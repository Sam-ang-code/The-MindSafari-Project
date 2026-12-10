// public/transcriber-uploader.js
async function chunkedUpload({ blob, meta }) {
  // meta: { filename, studentList, classContext, date, focusTerms }
  const init = await fetch("/api/upload/init", { method: "POST" });
  if (!init.ok) throw new Error("Failed to init upload");
  const { uploadId, chunkSize = 5 * 1024 * 1024 } = await init.json();

  const total = Math.ceil(blob.size / chunkSize);
  const filename = meta.filename || "audio.webm";

  const tryPostChunk = async (i, retries = 3) => {
    const start = i * chunkSize;
    const end = Math.min(blob.size, start + chunkSize);
    const piece = blob.slice(start, end);

    const form = new FormData();
    form.append("uploadId", uploadId);
    form.append("index", String(i));
    form.append("total", String(total));
    form.append("filename", filename);
    form.append("chunk", new File([piece], `chunk-${i}`, { type: piece.type || "application/octet-stream" }));

    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        const resp = await fetch("/api/upload/chunk", { method: "POST", body: form });
        if (resp.ok) return true;
      } catch (_) {}
      await new Promise(r => setTimeout(r, 500 * (attempt + 1))); // backoff
    }
    throw new Error(`Failed to upload chunk ${i}`);
  };

  for (let i = 0; i < total; i++) {
    await tryPostChunk(i);
  }

  // Complete & trigger analysis
  const complete = await fetch("/api/upload/complete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      uploadId,
      filename,
      studentList: meta.studentList || "Student",
      classContext: meta.classContext || "New transcript",
      date: meta.date || new Date().toISOString().slice(0, 10),
      focusTerms: meta.focusTerms || ""
    })
  });
  if (!complete.ok) {
    const t = await complete.text();
    throw new Error(`Complete failed: ${t}`);
  }
  return complete.json();
}

// Optional: expose globally for your existing page scripts
window.chunkedUpload = chunkedUpload;
