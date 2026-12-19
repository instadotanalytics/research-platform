import React, { createContext, useContext, useEffect, useState } from 'react';

const ReadingListContext = createContext({
  savedPapers: [],
  isSaved: () => false,
  toggleSave: () => {},
  removeSaved: () => {},
  clearSaved: () => {},
  drawerOpen: false,
  setDrawerOpen: () => {},
});

const STORAGE_KEY = 'mpri_reading_list_v1';

export const ReadingListProvider = ({ children }) => {
  const [savedPapers, setSavedPapers] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedPapers));
    } catch {
      // ignore storage quota errors
    }
  }, [savedPapers]);

  const isSaved = (paperId) => savedPapers.some((p) => p._id === paperId);

  const toggleSave = (paper) => {
    if (!paper?._id) return;
    setSavedPapers((prev) => {
      if (prev.some((p) => p._id === paper._id)) {
        return prev.filter((p) => p._id !== paper._id);
      }
      const snapshot = {
        _id: paper._id,
        slug: paper.slug,
        title: paper.title,
        authorName: paper.authorName,
        coAuthors: paper.coAuthors || [],
        publicationDate: paper.publicationDate,
        categoryName: paper.category?.name || paper.categoryName || '',
        journalName: paper.journalName || '',
        volume: paper.volume || '',
        issue: paper.issue || '',
        pageNumbers: paper.pageNumbers || '',
        doi: paper.doi || '',
        keywords: paper.keywords || [],
      };
      return [snapshot, ...prev];
    });
  };

  const removeSaved = (paperId) => {
    setSavedPapers((prev) => prev.filter((p) => p._id !== paperId));
  };

  const clearSaved = () => setSavedPapers([]);

  return (
    <ReadingListContext.Provider
      value={{
        savedPapers,
        isSaved,
        toggleSave,
        removeSaved,
        clearSaved,
        drawerOpen,
        setDrawerOpen,
      }}
    >
      {children}
    </ReadingListContext.Provider>
  );
};

export const useReadingList = () => useContext(ReadingListContext);
