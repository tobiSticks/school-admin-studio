export type BookStatus = "available" | "borrowed" | "reserved" | "maintenance" | "lost";
export type MemberType = "student" | "teacher" | "staff";
export type TransactionType = "borrow" | "return" | "reserve" | "renew";

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  callNumber: string; // Dewey Decimal Classification
  category: string;
  publisher: string;
  publicationYear: number;
  edition: string;
  language: string;
  pages: number;
  copies: number;
  availableCopies: number;
  location: string; // Shelf location
  status: BookStatus;
  coverImage?: string;
  description?: string;
  subjects: string[];
  addedDate: string;
  lastUpdated: string;
}

export interface Member {
  id: string;
  name: string;
  membershipId: string;
  type: MemberType;
  class?: string; // For students
  department?: string; // For teachers/staff
  email: string;
  phone: string;
  address: string;
  joinDate: string;
  status: "active" | "suspended" | "inactive";
  booksIssued: number;
  maxBooksAllowed: number;
  fineAmount: number;
}

export interface Transaction {
  id: string;
  bookId: string;
  bookTitle: string;
  memberId: string;
  memberName: string;
  type: TransactionType;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  status: "active" | "overdue" | "returned" | "renewed";
  fineAmount: number;
  notes?: string;
}

export interface Fine {
  id: string;
  transactionId: string;
  memberId: string;
  memberName: string;
  bookTitle: string;
  amount: number;
  reason: string;
  dueDate: string;
  paidDate?: string;
  status: "pending" | "paid" | "waived";
}

export interface LibraryStatistics {
  totalBooks: number;
  availableBooks: number;
  borrowedBooks: number;
  totalMembers: number;
  activeLoans: number;
  overdueBooks: number;
  totalFines: number;
  popularBooks: Array<{
    id: string;
    title: string;
    borrowCount: number;
  }>;
}
