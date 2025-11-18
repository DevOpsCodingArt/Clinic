import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error(
    "SECURITY ERROR: JWT_SECRET environment variable must be set. Please add JWT_SECRET to your .env.local file."
  );
}

export async function POST(request) {
  try {
    const { token } = await request.json();

    if (!token) {
      return NextResponse.json(
        { valid: false, error: "Token is required" },
        { status: 400 }
      );
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET, {
        issuer: "clinical-management-system",
        audience: "clinical-users",
      });

      return NextResponse.json({
        valid: true,
        payload: decoded,
      });
    } catch (error) {
      if (error.name === "TokenExpiredError") {
        return NextResponse.json({
          valid: false,
          error: "Token expired",
        });
      } else if (error.name === "JsonWebTokenError") {
        return NextResponse.json({
          valid: false,
          error: "Invalid token",
        });
      }
      return NextResponse.json({
        valid: false,
        error: "Token verification failed",
      });
    }
  } catch (error) {
    console.error("Token verification error:", error);
    return NextResponse.json(
      { valid: false, error: "An error occurred during verification" },
      { status: 500 }
    );
  }
}
