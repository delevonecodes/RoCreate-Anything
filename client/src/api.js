// Small wrapper around fetch that throws the server's error message on failure
export async function getJson(url, { signal } = {}) {
    const response = await fetch(url, { signal });
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.error || `Request failed (${response.status})`);
    }
    return data;
}
