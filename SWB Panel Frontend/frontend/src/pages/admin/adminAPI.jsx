import { useEffect, useState } from "react";

export const API = "http://localhost:8080";

export const adminFetch = (path, options = {}) => {
    const token = localStorage.getItem("token");
    const isJson = options.body && !(options.body instanceof FormData);
    return fetch(`${API}${path}`, {
        ...options,
        headers: {
            Authorization: `Bearer ${token}`,
            ...(isJson ? { "Content-Type": "application/json" } : {}),
            ...options.headers,
        },
        body: isJson ? JSON.stringify(options.body) : options.body,
    });
};

export function useAdminData(path, initial = []) {
    const [data, setData] = useState(initial);
    const [error, setError] = useState(null);

    useEffect(() => {
        adminFetch(path)
            .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
            .then(setData)
            .catch((e) => setError(`Could not load data (${e}).`));
    }, [path]);

    return [data, setData, error];
}

export const formatDate = (iso) =>
    iso ? new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "";
export const formatDateTime = (iso) =>
    iso ? new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
export const initials = (name = "") =>
    name.split(" ").map((w) => w[0]).join("").substring(0, 2).toUpperCase();