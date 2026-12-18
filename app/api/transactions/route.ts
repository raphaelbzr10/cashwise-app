import {
  errorResponse,
  internalErrorResponse,
  invalidJsonResponse,
  readJsonBody,
} from "@/lib/http";
import {
  createTransaction,
  listTransactions,
} from "@/lib/transactions/repository";
import { validateCreateInput } from "@/lib/transactions/validation";

export async function GET() {
  try {
    const items = await listTransactions();
    return Response.json({ items }, { status: 200 });
  } catch (error) {
    return internalErrorResponse(error);
  }
}

export async function POST(request: Request) {
  const body = await readJsonBody(request);
  if (body === undefined) return invalidJsonResponse();

  const validation = validateCreateInput(body);
  if (!validation.ok) return errorResponse(validation.error, 400);

  try {
    const created = await createTransaction(validation.value);
    return Response.json(created, { status: 201 });
  } catch (error) {
    return internalErrorResponse(error);
  }
}
