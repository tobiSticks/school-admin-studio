export const RecentAssignments = () => (
  <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
    <div className="flex justify-between items-center mb-6">
      <h2 className="text-xl font-bold">Recent Assignments</h2>
      <button className="text-primary font-medium">View All</button>
    </div>

    <div className="space-y-4">
      <div className="border border-gray-200 rounded-lg p-4 hover:border-primary transition">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-bold">Algebra Quiz</h3>
            <p className="text-sm text-gray-500">Mathematics 101</p>
          </div>
          <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">Active</span>
        </div>
        <div className="mt-3 flex justify-between items-center">
          <div className="flex space-x-2">
            <span className="text-xs bg-gray-100 px-2 py-1 rounded">Multiple Choice</span>
            <span className="text-xs bg-gray-100 px-2 py-1 rounded">5 Questions</span>
          </div>
          <div className="text-sm text-gray-500">Due: Oct 20, 2023</div>
        </div>
      </div>

      <div className="border border-gray-200 rounded-lg p-4 hover:border-primary transition">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-bold">Literature Essay</h3>
            <p className="text-sm text-gray-500">English 201</p>
          </div>
          <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">Draft</span>
        </div>
        <div className="mt-3 flex justify-between items-center">
          <div className="flex space-x-2">
            <span className="text-xs bg-gray-100 px-2 py-1 rounded">Written Response</span>
            <span className="text-xs bg-gray-100 px-2 py-1 rounded">1 Question</span>
          </div>
          <div className="text-sm text-gray-500">Draft - Not Published</div>
        </div>
      </div>
    </div>
  </div>
);
