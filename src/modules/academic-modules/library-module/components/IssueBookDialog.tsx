import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLibrary } from "../contexts/LibraryContext";
import { useToast } from "@/hooks/use-toast";

interface IssueBookDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const IssueBookDialog = ({ open, onOpenChange }: IssueBookDialogProps) => {
  const { books, members, issueBook } = useLibrary();
  const { toast } = useToast();
  const [selectedBook, setSelectedBook] = useState("");
  const [selectedMember, setSelectedMember] = useState("");

  const availableBooks = books.filter(book => book.availableCopies > 0);

  const handleIssue = () => {
    if (!selectedBook || !selectedMember) {
      toast({
        title: "Error",
        description: "Please select both a book and a member",
        variant: "destructive",
      });
      return;
    }

    const member = members.find(m => m.id === selectedMember);
    if (member && member.booksIssued >= member.maxBooksAllowed) {
      toast({
        title: "Limit Reached",
        description: `${member.name} has reached maximum book limit`,
        variant: "destructive",
      });
      return;
    }

    issueBook(selectedBook, selectedMember);
    toast({
      title: "Success",
      description: "Book issued successfully",
    });
    onOpenChange(false);
    setSelectedBook("");
    setSelectedMember("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Issue Book</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Select Book</Label>
            <Select value={selectedBook} onValueChange={setSelectedBook}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a book" />
              </SelectTrigger>
              <SelectContent>
                {availableBooks.map(book => (
                  <SelectItem key={book.id} value={book.id}>
                    {book.title} - {book.author} ({book.availableCopies} available)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Select Member</Label>
            <Select value={selectedMember} onValueChange={setSelectedMember}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a member" />
              </SelectTrigger>
              <SelectContent>
                {members.filter(m => m.status === "active").map(member => (
                  <SelectItem key={member.id} value={member.id}>
                    {member.name} - {member.membershipId} ({member.type})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleIssue}>Issue Book</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
