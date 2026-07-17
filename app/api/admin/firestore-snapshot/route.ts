import { NextResponse } from "next/server";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getFirebaseAdminAuth, getFirebaseAdminDb } from "@/lib/firebase/admin";
import { getFirebaseBusinessId } from "@/lib/firebase/client";
import { settingsDocPath } from "@/lib/firebase/paths";

type ExportedValue =
  | null
  | boolean
  | number
  | string
  | ExportedValue[]
  | { [key: string]: ExportedValue };

type ExportedDocumentNode = {
  fullPath: string;
  documentId: string;
  data: ExportedValue;
  subcollections: ExportedCollectionNode[];
};

type ExportedCollectionNode = {
  fullPath: string;
  documents: ExportedDocumentNode[];
};

const normalizeExportValue = (value: unknown): ExportedValue => {
  if (
    value === null ||
    typeof value === "boolean" ||
    typeof value === "number" ||
    typeof value === "string"
  ) {
    return value;
  }

  if (value instanceof Timestamp) {
    return {
      __type: "timestamp",
      seconds: value.seconds,
      nanoseconds: value.nanoseconds,
      iso: value.toDate().toISOString(),
    };
  }

  if (value instanceof FieldValue) {
    return {
      __type: "fieldValue",
      value: String(value),
    };
  }

  if (value instanceof Uint8Array) {
    return {
      __type: "bytes",
      base64: Buffer.from(value).toString("base64"),
    };
  }

  if (value instanceof Date) {
    return {
      __type: "date",
      iso: value.toISOString(),
    };
  }

  if (Array.isArray(value)) {
    return value.map((item) => normalizeExportValue(item));
  }

  if (value && typeof value === "object") {
    const maybeGeoPoint = value as { latitude?: unknown; longitude?: unknown; path?: unknown };
    if (typeof maybeGeoPoint.latitude === "number" && typeof maybeGeoPoint.longitude === "number") {
      return {
        __type: "geopoint",
        latitude: maybeGeoPoint.latitude,
        longitude: maybeGeoPoint.longitude,
      };
    }
    if (typeof maybeGeoPoint.path === "string") {
      return {
        __type: "documentReference",
        path: maybeGeoPoint.path,
      };
    }

    return Object.fromEntries(
      Object.entries(value).map(([key, nested]) => [key, normalizeExportValue(nested)]),
    );
  }

  return String(value);
};

const exportDocument = async (
  documentRef: FirebaseFirestore.DocumentReference,
): Promise<ExportedDocumentNode> => {
  const snapshot = await documentRef.get();
  const subcollections = await documentRef.listCollections();
  return {
    fullPath: documentRef.path,
    documentId: documentRef.id,
    data: normalizeExportValue(snapshot.data() ?? {}),
    subcollections: await Promise.all(
      subcollections.map(async (collectionRef) => exportCollection(collectionRef)),
    ),
  };
};

const exportCollection = async (
  collectionRef: FirebaseFirestore.CollectionReference,
): Promise<ExportedCollectionNode> => {
  const documentRefs = await collectionRef.listDocuments();
  return {
    fullPath: collectionRef.path,
    documents: await Promise.all(documentRefs.map(async (documentRef) => exportDocument(documentRef))),
  };
};

const getBearerToken = (authorizationHeader: string | null) => {
  if (!authorizationHeader?.startsWith("Bearer ")) return null;
  return authorizationHeader.slice("Bearer ".length).trim() || null;
};

const formatFilenameDate = (date: Date) => {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Calcutta",
  }).formatToParts(date);

  const lookup = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${lookup.year}-${lookup.month}-${lookup.day}-${lookup.hour}-${lookup.minute}`;
};

export async function POST(request: Request) {
  try {
    const token = getBearerToken(request.headers.get("authorization"));
    if (!token) {
      return NextResponse.json({ error: "Missing Firebase auth token." }, { status: 401 });
    }

    const auth = getFirebaseAdminAuth();
    const decodedToken = await auth.verifyIdToken(token);
    const businessId = getFirebaseBusinessId();
    if (!businessId) {
      return NextResponse.json({ error: "Firebase business id is not configured." }, { status: 500 });
    }

    const db = getFirebaseAdminDb();
    const authSettingsSnapshot = await db.doc(settingsDocPath(businessId, "auth")).get();
    const authSettings = authSettingsSnapshot.exists
      ? (authSettingsSnapshot.data() as { adminUid?: string | null; adminEmail?: string | null })
      : null;
    const normalizedEmail = decodedToken.email?.trim().toLowerCase() ?? null;
    const isAllowed =
      (Boolean(authSettings?.adminUid) && authSettings?.adminUid === decodedToken.uid) ||
      (Boolean(authSettings?.adminEmail) && authSettings?.adminEmail?.trim().toLowerCase() === normalizedEmail);

    if (!isAllowed) {
      return NextResponse.json({ error: "Only admin/owner accounts can export a full database snapshot." }, { status: 403 });
    }

    const rootCollections = await db.listCollections();
    const exportedCollections = await Promise.all(
      rootCollections.map(async (collectionRef) => exportCollection(collectionRef)),
    );
    const exportedAt = new Date();
    const filename = `firestore-full-snapshot-${formatFilenameDate(exportedAt)}.json`;

    const payload = {
      exportedAt: exportedAt.toISOString(),
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || null,
      businessId,
      rootCollections: exportedCollections,
    };

    return new Response(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to export Firestore snapshot.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
