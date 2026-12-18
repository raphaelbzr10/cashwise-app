export function errorResponse(message: string, status: number): Response {
  return Response.json({ error: message }, { status });
}

export function invalidJsonResponse(): Response {
  return errorResponse("Corpo da requisição deve ser um JSON válido.", 400);
}

// Unexpected failures: log details on the server, tell the client nothing.
export function internalErrorResponse(error: unknown): Response {
  console.error(error);
  return errorResponse(
    "Erro interno do servidor. Tente novamente mais tarde.",
    500,
  );
}

// Returns undefined when the body is not valid JSON.
export async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}
