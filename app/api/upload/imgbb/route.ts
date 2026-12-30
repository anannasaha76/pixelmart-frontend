import { NextRequest, NextResponse } from "next/server"

const MAX_IMAGE_BYTES = 5 * 1024 * 1024 // 5 MB

export async function POST(request: NextRequest) {
  try {
    const apiKey =
      process.env.IMGBB_API_KEY || process.env.NEXT_PUBLIC_IMGBB_API_KEY

    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "ImgBB upload is not configured. Add IMGBB_API_KEY to your environment variables or use a direct image URL.",
        },
        { status: 503 }
      )
    }

    const formData = await request.formData()
    const file = formData.get("image")

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided." },
        { status: 400 }
      )
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only image files are allowed." },
        { status: 400 }
      )
    }

    if (file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { error: "Image must be 5 MB or smaller." },
        { status: 400 }
      )
    }

    const arrayBuffer = await file.arrayBuffer()
    const base64Image = Buffer.from(arrayBuffer).toString("base64")

    const body = new URLSearchParams()
    body.set("key", apiKey)
    body.set("image", base64Image)

    const response = await fetch("https://api.imgbb.com/1/upload", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
    })

    const payload = (await response.json()) as {
      success?: boolean
      data?: { display_url?: string; url?: string }
      error?: { message?: string }
    }

    if (!response.ok || !payload.success || !payload.data?.display_url) {
      return NextResponse.json(
        {
          error:
            payload.error?.message || "Failed to upload image to ImgBB.",
        },
        { status: 502 }
      )
    }

    return NextResponse.json({
      url: payload.data.display_url,
    })
  } catch {
    return NextResponse.json(
      { error: "Unexpected error while uploading image." },
      { status: 500 }
    )
  }
}
