import { useState } from "react";
import { LibraryProvider, useLibrary } from "../contexts/LibraryContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatCard } from "../components/StatCard";
import { BookCard } from "../components/BookCard";
import { IssueBookDialog } from "../components/IssueBookDialog";
import { 
  Library, 
  Book, 
  Users, 
  BookOpen, 
  AlertCircle, 
  DollarSign,
  Search,
  Plus,
  BookMarked,
  UserPlus,
  BookCopy
} from "lucide-react";
import { formatCurrency } from "../lib/utils";

const LibraryContent = () => {
  const { books, members, transactions, fines, statistics } = useLibrary();
  const [searchQuery, setSearchQuery] = useState("");
  const [issueDialogOpen, setIssueDialogOpen] = useState(false);

  const filteredBooks = books.filter(book => 
    book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
    book.isbn.includes(searchQuery)
  );

  const activeTransactions = transactions.filter(t => t.status === "active" || t.status === "overdue");
  const pendingFines = fines.filter(f => f.status === "pending");

  return (
    <div className="min-h-screen bg-background p-3 sm:p-4 md:p-6 space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2 sm:p-3 rounded-lg">
            <Library className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">Library Management</h1>
            <p className="text-sm text-muted-foreground">Manage books, members, and transactions</p>
          </div>
        </div>
        <Button onClick={() => setIssueDialogOpen(true)} className="w-full sm:w-auto">
          <BookCopy className="h-4 w-4 mr-2" />
          Issue Book
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          title="Total Books"
          value={statistics.totalBooks}
          icon={Book}
          description="In collection"
        />
        <StatCard
          title="Available"
          value={statistics.availableBooks}
          icon={BookOpen}
          description="Ready to issue"
        />
        <StatCard
          title="Borrowed"
          value={statistics.borrowedBooks}
          icon={BookMarked}
          description="Currently out"
        />
        <StatCard
          title="Total Members"
          value={statistics.totalMembers}
          icon={Users}
          description="Registered"
        />
      </div>

      {/* Main Content */}
      <Tabs defaultValue="books" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 h-auto gap-1">
          <TabsTrigger value="books" className="text-xs sm:text-sm">Books</TabsTrigger>
          <TabsTrigger value="members" className="text-xs sm:text-sm">Members</TabsTrigger>
          <TabsTrigger value="transactions" className="text-xs sm:text-sm">Transactions</TabsTrigger>
          <TabsTrigger value="fines" className="text-xs sm:text-sm">Fines</TabsTrigger>
        </TabsList>

        {/* Books Tab */}
        <TabsContent value="books" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <CardTitle>Book Catalog</CardTitle>
                  <CardDescription>Browse and manage library books</CardDescription>
                </div>
                <Button size="sm" className="w-full sm:w-auto">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Book
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by title, author, or ISBN..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredBooks.map(book => (
                  <BookCard
                    key={book.id}
                    book={book}
                    onView={() => {}}
                    onEdit={() => {}}
                    onDelete={() => {}}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Members Tab */}
        <TabsContent value="members" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <CardTitle>Library Members</CardTitle>
                  <CardDescription>Manage students, teachers, and staff</CardDescription>
                </div>
                <Button size="sm" className="w-full sm:w-auto">
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add Member
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {members.map(member => (
                  <div key={member.id} className="p-3 sm:p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-semibold text-sm sm:text-base">{member.name}</h4>
                          <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded">
                            {member.type}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-muted-foreground">{member.membershipId}</p>
                        {member.class && <p className="text-xs sm:text-sm text-muted-foreground">Class: {member.class}</p>}
                        {member.department && <p className="text-xs sm:text-sm text-muted-foreground">Dept: {member.department}</p>}
                      </div>
                      <div className="flex flex-row sm:flex-col items-end gap-2 text-xs sm:text-sm">
                        <span className="text-muted-foreground">Books: {member.booksIssued}/{member.maxBooksAllowed}</span>
                        {member.fineAmount > 0 && (
                          <span className="text-destructive font-semibold">
                            Fine: {formatCurrency(member.fineAmount)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Transactions Tab */}
        <TabsContent value="transactions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Active Transactions</CardTitle>
              <CardDescription>Current book loans and reservations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {activeTransactions.map(transaction => (
                  <div key={transaction.id} className="p-3 sm:p-4 border rounded-lg">
                    <div className="flex flex-col sm:flex-row justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <h4 className="font-semibold text-sm sm:text-base truncate">{transaction.bookTitle}</h4>
                        <p className="text-xs sm:text-sm text-muted-foreground">{transaction.memberName}</p>
                        <div className="flex flex-wrap gap-2 text-xs sm:text-sm">
                          <span>Issued: {new Date(transaction.issueDate).toLocaleDateString()}</span>
                          <span className="text-muted-foreground">•</span>
                          <span>Due: {new Date(transaction.dueDate).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <Button size="sm" variant="outline" className="sm:self-start">
                        Return
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Fines Tab */}
        <TabsContent value="fines" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Pending Fines</CardTitle>
              <CardDescription>Overdue charges and penalties</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pendingFines.map(fine => (
                  <div key={fine.id} className="p-3 sm:p-4 border rounded-lg border-destructive/20 bg-destructive/5">
                    <div className="flex flex-col sm:flex-row justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <h4 className="font-semibold text-sm sm:text-base truncate">{fine.bookTitle}</h4>
                        <p className="text-xs sm:text-sm text-muted-foreground">{fine.memberName}</p>
                        <p className="text-xs sm:text-sm text-muted-foreground">{fine.reason}</p>
                      </div>
                      <div className="flex flex-row sm:flex-col items-end gap-2">
                        <span className="text-base sm:text-lg font-bold text-destructive">
                          {formatCurrency(fine.amount)}
                        </span>
                        <Button size="sm" variant="outline" className="text-xs">
                          Mark Paid
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <IssueBookDialog open={issueDialogOpen} onOpenChange={setIssueDialogOpen} />
    </div>
  );
};

const LibraryIndex = () => {
  return (
    <LibraryProvider>
      <LibraryContent />
    </LibraryProvider>
  );
};

export default LibraryIndex;
