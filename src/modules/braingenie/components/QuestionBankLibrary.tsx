import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { BookOpen, Trash2, Eye, Search } from "lucide-react";
import type { QuestionBank } from "../types";

interface Props {
  banks: QuestionBank[];
  isLoading: boolean;
  onView: (bankId: string) => void;
  onDelete: (bankId: string) => void;
}

const boardColors: Record<string, string> = {
  jamb: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  waec: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  neco: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  custom: "bg-muted text-muted-foreground",
};

export default function QuestionBankLibrary({ banks, isLoading, onView, onDelete }: Props) {
  const [search, setSearch] = useState("");

  const filtered = banks.filter((b) =>
    b.title.toLowerCase().includes(search.toLowerCase()) ||
    b.subject.toLowerCase().includes(search.toLowerCase()) ||
    b.class_level.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          Question Bank Library
        </CardTitle>
        <CardDescription>{banks.length} question banks saved</CardDescription>
        <div className="relative mt-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search banks..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading ? (
          <p className="text-center text-muted-foreground py-8">Loading...</p>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>{banks.length === 0 ? "No saved question banks yet. Generate questions to get started." : "No results found."}</p>
          </div>
        ) : (
          filtered.map((bank) => (
            <Card key={bank.id} className="hover:shadow-sm transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-1 flex-1">
                    <h4 className="font-semibold">{bank.title}</h4>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge className={boardColors[bank.exam_board] || boardColors.custom}>
                        {bank.exam_board.toUpperCase()}
                      </Badge>
                      <Badge variant="outline">{bank.subject}</Badge>
                      <Badge variant="outline">{bank.class_level}</Badge>
                      <span className="text-xs text-muted-foreground">{bank.total_questions} questions</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {bank.source_document_name && `Source: ${bank.source_document_name} • `}
                      {new Date(bank.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => onView(bank.id)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => onDelete(bank.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </CardContent>
    </Card>
  );
}
