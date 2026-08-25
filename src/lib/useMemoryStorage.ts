"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { enableMemoryStorageRead, MEMORY_STORAGE_EVENT } from "@/src/lib/memoryStorage";

export function useMemorySnapshot<T>(reader: () => T) {
  const readerRef = useRef(reader);
  const [snapshot, setSnapshot] = useState<T>(() => reader());

  readerRef.current = reader;

  const refresh = useCallback(() => {
    enableMemoryStorageRead();
    setSnapshot(readerRef.current());
  }, []);

  useEffect(() => {
    refresh();
    window.addEventListener(MEMORY_STORAGE_EVENT, refresh);
    window.addEventListener("storage", refresh);

    return () => {
      window.removeEventListener(MEMORY_STORAGE_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [refresh]);

  return [snapshot, refresh] as const;
}
