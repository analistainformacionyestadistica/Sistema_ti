import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost/sistema-ti/backend/routes/"
});

export default API;