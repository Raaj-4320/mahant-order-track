"use client";

import { useEffect, useMemo, useState } from "react";
import { isAnyFirebaseModeEnabled, isAuthRequiredModeEnabled } from "@/lib/runtimeConfig";
import { getFirebaseConfigStatus } from "@/lib/firebase/client";
import { useAuthUser } from "@/hooks/useAuthUser";
import {
  getAdminRegistrationState,
  getBusinessAuthSettings,
  resolveBusinessMemberForAuthUser,
  touchBusinessMemberLastLogin,
  type AdminRegistrationState,
  type BusinessMemberRecord,
} from "@/services/firebase/adminAuthFirebaseService";

const firebaseStatus = getFirebaseConfigStatus();

export function useBusinessAccess() {
  const auth = useAuthUser();
  const [member, setMember] = useState<BusinessMemberRecord | null>(null);
  const [memberLoading, setMemberLoading] = useState(false);
  const [memberError, setMemberError] = useState<string | null>(null);
  const [registrationState, setRegistrationState] = useState<AdminRegistrationState>({
    hasAdmin: false,
    businessId: firebaseStatus.businessId || "mahant",
  });
  const [registrationLoading, setRegistrationLoading] = useState(
    firebaseStatus.hasFirebaseConfig && (isAuthRequiredModeEnabled() || isAnyFirebaseModeEnabled()),
  );

  const authRequired = firebaseStatus.hasFirebaseConfig && (isAuthRequiredModeEnabled() || isAnyFirebaseModeEnabled());

  useEffect(() => {
    let cancelled = false;
    if (!authRequired) {
      setRegistrationLoading(false);
      return;
    }
    if (!auth.user?.uid) {
      setRegistrationLoading(false);
      return;
    }
    setRegistrationLoading(true);
    getBusinessAuthSettings()
      .then((state) => {
        if (!cancelled) {
          setRegistrationState({
            hasAdmin: state.hasAdmin,
            adminUid: state.adminUid,
            adminEmail: state.adminEmail,
            businessId: state.businessId,
          });
        }
      })
      .finally(() => {
        if (!cancelled) setRegistrationLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authRequired, auth.user?.uid]);

  useEffect(() => {
    let cancelled = false;
    if (!authRequired || !auth.user?.uid) {
      setMember(null);
      setMemberLoading(false);
      setMemberError(null);
      return;
    }

    const authUid = auth.user.uid;
    setMemberLoading(true);
    setMemberError(null);
    resolveBusinessMemberForAuthUser({
      uid: authUid,
      email: auth.user.email,
      name: auth.user.displayName,
    })
      .then(async (record) => {
        if (!record) {
          if (!cancelled) {
            setMember(null);
            setMemberError("This Firebase account is not linked to the configured ERP owner/member.");
          }
          return;
        }

        try {
          await touchBusinessMemberLastLogin(authUid);
        } catch {
          // Non-blocking metadata update.
        }

        if (!cancelled) setMember(record);
      })
      .catch(() => {
        if (!cancelled) {
          setMember(null);
          setMemberError("Unable to verify ERP membership for this account.");
        }
      })
      .finally(() => {
        if (!cancelled) setMemberLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authRequired, auth.user?.uid]);

  const memberRole = member?.role ?? (auth.user ? "admin" : null);
  const canManageMaintenance = Boolean(auth.user);
  const canAccessSettings = Boolean(auth.user);

  return useMemo(
    () => ({
      ...auth,
      authRequired,
      authLoading: auth.loading,
      member,
      memberLoading,
      memberError,
      memberRole,
      hasAdmin: registrationState.hasAdmin,
      registrationLoading,
      canManageMaintenance,
      canAccessSettings,
      businessId: registrationState.businessId,
      refreshRegistrationState: async () => {
        if (!authRequired) return registrationState;
        const next = await getAdminRegistrationState();
        setRegistrationState(next);
        return next;
      },
    }),
    [
      auth,
      authRequired,
      member,
      memberLoading,
      memberError,
      memberRole,
      registrationState,
      registrationLoading,
      canManageMaintenance,
      canAccessSettings,
    ],
  );
}
