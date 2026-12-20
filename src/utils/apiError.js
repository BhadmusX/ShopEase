export class ApiError extends Error {
    constructor(message, code = "UNKNOWN_ERROR", status = 0, retryAfter = null) {
        super(message || "Something went wrong");
        this.name = "ApiError";
        this.code = code || "UNKNOWN_ERROR";
        this.status = status;
        this.retryAfter = retryAfter;
    }
}

export const parseApiErrorPayload = (payload, fallbackMessage = "Something went wrong") => {
    const error = payload?.error;
    const message =
        (typeof error === "object" && error?.message) ||
        (typeof payload?.message === "string" && payload.message) ||
        fallbackMessage;
    const code =
        (typeof error === "object" && error?.code) ||
        payload?.code ||
        "UNKNOWN_ERROR";

    return {message, code};
};

export const createApiErrorFromResponse = async (
    response,
    fallbackMessage = "Something went wrong"
) => {
    let payload = null;

    try {
        payload = await response.clone().json();
    } catch {
        payload = null;
    }

    const {message, code} = parseApiErrorPayload(payload, fallbackMessage);
    const retryAfterHeader = response.headers.get("Retry-After");
    const retryAfter = retryAfterHeader ? Number(retryAfterHeader) : null;
    return new ApiError(
        message,
        code,
        response.status,
        Number.isFinite(retryAfter) ? retryAfter : null
    );
};
