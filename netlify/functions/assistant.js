/**
 * Netlify adapter for the existing Vitrine assistant handler.
 *
 * The underlying API remains disabled by default:
 * VITRINE_AI_ENABLED must stay unset/false until an adult account owner
 * explicitly approves a provider, credentials, and a spending limit.
 */
const assistantHandler = require("../../api/assistant");

exports.handler = async function handler(event) {
  const headers = Object.fromEntries(
    Object.entries(event.headers || {}).map(([key, value]) => [key.toLowerCase(), value])
  );

  // Netlify supplies this platform-controlled client IP header.
  if (headers["x-nf-client-connection-ip"]) {
    headers["x-real-ip"] = headers["x-nf-client-connection-ip"];
  }

  let body = {};
  if (typeof event.body === "string" && event.body.length) {
    try {
      const raw = event.isBase64Encoded
        ? Buffer.from(event.body, "base64").toString("utf8")
        : event.body;
      body = JSON.parse(raw);
    } catch {
      return {
        statusCode: 400,
        headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
        body: JSON.stringify({ error: "Envie a mensagem em formato JSON válido." })
      };
    }
  }

  const req = {
    method: event.httpMethod || "GET",
    headers: {
      ...headers,
      host: headers.host || event.headers?.host || ""
    },
    body
  };

  let statusCode = 200;
  const responseHeaders = {};
  let responseBody = "{}";
  const res = {
    setHeader(name, value) {
      responseHeaders[String(name).toLowerCase()] = String(value);
    },
    status(code) {
      statusCode = Number(code) || 500;
      return this;
    },
    json(payload) {
      responseBody = JSON.stringify(payload);
      return {
        statusCode,
        headers: responseHeaders,
        body: responseBody
      };
    }
  };

  try {
    await assistantHandler(req, res);
    return {
      statusCode,
      headers: responseHeaders,
      body: responseBody
    };
  } catch (error) {
    console.error("Vitrine Netlify adapter error:", error && error.name ? error.name : "unknown");
    return {
      statusCode: 500,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
        "x-content-type-options": "nosniff"
      },
      body: JSON.stringify({ error: "O atendimento está temporariamente indisponível." })
    };
  }
};
