
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Book, Atom, Code, Palmtree, Mic, Utensils, History, Globe, Brain, Dna, FlaskConical, Languages, Gamepad2 } from "lucide-react";
import Link from "next/link";

const subjects = [
  { name: 'Mathematics', icon: <Book /> },
  { name: 'Science', icon: <Atom /> },
  { name: 'English', icon: <Languages /> },
  { name: 'History', icon: <History /> },
  { name: 'Geography', icon: <Globe /> },
  { name: 'Biology', icon: <Dna /> },
  { name: 'Chemistry', icon: <FlaskConical /> },
  { name: 'Physics', icon: <Atom /> },
  { name: 'Computer Science', icon: <Code /> },
  { name: 'Art', icon: <Palmtree /> },
  { name: 'Music', icon: <Mic /> },
  { name: 'Mythology', icon: <Brain /> },
  { name: 'Entertainment', icon: <Mic /> },
  { name: 'General Knowledge', icon: <Brain /> },
  { name: 'Current Affairs', icon: <Globe /> },
  { name: 'Environmental Science', icon: <Palmtree /> },
  { name: 'Civics', icon: <Book /> },
  { name: 'Economics', icon: <Book /> },
  { name: 'Cooking', icon: <Utensils /> },
  { name: 'Games & Challenges', icon: <Gamepad2 />},
];

export default function SubjectsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Explore Subjects</h1>
        <p className="text-muted-foreground">
          Dive into your favorite topics and discover new content.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {subjects.map((subject) => (
          <Link key={subject.name} href={`/dashboard/subjects/${subject.name.toLowerCase().replace(/ & /g, '-')}`}>
            <Card className="flex h-full flex-col items-center justify-center p-6 transition-all hover:bg-primary/10 hover:shadow-lg">
              <div className="mb-4 text-primary">{subject.icon}</div>
              <CardHeader className="p-0">
                <CardTitle className="text-center text-base">{subject.name}</CardTitle>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
