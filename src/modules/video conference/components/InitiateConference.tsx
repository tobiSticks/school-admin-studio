import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Video } from 'lucide-react';
import { useConference } from '../contexts/ConferenceContext';

// Developer: Initiate Conference Component
// Timestamp: 2025-10-22
// Purpose: Simple interface to start a conference

interface InitiateConferenceProps {
  currentStaffId: string;
  currentStaffName: string;
}

const InitiateConference: React.FC<InitiateConferenceProps> = ({ currentStaffId, currentStaffName }) => {
  const navigate = useNavigate();
  const { createConference } = useConference();

  const handleStartMeeting = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const conference = createConference(currentStaffId, currentStaffName, []);
    
    console.log(`[${new Date().toLocaleString()}] ${currentStaffName} - Started new meeting: ${conference.roomId}`);
    
    // Immediately join the video conference
    window.location.href = `/conference?staffId=${currentStaffId}&staffName=${encodeURIComponent(currentStaffName)}&roomId=${conference.roomId}`;
  };

  return (
    <Card className="p-8 shadow-[var(--shadow-elevation)] text-center">
      <div className="mb-6">
        <div className="h-20 w-20 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center mx-auto mb-4">
          <Video className="h-10 w-10 text-white" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Start a Video Conference</h2>
        <p className="text-muted-foreground">Create a meeting and share the link to invite participants</p>
      </div>

      <Button 
        onClick={handleStartMeeting}
        className="w-full max-w-md mx-auto"
        size="lg"
      >
        <Video className="h-5 w-5 mr-2" />
        Start Meeting
      </Button>
    </Card>
  );
};

export default InitiateConference;
