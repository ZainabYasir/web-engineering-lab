
import { getFeedback, addFeedback } from "@/lib/feedback";
import type { Feedback } from "@/lib/feedback";

// Process-local idempotency store
const idempotencyStore = new Map<
  string,
  {
    name: string;
    message: string;
    result: Feedback;
  }
>();

function errorResponse(
  code: string,
  message: string,
  status: number
) {
  return Response.json(
    {
      error: {
        code,
        message
      }
    },
    { status }
  );
}

// GET: Read feedback with pagination
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const limitParam = searchParams.get("limit");
    const offsetParam = searchParams.get("offset");
    const afterParam = searchParams.get("after");

    // Reject repeated parameters
    if (
      searchParams.getAll("limit").length > 1 ||
      searchParams.getAll("offset").length > 1 ||
      searchParams.getAll("after").length > 1
    ) {
      return errorResponse(
        "INVALID_QUERY",
        "Query parameters must not be repeated.",
        400
      );
    }

    const parseInteger = (value: string) => {
      if (!/^\d+$/.test(value)) return null;

      const number = Number(value);

      return Number.isSafeInteger(number) ? number : null;
    };

    const limit = limitParam === null
      ? 10
      : parseInteger(limitParam);

    if (limit === null || limit < 1 || limit > 50) {
      return errorResponse(
        "INVALID_QUERY",
        "Limit must be between 1 and 50.",
        400
      );
    }

    const allFeedback = await getFeedback();

    // Cursor pagination
    if (afterParam !== null) {
      if (offsetParam !== null) {
        return errorResponse(
          "INVALID_QUERY",
          "After and offset cannot be used together.",
          400
        );
      }

      const after = parseInteger(afterParam);

      if (after === null || after <= 0) {
        return errorResponse(
          "INVALID_QUERY",
          "After must be a positive integer.",
          400
        );
      }

      const filtered = allFeedback
        .filter(item => item.id > after)
        .sort((a, b) => a.id - b.id);

      const data = filtered.slice(0, limit);
      const hasMore = filtered.length > limit;

      return Response.json({
        data,
        page: {
          limit,
          hasMore,
          nextCursor: hasMore
            ? data[data.length - 1].id
            : null
        }
      });
    }

    // Offset pagination
    const offset = offsetParam === null
      ? 0
      : parseInteger(offsetParam);

    if (offset === null) {
      return errorResponse(
        "INVALID_QUERY",
        "Offset must be a non-negative integer.",
        400
      );
    }

    const sorted = [...allFeedback].sort(
      (a, b) => b.id - a.id
    );

    const data = sorted.slice(offset, offset + limit);

    const hasMore = offset + data.length < sorted.length;

    return Response.json({
      data,
      page: {
        limit,
        offset,
        hasMore
      }
    });

  } catch {
    return errorResponse(
      "SERVER_ERROR",
      "Unable to retrieve feedback.",
      500
    );
  }
}

// POST: Create feedback
export async function POST(request: Request) {
  try {
    const key = request.headers.get("Idempotency-Key");

    // Validate idempotency key
    if (
      key === null ||
      !/^[\x21-\x7E]{1,100}$/.test(key)
    ) {
      return errorResponse(
        "INVALID_IDEMPOTENCY_KEY",
        "A valid Idempotency-Key is required.",
        400
      );
    }

    // Parse JSON safely
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return errorResponse(
        "INVALID_JSON",
        "Request body must contain valid JSON.",
        400
      );
    }

    if (
      typeof body !== "object" ||
      body === null ||
      Array.isArray(body)
    ) {
      return errorResponse(
        "VALIDATION_ERROR",
        "Request body must be a JSON object.",
        422
      );
    }

    const input = body as Record<string, unknown>;

    if (
      typeof input.name !== "string" ||
      typeof input.message !== "string"
    ) {
      return errorResponse(
        "VALIDATION_ERROR",
        "Name and message must be strings.",
        422
      );
    }

    const name = input.name.trim();
    const message = input.message.trim();

    if (name.length === 0) {
      return errorResponse(
        "VALIDATION_ERROR",
        "Name is required.",
        422
      );
    }

    if (name.length > 80) {
      return errorResponse(
        "VALIDATION_ERROR",
        "Name cannot exceed 80 characters.",
        422
      );
    }

    if (message.length === 0) {
      return errorResponse(
        "VALIDATION_ERROR",
        "Message is required.",
        422
      );
    }

    if (message.length > 1000) {
      return errorResponse(
        "VALIDATION_ERROR",
        "Message cannot exceed 1000 characters.",
        422
      );
    }

    // Check previously used key
    const previous = idempotencyStore.get(key);

    if (previous) {
      if (
        previous.name !== name ||
        previous.message !== message
      ) {
        return errorResponse(
          "IDEMPOTENCY_CONFLICT",
          "This key was already used with different input.",
          409
        );
      }

      return Response.json(previous.result, {
        status: 201,
        headers: {
          "Idempotency-Replayed": "true"
        }
      });
    }

    // Create new feedback
    const result = await addFeedback(name, message);

    idempotencyStore.set(key, {
      name,
      message,
      result
    });

    return Response.json(result, {
      status: 201
    });

  } catch {
    return errorResponse(
      "SERVER_ERROR",
      "Unable to create feedback.",
      500
    );
  }
}

