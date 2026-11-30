import proxyApi from "../server/proxyApi.js";

export default function handler(req, res) {
  return proxyApi(req, res, "questionario", "POST");
}
