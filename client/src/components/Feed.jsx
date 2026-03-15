import { useState, useEffect } from 'react';
import axios from 'axios';
import TweetBox from './TweetBox';
import TweetCard from './TweetCard';
import { mockTweets } from '../data/mockData';
import { useSocket } from '../context/SocketContext';

export default function Feed() {
  const [tweets, setTweets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('for-you');
  const { socket } = useSocket();

  useEffect(() => {
    fetchTweets();
  }, [activeTab]);

  // Real-time new tweet event
  useEffect(() => {
    if (!socket) return;
    const handler = (tweet) => setTweets((prev) => [tweet, ...prev]);
    socket.on('newTweet', handler);
    return () => socket.off('newTweet', handler);
  }, [socket]);

  const fetchTweets = async () => {
    try {
      const endpoint = activeTab === 'following' ? '/api/tweets/feed' : '/api/tweets';
      const { data } = await axios.get(endpoint);
      // Merge with mock if empty for demo purposes
      setTweets(data.length > 0 ? data : mockTweets);
    } catch {
      setTweets(mockTweets);
    } finally {
      setLoading(false);
    }
  };

  const handleTweetCreated = (newTweet) => {
    setTweets((prev) => [newTweet, ...prev]);
  };

  const handleDelete = (id) => {
    setTweets((prev) => prev.filter((t) => t._id !== id));
  };

  return (
    <main className="flex-1 min-h-screen border-x border-[#2f3336] max-w-[600px]">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-black/80 backdrop-blur-md border-b border-[#2f3336]">
        <div className="px-4 py-3">
          <h1 className="text-xl font-bold">Home</h1>
        </div>
        <div className="flex">
          {['for-you', 'following'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-4 text-sm font-medium transition-colors hover:bg-white/5 relative ${
                activeTab === tab ? 'font-bold text-white' : 'text-gray-500'
              }`}
            >
              {tab === 'for-you' ? 'For you' : 'Following'}
              {activeTab === tab && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-[#1d9bf0] rounded-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tweet Composer */}
      <TweetBox onTweetCreated={handleTweetCreated} />

      {/* Tweets */}
      {loading ? (
        <div className="flex justify-center p-8">
          <div className="w-8 h-8 border-2 border-[#1d9bf0] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div>
          {tweets.map((tweet) => (
            <TweetCard
              key={tweet._id}
              tweet={tweet}
              onDelete={handleDelete}
            />
          ))}
          {tweets.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              <p className="text-xl font-bold mb-2">No posts yet</p>
              <p className="text-sm">Follow some people to see their posts here!</p>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
