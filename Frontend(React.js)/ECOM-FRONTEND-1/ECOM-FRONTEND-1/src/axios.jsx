import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8091/api",
});

export default API;