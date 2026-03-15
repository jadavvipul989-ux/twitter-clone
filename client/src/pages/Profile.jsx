import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import RightSidebar from '../components/RightSidebar';
import TweetCard from '../components/TweetCard';
import EditProfileModal from '../components/EditProfileModal';
import { FaArrowLeft, FaCalendar, FaMapMarkerAlt, FaLink } from 'react-icons/fa';
import { BsPatchCheckFill } from 'react-icons/bs';
import { format } from 'date-fns';

export default function Profile() {
  const { username } = useParams();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [tweets, setTweets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [activeTab, setActiveTab] = useState('posts');

  const targetUsername = username || currentUser?.username;
  const isOwnProfile = currentUser?.username === targetUsername;

  useEffect(() => {
    if (targetUsername) fetchProfile();
  }, [targetUsername]);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const [profileRes, tweetsRes] = await Promise.all([
        axios.get(`/api/users/${targetUsername}`),
        axios.get(`/api/tweets/user/${currentUser._id}`), // placeholder - will refetch with real id
      ]);
      setProfile(profileRes.data);
      const tRes = await axios.get(`/api/tweets/user/${profileRes.data._id}`);
      setTweets(tRes.data);
      setFollowing(profileRes.data.followers.some((f) => f._id === currentUser._id || f === currentUser._id));
    } catch (err) {
      toast.error('Could not load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    try {
      await axios.put(`/api/users/${profile._id}/follow`);
      setFollowing(!following);
      setProfile((prev) => ({
        ...prev,
        followers: following
          ? prev.followers.filter((f) => f._id !== currentUser._id)
          : [...prev.followers, currentUser],
      }));
    } catch {
      toast.error('Failed to follow');
    }
  };

  const handleDeleteTweet = (id) => setTweets((prev) => prev.filter((t) => t._id !== id));

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#1d9bf0] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex justify-center">
      <div className="flex w-full max-w-[1280px]">
        <Sidebar />

        <main className="flex-1 min-h-screen border-x border-[#2f3336] max-w-[600px]">
          {/* Header */}
          <div className="sticky top-0 z-10 bg-black/80 backdrop-blur-md px-4 py-3 flex items-center gap-6 border-b border-[#2f3336]">
            <button onClick={() => navigate(-1)} className="p-2 rounded-full hover:bg-white/10 transition-colors">
              <FaArrowLeft />
            </button>
            <div>
              <h2 className="font-bold text-xl">{profile?.name}</h2>
              <p className="text-gray-500 text-sm">{tweets.length} posts</p>
            </div>
          </div>

          {/* Cover & Avatar */}
          <div className="relative">
            <div className="h-48 bg-[#1e2732]" />
            <div className="absolute -bottom-16 left-4">
              <img
                src={profile?.profileImage || `https://ui-avatars.com/api/?name=${profile?.name}&background=1d9bf0&color=fff&size=150`}
                alt={profile?.name}
                className="w-32 h-32 rounded-full border-4 border-black object-cover"
              />
            </div>
          </div>

          {/* Follow / Edit button */}
          <div className="flex justify-end px-4 pt-3 pb-2">
            {isOwnProfile ? (
              <button
                onClick={() => setShowEditModal(true)}
                className="border border-[#2f3336] text-white font-bold px-5 py-1.5 rounded-full hover:bg-white/5 transition-colors"
              >
                Edit profile
              </button>
            ) : (
              <button
                onClick={handleFollow}
                className={`font-bold px-5 py-1.5 rounded-full transition-colors ${
                  following
                    ? 'border border-[#2f3336] text-white hover:border-red-500 hover:text-red-500 hover:bg-red-500/10'
                    : 'bg-white text-black hover:bg-gray-200'
                }`}
              >
                {following ? 'Following' : 'Follow'}
              </button>
            )}
          </div>

          {/* Profile Info */}
          <div className="px-4 mt-10 pb-4 border-b border-[#2f3336]">
            <div className="flex items-center gap-1.5">
              <h1 className="text-2xl font-bold">{profile?.name}</h1>
              {profile?.isVerified && <BsPatchCheckFill className="text-[#1d9bf0] text-lg" />}
            </div>
            <p className="text-gray-500">@{profile?.username}</p>

            {profile?.bio && <p className="mt-3 text-[15px] leading-relaxed">{profile.bio}</p>}

            <div className="flex flex-wrap gap-4 mt-3 text-gray-500 text-sm">
              {profile?.location && (
                <span className="flex items-center gap-1.5">
                  <FaMapMarkerAlt /> {profile.location}
                </span>
              )}
              {profile?.website && (
                <a href={profile.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-[#1d9bf0] hover:underline">
                  <FaLink /> {profile.website}
                </a>
              )}
              {profile?.birthDate && (
                <span className="flex items-center gap-1.5">
                  <FaCalendar /> Born {format(new Date(profile.birthDate), 'MMMM d, yyyy')}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <FaCalendar /> Joined {profile?.createdAt && format(new Date(profile.createdAt), 'MMMM yyyy')}
              </span>
            </div>

            <div className="flex gap-5 mt-3 text-sm">
              <span>
                <strong className="text-white">{profile?.following?.length || 0}</strong>{' '}
                <span className="text-gray-500">Following</span>
              </span>
              <span>
                <strong className="text-white">{profile?.followers?.length || 0}</strong>{' '}
                <span className="text-gray-500">Followers</span>
              </span>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-[#2f3336]">
            {['posts', 'replies', 'media', 'likes'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-4 text-sm capitalize transition-colors hover:bg-white/5 relative ${
                  activeTab === tab ? 'font-bold' : 'text-gray-500'
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-[#1d9bf0] rounded-full" />
                )}
              </button>
            ))}
          </div>

          {/* Tweets */}
          <div>
            {tweets.map((tweet) => (
              <TweetCard key={tweet._id} tweet={tweet} onDelete={handleDeleteTweet} />
            ))}
            {tweets.length === 0 && (
              <div className="p-8 text-center text-gray-500">
                <p className="text-2xl font-bold mb-2">No posts yet</p>
              </div>
            )}
          </div>
        </main>

        <RightSidebar />
      </div>

      {showEditModal && <EditProfileModal onClose={() => setShowEditModal(false)} />}
    </div>
  );
}
