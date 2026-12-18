export async function POST(request: Request) {
  const backendUrl = process.env.PYTHON_BACKEND_URL ?? "http://localhost:8000";

  try {
    const response = await fetch(`${backendUrl}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: await request.text(),
    });

    if (!response.ok) {
      const detail = await response.text();
      return new Response(detail || "The Python backend returned an error.", {
        status: response.status,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    if (!response.body) {
      return new Response("The backend returned an empty response.", {
        status: 502,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    return new Response(response.body, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Could not reach the Python backend", error);
    return new Response("Could not reach the Python backend.", {
      status: 502,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}
