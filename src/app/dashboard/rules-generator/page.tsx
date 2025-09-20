import RulesGenerator from "@/components/rules-generator";

export default function RulesGeneratorPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Firestore Rules Generator</h1>
        <p className="text-muted-foreground">
          Use AI to generate secure Firestore rules based on your data schema and requirements.
        </p>
      </div>
      <RulesGenerator />
    </div>
  );
}
