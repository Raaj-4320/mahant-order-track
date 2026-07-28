import { NextResponse } from "next/server";
import { getUnsignedCloudinaryConfig } from "@/lib/cloudinary";

export const runtime = "nodejs";

const allowedTypes = new Set<string>(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const maxUploadSizeBytes = 8 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Image file is required." }, { status: 400 });
    }

    if (!file.size) {
      return NextResponse.json({ error: "Uploaded image is empty." }, { status: 400 });
    }
    if (file.size > maxUploadSizeBytes) {
      return NextResponse.json({ error: "Image must be 8 MB or smaller." }, { status: 413 });
    }

    if (!allowedTypes.has(file.type)) {
      return NextResponse.json({ error: "Unsupported image type. Use JPG, PNG, WEBP, or GIF." }, { status: 415 });
    }

    const { uploadPreset, uploadUrl } = getUnsignedCloudinaryConfig();
    const cloudinaryForm = new FormData();
    cloudinaryForm.set("file", file);
    cloudinaryForm.set("upload_preset", uploadPreset);
    cloudinaryForm.set("resource_type", "image");

    const publicIdBase =
      file.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") || "tradeflow-image";
    cloudinaryForm.set("public_id", `${publicIdBase}-${Date.now()}`);

    const uploadResponse = await fetch(uploadUrl, {
      method: "POST",
      body: cloudinaryForm,
      cache: "no-store",
    });

    const payload = (await uploadResponse.json()) as {
      secure_url?: string;
      error?: { message?: string };
    };

    if (!uploadResponse.ok) {
      const errorMessage = payload.error?.message || "Cloudinary upload failed.";
      const status = /unsigned/i.test(errorMessage) ? 400 : 502;
      return NextResponse.json({ error: errorMessage }, { status });
    }

    if (!payload.secure_url) {
      return NextResponse.json({ error: "Cloudinary upload did not return a secure URL." }, { status: 502 });
    }

    return NextResponse.json({ url: payload.secure_url });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to upload image.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
