import { useEffect, useState } from 'react';
import { CloudOff } from 'lucide-react';

/**
 * Appears only while the device is offline. Ekoms is local-first, so the copy
 * reassures rather than alarms: everything keeps working and is saved on-device.
 */
export function OfflineIndicator() {
  const [offline, setOffline] = useState(typeof navigator !== 'undefined' && !navigator.onLine);
  useEffect(() => {
    const on = () => setOffline(false);
    const off = () => setOffline(true);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  return (
    <div className="offline" data-show={offline} role="status" aria-live="polite">
      {offline ? (
        <>
          <CloudOff size={15} aria-hidden />
          <span>Ngoại tuyến · dữ liệu vẫn được lưu trên máy</span>
        </>
      ) : null}
    </div>
  );
}
