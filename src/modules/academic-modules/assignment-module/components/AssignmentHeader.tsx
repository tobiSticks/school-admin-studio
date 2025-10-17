import { Book } from "lucide-react";

export default function AssignmentHeader() {
  return (
    <div className="sticky top-0 z-50 bg-white shadow-md">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <Book className="text-primary" />
          <h1 className="text-xl font-bold text-primary">Assignment Ace</h1>
        </div>
        <nav className="hidden md:flex space-x-6">
          <a href="#" className="text-gray-700 hover:text-primary font-medium">Dashboard</a>
          <a href="#" className="text-gray-700 hover:text-primary font-medium">Assignments</a>
          <a href="#" className="text-gray-700 hover:text-primary font-medium">Classes</a>
          <a href="#" className="text-gray-700 hover:text-primary font-medium">Grades</a>
        </nav>
        <div className="flex items-center space-x-4">
          <button className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-opacity-90 transition">
            Create Assignment
          </button>
          <div className="relative">
            <img
              src="https://static.photos/people/200x200/1"
              alt="Profile"
              className="w-8 h-8 rounded-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
