"use client";

import { useEffect, useState } from "react";

function decodeVapidKey(value: string) {
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((character) => character.charCodeAt(0)));
}

export default function NotificationToggle() {
  const [status, setStatus] = useState<
    "loading" | "ready" | "enabled" | "unavailable" | "error"
  >("loading");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const checkSupport = async () => {
      if (
        !("serviceWorker" in navigator) ||
        !("PushManager" in window) ||
        !("Notification" in window)
      ) {
        setStatus("unavailable");
        return;
      }

      const response = await fetch("/api/push-subscriptions");
      if (!response.ok) throw new Error("Unable to check notification settings.");
      const data: { enabled?: boolean; publicKey?: string | null } =
        await response.json();
      if (!data.enabled || !data.publicKey) {
        setStatus("unavailable");
        setMessage("Add VAPID keys to enable notifications.");
        return;
      }

      const registration = await navigator.serviceWorker.register("/push-sw.js");
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        setStatus("enabled");
        setMessage("Enabled on this browser.");
      } else {
        setStatus("ready");
      }
    };

    checkSupport().catch(() => {
      setStatus("error");
      setMessage("Unable to check notification support.");
    });
  }, []);

  const enableNotifications = async () => {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/push-subscriptions");
      if (!response.ok) throw new Error("Unable to check notification settings.");
      const data: { publicKey?: string | null } = await response.json();
      if (!data.publicKey) {
        setStatus("unavailable");
        setMessage("Add VAPID keys to enable notifications.");
        return;
      }

      const permission =
        Notification.permission === "granted"
          ? "granted"
          : await Notification.requestPermission();

      if (permission !== "granted") {
        setStatus("ready");
        setMessage(
          permission === "denied"
            ? "Notifications are blocked. Allow them in your browser site settings, then try again."
            : "Permission was not granted. Try again and allow notifications when prompted.",
        );
        return;
      }

      const registration = await navigator.serviceWorker.ready;
      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: decodeVapidKey(data.publicKey),
        });
      }

      const saveResponse = await fetch("/api/push-subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subscription.toJSON()),
      });

      if (!saveResponse.ok) throw new Error("Unable to save notification settings.");
      setStatus("enabled");
      setMessage(
        "Enabled on this browser. If no prompt appeared, permission was already allowed for this site.",
      );
    } catch (error) {
      setStatus("ready");
      setMessage(
        error instanceof Error ? error.message : "Unable to enable notifications.",
      );
    } finally {
      setBusy(false);
    }
  };

  const disableNotifications = async () => {
    setBusy(true);
    setMessage("");
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        const response = await fetch("/api/push-subscriptions", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        });
        if (!response.ok) throw new Error("Unable to disable notifications.");
        await subscription.unsubscribe();
      }

      setStatus("ready");
      setMessage("Notifications turned off for this browser.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to disable notifications.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="flex flex-col gap-4 rounded-sm border border-line bg-paper p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-[11px] uppercase tracking-[0.18em] text-clay">
          Notifications
        </p>
        <p className="mt-1 text-sm text-ink">
          Browser alerts for new orders
          {status === "enabled" ? " · On" : ""}
        </p>
        {message && <p className="mt-2 text-xs text-clay">{message}</p>}
      </div>
      {status === "enabled" ? (
        <button
          type="button"
          onClick={() => void disableNotifications()}
          disabled={busy}
          className="border border-line bg-ivory px-4 py-2 text-[11px] uppercase tracking-[0.18em] text-ink transition-colors hover:border-burgundy hover:text-burgundy disabled:opacity-50"
        >
          {busy ? "Updating…" : "Disable notifications"}
        </button>
      ) : status === "unavailable" ? (
        <span className="text-xs text-clay">
          {message || "Unavailable in this browser"}
        </span>
      ) : (
        <button
          type="button"
          onClick={() => void enableNotifications()}
          disabled={status === "loading" || busy}
          className="bg-burgundy px-4 py-2 text-[11px] uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-burgundy-deep disabled:opacity-50"
        >
          {status === "loading" || busy ? "Updating…" : "Enable notifications"}
        </button>
      )}
    </section>
  );
}
