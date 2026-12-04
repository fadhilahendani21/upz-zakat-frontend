import {
  getStoredJson,
  safeRemoveStorageItem,
  safeSetStorageItem,
  setStoredJson,
} from "../utils/storage";

const STORAGE_KEY_READ = "upz_read_notif_ids";
const STORAGE_KEY_CUSTOM = "upz_custom_notifications";
const STORAGE_KEY_CLEARED = "upz_notifs_cleared";

function getClearedTimestamp() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CLEARED);
    return raw ? Number(raw) : null;
  } catch {
    return null;
  }
}

function setClearedTimestamp(ts) {
  safeSetStorageItem(STORAGE_KEY_CLEARED, String(ts));
}

export function clearAllNotifications() {
  safeRemoveStorageItem(STORAGE_KEY_CUSTOM);
  safeRemoveStorageItem(STORAGE_KEY_READ);
  setClearedTimestamp(Date.now());
  emitUpdate();
}

/**
 * Ambil notifikasi aktivitas nyata dari localStorage (tanpa notifikasi dummy).
 */
export async function getNotifications() {
  const readIds = getReadIds();
  const custom = getCustomNotifs();
  const clearedTs = getClearedTimestamp();

  const allMap = new Map();
  custom.forEach((item) => {
    if (!item || !item.id) return;
    if (clearedTs && item.timestamp && item.timestamp <= clearedTs) {
      return;
    }
    if (!allMap.has(item.id)) {
      allMap.set(item.id, {
        ...item,
        unread: !readIds.includes(item.id),
      });
    }
  });

  return Array.from(allMap.values());
}

function getReadIds() {
  const parsed = getStoredJson(STORAGE_KEY_READ, []);
  return Array.isArray(parsed) ? parsed : [];
}

function saveReadIds(ids) {
  setStoredJson(STORAGE_KEY_READ, ids);
}

function getCustomNotifs() {
  const parsed = getStoredJson(STORAGE_KEY_CUSTOM, []);
  return Array.isArray(parsed) ? parsed : [];
}

function saveCustomNotifs(notifs) {
  setStoredJson(STORAGE_KEY_CUSTOM, notifs);
}

function emitUpdate() {
  window.dispatchEvent(new CustomEvent("upz_notifs_updated"));
}

export function markNotificationAsRead(id) {
  const readIds = getReadIds();
  if (!readIds.includes(id)) {
    readIds.push(id);
    saveReadIds(readIds);
    emitUpdate();
  }
}

export async function markAllNotificationsAsRead() {
  const notifs = await getNotifications();
  const allIds = notifs.map((n) => n.id);
  saveReadIds(allIds);
  emitUpdate();
}

export function addNotification(notif) {
  const custom = getCustomNotifs();
  const newNotif = {
    id: notif.id || `notif-user-${Date.now()}`,
    type: notif.type || "sistem",
    icon: notif.icon || "🔔",
    title: notif.title || "Pemberitahuan Sistem",
    desc: notif.desc || "",
    time: "Baru saja",
    timestamp: Date.now(),
    targetUrl: notif.targetUrl || "/dashboard",
    actionLabel: notif.actionLabel || "Buka",
  };
  custom.unshift(newNotif);
  saveCustomNotifs(custom.slice(0, 30));
  emitUpdate();
}
