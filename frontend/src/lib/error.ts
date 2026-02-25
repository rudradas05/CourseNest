import axios from "axios";

export function getErrorMessage(error: unknown, fallback = "Something went wrong") {
  if (axios.isAxiosError(error)) {
    const apiMessage =
      (error.response?.data as { error?: string; message?: string } | undefined)
        ?.error ||
      (error.response?.data as { message?: string } | undefined)?.message;

    return apiMessage ?? error.message ?? fallback;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}
