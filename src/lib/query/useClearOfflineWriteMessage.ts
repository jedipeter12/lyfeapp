import { useEffect, type Dispatch, type SetStateAction } from "react";
import { offlineWriteMessage } from "@/lib/supabase/repositories";
import { useOnlineStatus } from "./useOnlineStatus";

export function useClearOfflineWriteMessage(
  setMessage: Dispatch<SetStateAction<string>>,
) {
  const online = useOnlineStatus();

  useEffect(() => {
    if (online) {
      setMessage((current) => (current === offlineWriteMessage ? "" : current));
    }
  }, [online, setMessage]);
}
