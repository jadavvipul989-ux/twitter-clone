import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaSearch } from 'react-icons/fa';
import { BsPatchCheckFill } from 'react-icons/bs';
import { mockTrends, mockSuggestions } from '../data/mockData';
import { useAuth } from '../context/AuthContext';

function WhoToFollow() {
  const [suggestions, setSuggestions] = useState([]);
  const [following, setFollowing] = useState({});
  const { user } = useAuth();

  useEffect(() => {
    fetchSuggestions();
  }, []);

  const fetchSuggestions = async () => {
    try {
      const { data } = await axios.get('/api/users/suggestions');
      setSuggestions(data.length > 0 ? data : mockSuggestions);
    } catch {
      setSuggestions(mockSuggestions);
    }
  };

  const handleFollow = async (userId) => {
    try {
      await axios.put(`/api/users/${userId}/follow`);
      setFollowing((prev) => ({ ...prev, [userId]: !prev[userId] }));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="sidebar-card mb-4">
      <h2 className="text-xl font-bold mb-4">Who to follow</h2>
      {suggestions.map((person) => (
        <div key={person._id} className="flex items-center gap-3 py-3 hover:bg-white/5 -mx-4 px-4 rounded-xl transition-colors">
          <Link to={`/profile/${person.username}`}>
            <img
              src={person.profileImage || `https://ui-avatars.com/api/?name=${person.name}&background=1d9bf0&color=fff`}
              alt={person.name}
              className="w-10 h-10 rounded-full object-cover"
            />
          </Link>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1">
              <Link to={`/profile/${person.username}`} className="font-bold text-sm hover:underline truncate">
                {person.name}
              </Link>
              {person.isVerified && <BsPatchCheckFill className="text-[#1d9bf0] text-xs flex-shrink-0" />}
            </div>
            <p className="text-gray-500 text-sm truncate">@{person.username}</p>
          </div>
          <button
            onClick={() => handleFollow(person._id)}
            className={`text-sm font-bold px-4 py-1.5 rounded-full transition-colors flex-shrink-0 ${
              following[person._id]
                ? 'bg-transparent border border-[#2f3336] text-white hover:border-red-500 hover:text-red-500'
                : 'bg-white text-black hover:bg-gray-200'
            }`}
          >
            {following[person._id] ? 'Following' : 'Follow'}
          </button>
        </div>
      ))}
      <Link to="/explore" className="text-[#1d9bf0] text-sm hover:underline block mt-2">
        Show more
      </Link>
    </div>
  );
}

function WhatsHappening() {
  return (
    <div className="sidebar-card mb-4">
      <h2 className="text-xl font-bold mb-4">What's happening</h2>
      {mockTrends.map((trend) => (
        <div
          key={trend.id}
          className="py-3 hover:bg-white/5 -mx-4 px-4 cursor-pointer transition-colors"
        >
          <p className="text-gray-500 text-xs">{trend.category}</p>
          <p className="font-bold text-[15px] my-0.5">{trend.tag}</p>
          <p className="text-gray-500 text-xs">{trend.posts} posts</p>
        </div>
      ))}
      <Link to="/explore" className="text-[#1d9bf0] text-sm hover:underline block mt-2">
        Show more
      </Link>
    </div>
  );
}

export default function RightSidebar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const { data } = await axios.get(`/api/users/search?q=${query}`);
        setResults(data);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <aside className="w-[350px] px-4 pt-2 hidden lg:block">
      {/* Search Bar */}
      <div className="sticky top-2 z-10 mb-4">
        <div className="relative">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-[#202327] rounded-full pl-11 pr-4 py-3 outline-none focus:bg-black focus:ring-1 focus:ring-[#1d9bf0] transition-all text-sm placeholder-gray-500"
          />
          {/* Search Results Dropdown */}
          {results.length > 0 && (
            <div className="absolute top-full mt-1 w-full bg-black border border-[#2f3336] rounded-2xl shadow-xl z-20 overflow-hidden">
              {results.map((u) => (
                <button
                  key={u._id}
                  onClick={() => { navigate(`/profile/${u.username}`); setQuery(''); setResults([]); }}
                  className="flex items-center gap-3 p-3 hover:bg-white/5 w-full text-left transition-colors"
                >
                  <img
                    src={u.profileImage || `https://ui-avatars.com/api/?name=${u.name}&background=1d9bf0&color=fff`}
                    alt={u.name}
                    className="w-9 h-9 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-bold text-sm flex items-center gap-1">
                      {u.name}
                      {u.isVerified && <BsPatchCheckFill className="text-[#1d9bf0] text-xs" />}
                    </p>
                    <p className="text-gray-500 text-xs">@{u.username}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <WhatsHappening />
      <WhoToFollow />

      <p className="text-gray-600 text-xs leading-relaxed">
        Terms of Service · Privacy Policy · Cookie Policy · Accessibility ·
        Ads info · More · © 2024 X Corp.
      </p>
    </aside>
  );
}
