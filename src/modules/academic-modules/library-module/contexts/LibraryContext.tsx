import React, { createContext, useContext, useState, ReactNode } from "react";
import { Book, Member, Transaction, Fine, LibraryStatistics } from "../types";
import { mockBooks, mockMembers, mockTransactions, mockFines } from "../data/mockData";

interface LibraryContextType {
  books: Book[];
  members: Member[];
  transactions: Transaction[];
  fines: Fine[];
  statistics: LibraryStatistics;
  addBook: (book: Omit<Book, "id">) => void;
  updateBook: (id: string, book: Partial<Book>) => void;
  deleteBook: (id: string) => void;
  addMember: (member: Omit<Member, "id">) => void;
  updateMember: (id: string, member: Partial<Member>) => void;
  issueBook: (bookId: string, memberId: string) => void;
  returnBook: (transactionId: string) => void;
  addFine: (fine: Omit<Fine, "id">) => void;
  payFine: (fineId: string) => void;
}

const LibraryContext = createContext<LibraryContextType | undefined>(undefined);

export const LibraryProvider = ({ children }: { children: ReactNode }) => {
  const [books, setBooks] = useState<Book[]>(mockBooks);
  const [members, setMembers] = useState<Member[]>(mockMembers);
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions);
  const [fines, setFines] = useState<Fine[]>(mockFines);

  const statistics: LibraryStatistics = {
    totalBooks: books.reduce((sum, book) => sum + book.copies, 0),
    availableBooks: books.reduce((sum, book) => sum + book.availableCopies, 0),
    borrowedBooks: transactions.filter(t => t.status === "active").length,
    totalMembers: members.length,
    activeLoans: transactions.filter(t => t.status === "active" || t.status === "overdue").length,
    overdueBooks: transactions.filter(t => t.status === "overdue").length,
    totalFines: fines.filter(f => f.status === "pending").reduce((sum, f) => sum + f.amount, 0),
    popularBooks: [],
  };

  const addBook = (book: Omit<Book, "id">) => {
    const newBook = { ...book, id: Date.now().toString() };
    setBooks([...books, newBook]);
  };

  const updateBook = (id: string, updatedBook: Partial<Book>) => {
    setBooks(books.map(book => book.id === id ? { ...book, ...updatedBook } : book));
  };

  const deleteBook = (id: string) => {
    setBooks(books.filter(book => book.id !== id));
  };

  const addMember = (member: Omit<Member, "id">) => {
    const newMember = { ...member, id: Date.now().toString() };
    setMembers([...members, newMember]);
  };

  const updateMember = (id: string, updatedMember: Partial<Member>) => {
    setMembers(members.map(member => member.id === id ? { ...member, ...updatedMember } : member));
  };

  const issueBook = (bookId: string, memberId: string) => {
    const book = books.find(b => b.id === bookId);
    const member = members.find(m => m.id === memberId);
    
    if (!book || !member || book.availableCopies === 0) return;

    const daysMap = { student: 14, teacher: 30, staff: 21 };
    const daysAllowed = daysMap[member.type];
    const issueDate = new Date();
    const dueDate = new Date(issueDate.getTime() + daysAllowed * 24 * 60 * 60 * 1000);

    const newTransaction: Transaction = {
      id: Date.now().toString(),
      bookId,
      bookTitle: book.title,
      memberId,
      memberName: member.name,
      type: "borrow",
      issueDate: issueDate.toISOString(),
      dueDate: dueDate.toISOString(),
      status: "active",
      fineAmount: 0,
    };

    setTransactions([...transactions, newTransaction]);
    updateBook(bookId, { availableCopies: book.availableCopies - 1, status: book.availableCopies - 1 === 0 ? "borrowed" : "available" });
    updateMember(memberId, { booksIssued: member.booksIssued + 1 });
  };

  const returnBook = (transactionId: string) => {
    const transaction = transactions.find(t => t.id === transactionId);
    if (!transaction) return;

    const book = books.find(b => b.id === transaction.bookId);
    const member = members.find(m => m.id === transaction.memberId);
    if (!book || !member) return;

    setTransactions(transactions.map(t => 
      t.id === transactionId ? { ...t, returnDate: new Date().toISOString(), status: "returned" } : t
    ));

    updateBook(transaction.bookId, { 
      availableCopies: book.availableCopies + 1,
      status: "available"
    });
    updateMember(transaction.memberId, { booksIssued: member.booksIssued - 1 });
  };

  const addFine = (fine: Omit<Fine, "id">) => {
    const newFine = { ...fine, id: Date.now().toString() };
    setFines([...fines, newFine]);
  };

  const payFine = (fineId: string) => {
    setFines(fines.map(fine => 
      fine.id === fineId ? { ...fine, status: "paid" as const, paidDate: new Date().toISOString() } : fine
    ));
  };

  return (
    <LibraryContext.Provider value={{
      books,
      members,
      transactions,
      fines,
      statistics,
      addBook,
      updateBook,
      deleteBook,
      addMember,
      updateMember,
      issueBook,
      returnBook,
      addFine,
      payFine,
    }}>
      {children}
    </LibraryContext.Provider>
  );
};

export const useLibrary = () => {
  const context = useContext(LibraryContext);
  if (!context) throw new Error("useLibrary must be used within LibraryProvider");
  return context;
};
