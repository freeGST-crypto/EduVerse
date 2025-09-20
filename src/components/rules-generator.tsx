
"use client";

import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { generateRules } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Sparkles } from "lucide-react";
import CodeBlock from "./ui/code-block";
import { motion } from "framer-motion";

const initialState = {
  message: "",
  rules: null,
};

const userModelSchema = `
userId (unique)
name, email, avatarUrl
age, gender
location, school, grade
parentEmail (for parental controls)
isParentalVerified (boolean)
knowledgePoints: integer (total points earned)
wallet: object with:
  earned: integer
  redeemed: integer
  transactionHistory: array of:
    type ("earn" | "redeem")
    source (e.g. "post", "quiz", "purchase", etc.)
    points: number
    timestamp
`.trim();

const parentalControlRequirements = "Only authenticated parents linked by parentEmail can view or manage their child's data. A child's 'isParentalVerified' status can only be updated by their verified parent.".trim();
const pointDataRequirements = "Users can only read their own knowledgePoints and wallet data. No user can modify another user's points or wallet directly. Updates must go through trusted server-side functions.".trim();

const communityModulesSchema = `
- Posts Feed (posts collection):
  - postId, authorId, content, timestamp
  - likes: array of userIds
  - comments: subcollection with: commentId, authorId, text, timestamp
- Stories (stories collection):
  - storyId, userId, mediaUrl, type ("image" | "video"), caption, timestamp
  - Rule: Auto-delete after 24 hours (mention TTL policy).
- Study Rooms (studyRooms collection):
  - roomId, topic, hostId, startTime, description
  - participants: array of userIds
- Chat System (chatThreads collection):
  - threadId, participants: array of userIds
  - messages: subcollection with: messageId, senderId, text, timestamp, isRead
`.trim();

const gamificationSchema = `
- Leaderboard (leaderboards collection):
  - userId, rank, points, lastUpdated
  - Rule: Auto-calculated, read-only for clients.
- Games & Quizzes (games collection):
  - gameId, title, type, difficulty, questions
  - Rule: Read-only for clients. Points awarded via server function.
`.trim();

const skillShowcaseSchema = `
- Talent Hub (talents collection):
  - entryId, userId, mediaUrl, category, title, description, timestamp
  - likes: array of userIds
  - Rule: Users can create/delete their own entries. Likes update a counter.
`.trim();

const redemptionSchema = `
- Rewards Store (rewards collection):
  - rewardId, title, pointsRequired, inventory, type
  - Rule: Read-only for clients.
- Redemption Process:
  - Points deducted from user's wallet.
  - Transaction logged in history.
  - This must be a server-side operation.
`.trim();

const moderationSchema = `
- All public content (posts, comments, talents, stories) should have:
  - isFlagged (boolean), flagReason (string)
- Admin-only collection (moderationQueue):
  - Contains references to flagged content.
  - Rule: Only admin users can read/write to this collection.
`.trim();

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
      {pending ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Sparkles className="mr-2 h-4 w-4" />
      )}
      Generate Rules
    </Button>
  );
}

export default function RulesGenerator() {
  const [state, formAction] = useActionState(generateRules, initialState);
  const { toast } = useToast();

  useEffect(() => {
    if (state?.message && state.message !== "success") {
      toast({
        variant: "destructive",
        title: "Error",
        description: state.message,
      });
    }
  }, [state, toast]);

  return (
    <form action={formAction} className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle>User Model Schema</CardTitle>
          </CardHeader>
          <CardContent>
            <Label htmlFor="userModelSchema" className="sr-only">User Model Schema</Label>
            <Textarea
              id="userModelSchema"
              name="userModelSchema"
              defaultValue={userModelSchema}
              rows={12}
              className="text-xs"
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Parental Control</CardTitle>
          </CardHeader>
          <CardContent>
            <Label htmlFor="parentalControlRequirements" className="sr-only">Parental Control Requirements</Label>
            <Textarea
              id="parentalControlRequirements"
              name="parentalControlRequirements"
              defaultValue={parentalControlRequirements}
              rows={5}
              className="text-xs"
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Point Data Rules</CardTitle>
          </CardHeader>
          <CardContent>
            <Label htmlFor="pointDataRequirements" className="sr-only">Point Data Requirements</Label>
            <Textarea
              id="pointDataRequirements"
              name="pointDataRequirements"
              defaultValue={pointDataRequirements}
              rows={5}
              className="text-xs"
            />
          </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Community Modules</CardTitle>
            </CardHeader>
            <CardContent>
                <Label htmlFor="communityModulesSchema" className="sr-only">Community Modules Schema</Label>
                <Textarea
                    id="communityModulesSchema"
                    name="communityModulesSchema"
                    defaultValue={communityModulesSchema}
                    rows={10}
                    className="text-xs"
                />
            </CardContent>
        </Card>
         <Card>
            <CardHeader>
                <CardTitle>Gamification</CardTitle>
            </CardHeader>
            <CardContent>
                <Label htmlFor="gamificationSchema" className="sr-only">Gamification Schema</Label>
                <Textarea
                    id="gamificationSchema"
                    name="gamificationSchema"
                    defaultValue={gamificationSchema}
                    rows={6}
                    className="text-xs"
                />
            </CardContent>
        </Card>
         <Card>
            <CardHeader>
                <CardTitle>Skill Showcase</CardTitle>
            </CardHeader>
            <CardContent>
                <Label htmlFor="skillShowcaseSchema" className="sr-only">Skill Showcase Schema</Label>
                <Textarea
                    id="skillShowcaseSchema"
                    name="skillShowcaseSchema"
                    defaultValue={skillShowcaseSchema}
                    rows={5}
                    className="text-xs"
                />
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Redemption System</CardTitle>
            </CardHeader>
            <CardContent>
                <Label htmlFor="redemptionSchema" className="sr-only">Redemption System Schema</Label>
                <Textarea
                    id="redemptionSchema"
                    name="redemptionSchema"
                    defaultValue={redemptionSchema}
                    rows={6}
                    className="text-xs"
                />
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Moderation</CardTitle>
            </CardHeader>
            <CardContent>
                <Label htmlFor="moderationSchema" className="sr-only">Moderation Schema</Label>
                <Textarea
                    id="moderationSchema"
                    name="moderationSchema"
                    defaultValue={moderationSchema}
                    rows={5}
                    className="text-xs"
                />
            </CardContent>
        </Card>
        <SubmitButton />
      </div>
      <div className="lg:col-span-2">
        <Card className="h-full">
          <CardHeader>
            <CardTitle>Generated Firestore Rules</CardTitle>
            <CardDescription>
              The AI-generated security rules will appear here.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {state.rules ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <CodeBlock code={state.rules} />
                </motion.div>
            ) : (
                <div className="flex h-96 items-center justify-center rounded-lg border-2 border-dashed">
                    <p className="text-muted-foreground">Waiting for generation...</p>
                </div>
            )}
          </CardContent>
        </Card>
      </div>
    </form>
  );
}
