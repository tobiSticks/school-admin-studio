import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, BookOpen, Plus, FileText } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

interface CurriculumTopic {
  id: string;
  subject: string;
  grade: number;
  topic: string;
  learningOutcomes: string[];
  resources: string[];
  lessons: number;
}

const Curriculum = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGrade, setSelectedGrade] = useState<number | null>(null);

  const curriculumData: CurriculumTopic[] = [
    {
      id: "1",
      subject: "Mathematics",
      grade: 5,
      topic: "Fractions and Decimals",
      learningOutcomes: [
        "Understand fraction concepts and operations",
        "Convert between fractions and decimals",
        "Solve real-world problems using fractions",
      ],
      resources: ["Textbook Chapter 3", "Online Practice Worksheets", "Manipulative Kit"],
      lessons: 8,
    },
    {
      id: "2",
      subject: "Science",
      grade: 6,
      topic: "Environmental Science",
      learningOutcomes: [
        "Identify major ecosystems and their characteristics",
        "Understand food chains and energy flow",
        "Recognize human impact on the environment",
      ],
      resources: ["Science Textbook Unit 4", "Documentary: Planet Earth", "Field Trip Guide"],
      lessons: 12,
    },
    {
      id: "3",
      subject: "English",
      grade: 7,
      topic: "Literary Analysis",
      learningOutcomes: [
        "Analyze themes and motifs in literature",
        "Identify literary devices and their effects",
        "Write analytical essays",
      ],
      resources: ["Reading List", "Essay Writing Guide", "Literary Terms Handbook"],
      lessons: 10,
    },
  ];

  const filteredCurriculum = curriculumData.filter((item) => {
    const matchesSearch =
      item.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.topic.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGrade = selectedGrade === null || item.grade === selectedGrade;
    return matchesSearch && matchesGrade;
  });

  const grades = Array.from(new Set(curriculumData.map((item) => item.grade))).sort();
  const subjects = Array.from(new Set(curriculumData.map((item) => item.subject)));

  return (
    <div className="space-y-6">
      {/* Header and Filters */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search curriculum topics..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="flex gap-2">
          <Button
            variant={selectedGrade === null ? "default" : "outline"}
            onClick={() => setSelectedGrade(null)}
            className={selectedGrade === null ? "bg-primary" : ""}
          >
            All Grades
          </Button>
          {grades.map((grade) => (
            <Button
              key={grade}
              variant={selectedGrade === grade ? "default" : "outline"}
              onClick={() => setSelectedGrade(grade)}
              className={selectedGrade === grade ? "bg-primary" : ""}
            >
              Grade {grade}
            </Button>
          ))}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary rounded-lg">
              <BookOpen className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Topics</p>
              <p className="text-2xl font-bold text-foreground">{curriculumData.length}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-secondary rounded-lg">
              <FileText className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Subjects</p>
              <p className="text-2xl font-bold text-foreground">{subjects.length}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-accent rounded-lg">
              <Plus className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Grade Levels</p>
              <p className="text-2xl font-bold text-foreground">{grades.length}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Curriculum Content */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-foreground">Curriculum Library</h3>
          <Button className="bg-primary hover:bg-primary/90">
            <Plus className="mr-2 h-4 w-4" />
            Add Topic
          </Button>
        </div>

        <Accordion type="single" collapsible className="space-y-2">
          {filteredCurriculum.map((item) => (
            <AccordionItem key={item.id} value={item.id} className="border rounded-lg px-4">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-3 text-left">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-foreground">{item.topic}</h4>
                      <Badge variant="secondary">{item.subject}</Badge>
                      <Badge variant="outline">Grade {item.grade}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{item.lessons} lessons available</p>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4">
                <div className="space-y-4">
                  <div>
                    <h5 className="font-medium text-foreground mb-2">Learning Outcomes</h5>
                    <ul className="space-y-1">
                      {item.learningOutcomes.map((outcome, index) => (
                        <li key={index} className="text-sm text-muted-foreground flex items-start">
                          <span className="mr-2">•</span>
                          <span>{outcome}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h5 className="font-medium text-foreground mb-2">Resources</h5>
                    <div className="flex flex-wrap gap-2">
                      {item.resources.map((resource, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {resource}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        {filteredCurriculum.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No curriculum topics found matching your criteria.</p>
          </div>
        )}
      </Card>
    </div>
  );
};

export default Curriculum;
