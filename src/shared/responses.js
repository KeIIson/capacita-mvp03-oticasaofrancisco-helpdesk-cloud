export function jsonResponse(statusCode, payload) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
    body: JSON.stringify(payload),
  };
}

export function parseBody(event) {
  if (!event?.body) {
    return { error: "Corpo da requisição vazio." };
  }

  try {
    const rawBody = event.isBase64Encoded
      ? Buffer.from(event.body, "base64").toString("utf-8")
      : event.body;

    return { data: JSON.parse(rawBody) };
  } catch {
    return { error: "JSON inválido no corpo da requisição." };
  }
}