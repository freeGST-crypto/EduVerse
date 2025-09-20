"use client";

import { useState } from 'react';

// Placeholder hook
export const useSearch = () => {
  const [searchQuery, setSearchQuery] = useState('');

  return {
    searchQuery,
    setSearchQuery,
  };
};
