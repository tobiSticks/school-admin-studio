import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Book, BookOpen, Eye, Edit, Trash2 } from "lucide-react";
import { Book as BookType } from "../types";
import { getStatusColor } from "../lib/utils";

interface BookCardProps {
  book: BookType;
  onView: (book: BookType) => void;
  onEdit: (book: BookType) => void;
  onDelete: (id: string) => void;
}

export const BookCard = ({ book, onView, onEdit, onDelete }: BookCardProps) => {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-base md:text-lg truncate" title={book.title}>
              {book.title}
            </h3>
            <p className="text-sm text-muted-foreground truncate">{book.author}</p>
          </div>
          <Badge className={getStatusColor(book.status)} variant="secondary">
            {book.status}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-2 text-xs md:text-sm">
          <div>
            <p className="text-muted-foreground">ISBN</p>
            <p className="font-medium truncate" title={book.isbn}>{book.isbn}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Call No.</p>
            <p className="font-medium">{book.callNumber}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Category</p>
            <p className="font-medium">{book.category}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Location</p>
            <p className="font-medium">{book.location}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 text-sm">
          <BookOpen className="h-4 w-4 text-primary" />
          <span>
            <span className="font-semibold">{book.availableCopies}</span> of {book.copies} available
          </span>
        </div>
      </CardContent>
      
      <CardFooter className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => onView(book)} className="flex-1 min-w-[80px]">
          <Eye className="h-4 w-4 mr-1" />
          View
        </Button>
        <Button size="sm" variant="outline" onClick={() => onEdit(book)} className="flex-1 min-w-[80px]">
          <Edit className="h-4 w-4 mr-1" />
          Edit
        </Button>
        <Button size="sm" variant="outline" onClick={() => onDelete(book.id)} className="flex-1 min-w-[80px]">
          <Trash2 className="h-4 w-4 mr-1" />
          Delete
        </Button>
      </CardFooter>
    </Card>
  );
};
