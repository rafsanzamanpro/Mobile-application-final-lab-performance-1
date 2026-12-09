// services/api.ts

import { create } from "axios";

const BASE_URL = "http://localhost:3000";

export const api = create({
    baseURL: BASE_URL,
    timeout: 8000,
    headers: {
        "Content-Type": "application/json",
    },
});