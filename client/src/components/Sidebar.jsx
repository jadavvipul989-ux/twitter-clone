import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import {
  FaTwitter,
  FaHome,
  FaSearch,
  FaBell,
  FaEnvelope,
  FaBookmark,
  FaUser,
  FaEllipsisH,
} from 'react-icons/fa';
import { FiMoreHorizontal } from 'react-icons/fi';

const navItems = [
  { icon: <FaHome />, label: 'Home', path: '/' },
  { icon: <FaSearch />, label: 'Explore', path: '/explore' },
  { icon: <FaBell />, label: 'Notifications', path: '/notifications' },
  { icon: <FaEnvelope />, label: 'Messages', path: '/messages' },
  { icon: <FaBookmark />, label: 'Bookmarks', path: '/bookmarks' },
  { icon: <FaUser />, label: 'Profile', path: '/profile' },
  { icon: <FiMoreHorizontal />, label: 'More', path: '#' },
];

export default function Sidebar({ onNewTweet }) {
  const { user, logout } = useAuth();
  const { notifications } = useSocket();
  const location = useLocation();
  const navigate = useNavigate();

  const profilePath = user ? `/profile/${user.username}` : '/profile';

  return (
    <aside className="sticky top-0 h-screen flex flex-col justify-between py-2 px-3 xl:px-6 w-[68px] xl:w-[275px]">
      {/* Logo */}
      <div>
        <Link to="/" className="p-3 rounded-full hover:bg-white/10 transition-colors inline-flex mb-2">
          <FaTwitter className="text-[28px] text-white" />
        </Link>

        {/* Nav Links */}
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const isProfile = item.label === 'Profile';
            const path = isProfile ? profilePath : item.path;
            const isActive = location.pathname === path || (item.label === 'Home' && location.pathname === '/');
            const notifCount = item.label === 'Notifications' ? notifications.length : 0;

            return (
              <Link
                key={item.label}
                to={path}
                className={`nav-link relative ${isActive ? 'font-bold' : 'font-normal'}`}
              >
                <span className="text-[22px] relative">
                  {item.icon}
                  {notifCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-blue-400 text-black text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-bold">
                      {notifCount > 9 ? '9+' : notifCount}
                    </span>
                  )}
                </span>
                <span className="hidden xl:block text-[19px]">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Tweet Button */}
        <button
          onClick={onNewTweet}
          className="mt-4 bg-[#1d9bf0] hover:bg-[#1a8cd8] text-white font-bold rounded-full transition-colors w-[49px] xl:w-full py-3 xl:px-6 flex items-center justify-center gap-2"
        >
          <span className="xl:hidden text-xl">+</span>
          <span className="hidden xl:block text-[17px]">Post</span>
        </button>
      </div>

      {/* User Footer */}
      {user && (
        <button
          onClick={logout}
          className="flex items-center gap-3 p-3 rounded-full hover:bg-white/10 transition-colors w-full text-left"
        >
          <img
            src={user.profileImage || `https://ui-avatars.com/api/?name=${user.name}&background=1d9bf0&color=fff`}
            alt={user.name}
            className="w-10 h-10 rounded-full object-cover flex-shrink-0"
          />
          <div className="hidden xl:block flex-1 min-w-0">
            <p className="font-bold text-sm truncate">{user.name}</p>
            <p className="text-gray-500 text-sm truncate">@{user.username}</p>
          </div>
          <FaEllipsisH className="hidden xl:block text-gray-500 flex-shrink-0" />
        </button>
      )}
    </aside>
  );
}
