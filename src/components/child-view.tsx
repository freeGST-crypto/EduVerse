"use client";

import type { User } from "@/lib/types";
import { motion } from 'framer-motion';
import PostsFeed from './posts-feed';
import { StoryReel } from './story-reel';

interface ChildViewProps {
  child: User;
}

export default function ChildView({ child }: ChildViewProps) {
  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <StoryReel />
      </motion.div>
      
      <div className="w-full">
        <PostsFeed />
      </div>
    </div>
  );
}
