import axios from "axios";

export async function uploadCSV(file) {
    const fd = new FormData();
    fd.append("file", file);
    const { data } = await axios.post("/api/datasets/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
}

export function downloadURL(id) {
    return `/api/datasets/${id}/download`;
}

export function downloadXlsxURL(id) {
    return `/api/datasets/${id}/download-xlsx`;
}

export function downloadWindReportURL(id) {
    return `/api/datasets/${id}/download-wind-report`;
}

/**
 * Fetches a file from the given URL and triggers a browser download
 * with the specified filename. Works around proxy header stripping.
 */
export async function downloadFile(url, filename) {
    const resp = await fetch(url);
    if (!resp.ok) throw new Error("Download failed");
    const blob = await resp.blob();
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(blobUrl);
}