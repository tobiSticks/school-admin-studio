import React from 'react';
import { PortalChatTab } from '@/modules/user-portals/shared/components/PortalChatTab';

const Chat: React.FC = () => {
  return (
    <div className="h-screen flex flex-col bg-background">
      <div className="flex-1 overflow-hidden p-4">
        <PortalChatTab />
      </div>
    </div>
  );
};

export default Chat;
