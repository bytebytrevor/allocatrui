// import axios from "axios";

// const api = axios.create({
//     baseURL: `${import.meta.env.VITE_API_URL}/api`,
//     withCredentials: true,
// });

// export default api;

import axios from "axios";

const apiOrigin = (import.meta.env.VITE_API_URL ?? "")
    .trim()
    .replace(/\/+$/, "");

const api = axios.create({
    baseURL: `${apiOrigin}/api`,
    withCredentials: true,
});

export default api;
