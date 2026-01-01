export const RecentSubmissions = () => (
  <div className="bg-white rounded-lg shadow-sm p-6">
    <div className="flex justify-between items-center mb-6">
      <h2 className="text-xl font-bold">Recent Submissions</h2>
      <button className="text-primary font-medium">View All</button>
    </div>
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {["Student", "Assignment", "Submitted", "Status", "Action"].map((head) => (
              <th key={head} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          <tr>
            <td className="px-6 py-4 flex items-center space-x-3">
              <img src="https://static.photos/people/200x200/2" className="w-10 h-10 rounded-full" />
              <div>
                <div className="text-sm font-medium text-gray-900">Sarah Johnson</div>
                <div className="text-sm text-gray-500">ID: 10045</div>
              </div>
            </td>
            <td className="px-6 py-4 text-sm text-gray-900">Algebra Quiz</td>
            <td className="px-6 py-4 text-sm text-gray-500">Oct 15, 2023</td>
            <td><span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Submitted</span></td>
            <td><a href="#" className="text-primary hover:underline">Grade</a></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
);
