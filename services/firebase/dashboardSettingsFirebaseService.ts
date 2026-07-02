"use client";

import { collection, doc, getDoc, getDocs, setDoc } from "firebase/firestore";
import { getFirestoreDb, requireFirebaseBusinessId } from "@/lib/firebase/client";
import { dashboardLoadingNotePath, dashboardLoadingNotesPath, settingsDocPath } from "@/lib/firebase/paths";

type DashboardSettingsRecord = {
  loadingDateNotes?: Record<string, string>;
  updatedAt?: string;
};

const requireDb = () => {
  const db = getFirestoreDb();
  if (!db) throw new Error("Firebase not configured.");
  return db;
};

const businessId = () => requireFirebaseBusinessId();
const dashboardSettingsRef = () => doc(requireDb(), settingsDocPath(businessId(), "dashboard"));
const DASHBOARD_LOADING_NOTE_NOT_SET_ID = "NOT_SET";

const toDashboardLoadingNoteId = (groupKey: string) => groupKey === "Not Set" ? DASHBOARD_LOADING_NOTE_NOT_SET_ID : groupKey;
const fromDashboardLoadingNoteId = (docId: string) => docId === DASHBOARD_LOADING_NOTE_NOT_SET_ID ? "Not Set" : docId;
const dashboardLoadingNoteRef = (groupKey: string) => doc(requireDb(), dashboardLoadingNotePath(businessId(), toDashboardLoadingNoteId(groupKey)));

const normalizeLoadingDateNotes = (value: unknown): Record<string, string> => {
  if (!value || typeof value !== "object") return {};
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>)
      .map(([key, note]) => [String(key), typeof note === "string" ? note : String(note ?? "")])
      .filter(([key]) => key.trim().length > 0),
  );
};

export const dashboardSettingsFirebaseService = {
  async getLoadingDateNotes(): Promise<Record<string, string>> {
    const [collectionSnap, legacySnap] = await Promise.all([
      getDocs(collection(requireDb(), dashboardLoadingNotesPath(businessId()))),
      getDoc(dashboardSettingsRef()),
    ]);
    const nextFromCollection = Object.fromEntries(
      collectionSnap.docs
        .map((entry) => {
          const data = entry.data() as { note?: unknown };
          return [fromDashboardLoadingNoteId(entry.id), typeof data.note === "string" ? data.note : String(data.note ?? "")] as const;
        })
        .filter(([key]) => key.trim().length > 0),
    );
    const nextFromLegacy = legacySnap.exists()
      ? normalizeLoadingDateNotes((legacySnap.data() as DashboardSettingsRecord).loadingDateNotes)
      : {};
    return {
      ...nextFromLegacy,
      ...nextFromCollection,
    };
  },

  async saveLoadingDateNote(groupKey: string, note: string): Promise<void> {
    const trimmedKey = String(groupKey || "").trim();
    if (!trimmedKey) return;
    await setDoc(
      dashboardLoadingNoteRef(trimmedKey),
      {
        note,
        updatedAt: new Date().toISOString(),
      },
      { merge: true },
    );
  },
};
