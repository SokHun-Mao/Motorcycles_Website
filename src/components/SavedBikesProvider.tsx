"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { Motorcycle } from "@/lib/types";

const SAVED_KEY = "moto_saved_bikes_v1";
const RECENT_KEY = "moto_recent_bikes_v1";

interface SavedBikesContextValue {
  savedBikes: Motorcycle[];
  recentBikes: Motorcycle[];
  isSaved: (id: string) => boolean;
  toggleSaved: (bike: Motorcycle) => void;
  addRecent: (bike: Motorcycle) => void;
  clearSaved: () => void;
}

const SavedBikesContext = createContext<SavedBikesContextValue>({
  savedBikes: [],
  recentBikes: [],
  isSaved: () => false,
  toggleSaved: () => {},
  addRecent: () => {},
  clearSaved: () => {},
});

function toCompactBike(b: Motorcycle): Motorcycle {
  return {
    ...b,
    variants: undefined,
    images: undefined,
  };
}

export function SavedBikesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [savedBikes, setSavedBikes] = useState<Motorcycle[]>([]);
  const [recentBikes, setRecentBikes] = useState<Motorcycle[]>([]);

  useEffect(() => {
    try {
      const rawSaved = localStorage.getItem(SAVED_KEY);
      if (rawSaved) setSavedBikes(JSON.parse(rawSaved));
      const rawRecent = localStorage.getItem(RECENT_KEY);
      if (rawRecent) setRecentBikes(JSON.parse(rawRecent));
    } catch {
      // ignore storage errors
    }
  }, []);

  const isSaved = (id: string) => savedBikes.some((b) => b.id === id);

  const toggleSaved = (bike: Motorcycle) => {
    setSavedBikes((prev) => {
      const exists = prev.some((b) => b.id === bike.id);
      const next = exists
        ? prev.filter((b) => b.id !== bike.id)
        : [toCompactBike(bike), ...prev].slice(0, 20);
      try {
        localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const addRecent = (bike: Motorcycle) => {
    setRecentBikes((prev) => {
      const filtered = prev.filter((b) => b.id !== bike.id);
      const next = [toCompactBike(bike), ...filtered].slice(0, 5);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const clearSaved = () => {
    setSavedBikes([]);
    try {
      localStorage.removeItem(SAVED_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <SavedBikesContext.Provider
      value={{
        savedBikes,
        recentBikes,
        isSaved,
        toggleSaved,
        addRecent,
        clearSaved,
      }}
    >
      {children}
    </SavedBikesContext.Provider>
  );
}

export function useSavedBikes() {
  return useContext(SavedBikesContext);
}
