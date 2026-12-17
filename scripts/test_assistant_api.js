"use strict";

const assert = require("node:assert/strict");
const handler = require("../api/assistant.js");

function makeRequest(overrides = {}) {
  const { headers = {}, body = {}, ...rest } = overrides;
  return {
    method: "POST",
    ...rest,
    headers: {
      host: "vitrine.vercel.app",
      origin: "https://vitrine.vercel.app",
      "content-type": "application/json",
      "x-real-ip": "198.51.100.10",
      ...headers
    },
    body: { message: "Olá, Vitrine.", ...body }
  };
}

async function invoke(req) {
  const res = {
    headers: {},
    statusCode: 200,
    payload: null,
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.payload = payload; return this; }
  };
  await handler(req, res);
  return res;
}

async function main() {
  const historyWithCurrentTurn = handler.cleanHistory([
    { role: "user", content: "Primeira mensagem" },
    { role: "assistant", content: "Primeira resposta" },
    { role: "user", content: "Mensagem atual" }
  ], "Mensagem atual");
  assert.deepEqual(historyWithCurrentTurn, [
    { role: "user", content: "Primeira mensagem" },
    { role: "assistant", content: "Primeira resposta" },
    { role: "user", content: "Mensagem atual" }
  ]);

  const historyWithStaleFinalTurn = handler.cleanHistory([
    { role: "user", content: "Contexto anterior" },
    { role: "user", content: "Mensagem antiga divergente" }
  ], "Mensagem atual");
  assert.deepEqual(historyWithStaleFinalTurn, [
    { role: "user", content: "Contexto anterior" },
    { role: "user", content: "Mensagem atual" }
  ]);

  process.env.VITRINE_AI_ENABLED = "false";
  const originalFetch = global.fetch;
  let upstreamCalls = 0;
  global.fetch = async () => {
    upstreamCalls += 1;
    throw new Error("A chamada externa não deveria acontecer no modo desligado.");
  };

  try {
    const method = await invoke(makeRequest({ method: "GET" }));
    assert.equal(method.statusCode, 405);
    assert.equal(method.headers.Allow, "POST");

    const mediaType = await invoke(makeRequest({ headers: { "content-type": "text/plain" } }));
    assert.equal(mediaType.statusCode, 415);

    const origin = await invoke(makeRequest({ headers: { origin: "https://outro-site.example" } }));
    assert.equal(origin.statusCode, 403);

    const empty = await invoke(makeRequest({ body: { message: "   " }, headers: { "x-real-ip": "198.51.100.11" } }));
    assert.equal(empty.statusCode, 400);

    const oversized = await invoke(makeRequest({ body: { message: "x".repeat(2001) }, headers: { "x-real-ip": "198.51.100.12" } }));
    assert.equal(oversized.statusCode, 413);

    const disabled = await invoke(makeRequest({ headers: { "x-real-ip": "198.51.100.13" } }));
    assert.equal(disabled.statusCode, 503);
    assert.match(disabled.payload.error, /IA generativa|inteligente/i);
    assert.equal(disabled.headers["Cache-Control"], "no-store, max-age=0");
    assert.equal(disabled.headers["X-Frame-Options"], "DENY");

    for (let i = 0; i < 12; i += 1) {
      const allowed = await invoke(makeRequest({ headers: { "x-real-ip": "198.51.100.14" } }));
      assert.equal(allowed.statusCode, 503);
    }
    const limited = await invoke(makeRequest({ headers: { "x-real-ip": "198.51.100.14" } }));
    assert.equal(limited.statusCode, 429);
    assert.equal(upstreamCalls, 0);

    console.log("Assistant API tests passed: methods, origin, content type, input limits, disabled billing guard, rate limit and security headers.");
  } finally {
    global.fetch = originalFetch;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
