import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import Feed from '../components/Feed';
import RightSidebar from '../components/RightSidebar';

export default function Home() {
  const [tweetModalOpen, setTweetModalOpen] = useState(false);

  return (
    <div className="min-h-screen flex justify-center">
      <div className="flex w-full max-w-[1280px]">
        {/* Left Sidebar */}
        <Sidebar onNewTweet={() => setTweetModalOpen(true)} />

        {/* Main Feed */}
        <Feed />

        {/* Right Sidebar */}
        <RightSidebar />
      </div>
    </div>
  );
}
