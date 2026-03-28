export const BASE_URL = 'http://localhost:3000';

async function fetchInternal(endpoint, options = {}) {
    try {
        const response = await fetch(`${BASE_URL}${endpoint}`, options);
        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error(`API Error on ${endpoint}:`, error);
        return null;
    }
}

export async function getData(endpoint) {
    return fetchInternal(endpoint, { method: 'GET' });
}

export async function postData(endpoint, data) {
    return fetchInternal(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
}

export async function patchData(endpoint, data) {
    return fetchInternal(endpoint, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
}

export async function deleteData(endpoint) {
    return fetchInternal(endpoint, { method: 'DELETE' });
}
