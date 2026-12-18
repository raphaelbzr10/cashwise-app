import {
  errorResponse,
  internalErrorResponse,
  invalidJsonResponse,
  readJsonBody,
} from "@/lib/http";
import {
  deleteTransaction,
  updateTransaction,
} from "@/lib/transactions/repository";
import { isValidId, validateUpdateInput } from "@/lib/transactions/validation";

const INVALID_ID_MESSAGE = "O id informado não é um UUID válido.";
const NOT_FOUND_MESSAGE = "Transação não encontrada.";

type RouteParams = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteParams) {
  const { id } = await params;
  if (!isValidId(id)) return errorResponse(INVALID_ID_MESSAGE, 400);

  const body = await readJsonBody(request);
  if (body === undefined) return invalidJsonResponse();

  const validation = validateUpdateInput(body);
  if (!validation.ok) return errorResponse(validation.error, 400);

  try {
    const updated = await updateTransaction(id, validation.value);
    if (!updated) return errorResponse(NOT_FOUND_MESSAGE, 404);
    return Response.json(updated, { status: 200 });
  } catch (error) {
    return internalErrorResponse(error);
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  if (!isValidId(id)) return errorResponse(INVALID_ID_MESSAGE, 400);

  try {
    const deleted = await deleteTransaction(id);
    if (!deleted) return errorResponse(NOT_FOUND_MESSAGE, 404);
    return new Response(null, { status: 204 });
  } catch (error) {
    return internalErrorResponse(error);
  }
}
