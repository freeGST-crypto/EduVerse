
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Book, Atom, Code, Palmtree, Mic, Utensils, History, Globe, Brain, Dna, FlaskConical, Languages, Gamepad2 } from "lucide-react";
import Link from "next/link";

const iconMap: { [key: string]: React.ReactNode } = {
  'mathematics': <Book />,
  'science': <Atom />,
  'english': <Languages />,
  'history': <History />,
  'geography': <Globe />,
  'biology': <Dna />,
  'chemistry': <FlaskConical />,
  'physics': <Atom />,
  'computer science': <Code />,
  'art': <Palmtree />,
  'music': <Mic />,
  'mythology': <Brain />,
  'entertainment': <Mic />,
  'general knowledge': <Brain />,
  'current affairs': <Globe />,
  'environmental science': <Palmtree />,
  'civics': <Book />,
  'economics': <Book />,
  'cooking': <Utensils />,
  'games & challenges': <Gamepad2 />,
};

const allSubjects = [
  'Mathematics', 'Science', 'English', 'History', 'Geography', 'Biology', 'Chemistry', 'Physics', 'Computer Science', 'Art', 'Music', 'Mythology', 'Entertainment', 'General Knowledge', 'Current Affairs', 'Environmental Science', 'Civics', 'Economics', 'Cooking', 'Games & Challenges'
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
        {allSubjects.map((subject) => (
          <Link key={subject} href={`/dashboard/subjects/${subject.toLowerCase().replace(/ & /g, '-')}`}>
            <Card className="flex h-full flex-col items-center justify-center p-6 transition-all hover:bg-primary/10 hover:shadow-lg">
              <div className="mb-4 text-primary">{iconMap[subject.toLowerCase()] || <Book />}</div>
              <CardHeader className="p-0">
                <CardTitle className="text-center text-base capitalize">{subject}</CardTitle>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
