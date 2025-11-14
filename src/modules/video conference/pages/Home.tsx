import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Video, Shield, Users, Clock } from 'lucide-react';
import { useStaff } from '../contexts/StaffContext';
import InitiateConference from '../components/InitiateConference';
// import {AdminPanelPage} from "./modules/video conference";

// Developer: Home Page Component
// Timestamp: 2025-10-22
// Purpose: Landing page for video conference system with staff selection

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { staff } = useStaff();
  
  const [showConferenceInitiation, setShowConferenceInitiation] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/30">
      {/* Header */}
      <div className="border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
              <Video className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">School Video Conference</h1>
              <p className="text-sm text-muted-foreground">Secure staff communication</p>
            </div>
          </div>
          
          <Button 
            variant="outline"
            onClick={() => navigate('/admin')}
          >
            <Shield className="h-4 w-4 mr-2" />
            Admin Panel
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid md:grid-cols-2 gap-8 items-start">
          {/* Conference Options */}
          <div className="space-y-4">
            {!showConferenceInitiation ? (
              <Card className="p-8 shadow-[var(--shadow-elevation)] text-center">
                <div className="mb-6">
                  <div className="h-20 w-20 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center mx-auto mb-4">
                    <Video className="h-10 w-10 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Start a Video Conference</h2>
                  <p className="text-muted-foreground">Create a meeting and share the link to invite participants</p>
                </div>

                <Button 
                  onClick={() => setShowConferenceInitiation(true)}
                  className="w-full max-w-md mx-auto"
                  size="lg"
                >
                  <Video className="h-5 w-5 mr-2" />
                  Start Meeting
                </Button>
              </Card>
            ) : (
              <InitiateConference 
                currentStaffId="system"
                currentStaffName="Meeting Host"
              />
            )}
          </div>

          {/* Features Info */}
          <div className="space-y-6">
            <Card className="p-6 bg-card/50 backdrop-blur-sm">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Multi-Participant Support</h3>
                  <p className="text-sm text-muted-foreground">
                    Connect with multiple staff members simultaneously using WebRTC technology
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-card/50 backdrop-blur-sm">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 bg-accent/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Shield className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Admin Access Control</h3>
                  <p className="text-sm text-muted-foreground">
                    Administrators can manage which staff members have access to the conference system
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-card/50 backdrop-blur-sm">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 bg-success/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Clock className="h-6 w-6 text-success" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Activity Tracking</h3>
                  <p className="text-sm text-muted-foreground">
                    All conference activities are logged with timestamps for accountability
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20">
              <h3 className="font-semibold mb-2">System Status</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Staff:</span>
                  <span className="font-medium">{staff.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Active Staff:</span>
                  <span className="font-medium text-success">{staff.filter(s => s.isActive).length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Technology:</span>
                  <span className="font-medium">WebRTC + PeerJS</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
