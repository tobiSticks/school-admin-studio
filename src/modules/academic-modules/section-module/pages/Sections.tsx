/**
 * Sections Page
 * 
 * Main sections management page displaying all sections
 * Allows viewing, filtering, and managing class sections
 * 
 * Created: 2025-10-18 12:00 PM
 * Author: John Doe
 */

import { SectionList } from "../components/sections/SectionList";

const Sections = () => {
  return (
    <div className="p-6">
      <SectionList />
    </div>
  );
};

export default Sections;
