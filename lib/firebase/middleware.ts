import { NextRequest, NextResponse } from "next/server";

export async function updateSession(request: NextRequest) {
    let response = NextResponse.next({
        request: {
            headers: request.headers,
        },
    });

    // Firebase Admin SDK not compatible with Edge Runtime / sandbox
    // Auth verification handled in API routes and server components
    return response;
}
