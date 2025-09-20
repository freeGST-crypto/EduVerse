import StudyRooms from "@/components/study-rooms";

export default function StudyRoomsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Study Rooms</h1>
        <p className="text-muted-foreground">
          Join a study room to collaborate with peers and earn points.
        </p>
      </div>
      <StudyRooms />
    </div>
  );
}
