import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import {
  FaHeart, FaRegHeart, FaRetweet, FaRegComment, FaShare, FaTrash,
} from 'react-icons/fa';
import { BsPatchCheckFill } from 'react-icons/bs';

export default function TweetCard({ tweet, onDelete }) {
  const { user } = useAuth();
  const [showCommentBox, setShowCommentBox] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [localTweet, setLocalTweet] = useState(tweet);
  const [loading, setLoading] = useState(false);

  const isLiked = localTweet.likes?.includes(user?._id);
  const isRetweeted = localTweet.retweets?.includes(user?._id);
  const isOwner = localTweet.user?._id === user?._id;

  const handleLike = async () => {
    // Optimistic update
    setLocalTweet((prev) => ({
      ...prev,
      likes: isLiked
        ? prev.likes.filter((id) => id !== user._id)
        : [...prev.likes, user._id],
    }));
    try {
      const { data } = await axios.put(`/api/tweets/${localTweet._id}/like`);
      setLocalTweet((prev) => ({ ...prev, likes: data.likes }));
    } catch {
      toast.error('Failed to like');
    }
  };

  const handleRetweet = async () => {
    try {
      const { data } = await axios.post(`/api/tweets/${localTweet._id}/retweet`);
      setLocalTweet((prev) => ({ ...prev, retweets: data.retweets }));
      toast.success(data.message || 'Retweeted!');
    } catch {
      toast.error('Failed to retweet');
    }
  };

  const handleComment = async () => {
    if (!commentText.trim()) return;
    setLoading(true);
    try {
      const { data } = await axios.post(`/api/tweets/${localTweet._id}/comment`, { text: commentText });
      setLocalTweet((prev) => ({ ...prev, comments: data }));
      setCommentText('');
      setShowCommentBox(false);
      toast.success('Reply posted!');
    } catch {
      toast.error('Failed to comment');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await axios.delete(`/api/tweets/${localTweet._id}`);
      onDelete && onDelete(localTweet._id);
      toast.success('Post deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const timeAgo = (date) => {
    try { return formatDistanceToNow(new Date(date), { addSuffix: true }); }
    catch { return ''; }
  };

  const ActionBtn = ({ onClick, active, activeClass, hoverClass, icon, count }) => (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 text-sm transition-colors cursor-pointer px-2 py-1 rounded-full
        ${active ? activeClass : `text-gray-500 ${hoverClass}`}`}
    >
      <span className="text-[18px]">{icon}</span>
      {count > 0 && <span>{count}</span>}
    </button>
  );

  return (
    <article className="border-b border-[#2f3336] px-4 py-3 hover:bg-white/[0.03] transition-colors">
      {localTweet.isRetweet && (
        <div className="flex items-center gap-2 text-gray-500 text-sm mb-1 ml-10">
          <FaRetweet />
          <span>{localTweet.retweetedBy?.name || 'Someone'} retweeted</span>
        </div>
      )}

      <div className="flex gap-3">
        <Link to={`/profile/${localTweet.user?.username}`} onClick={(e) => e.stopPropagation()}>
          <img
            src={localTweet.user?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(localTweet.user?.name || 'U')}&background=1d9bf0&color=fff`}
            alt={localTweet.user?.name}
            className="w-11 h-11 rounded-full object-cover flex-shrink-0 hover:opacity-90 transition-opacity"
          />
        </Link>

        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 flex-wrap">
              <Link
                to={`/profile/${localTweet.user?.username}`}
                className="font-bold hover:underline text-white"
                onClick={(e) => e.stopPropagation()}
              >
                {localTweet.user?.name}
              </Link>
              {localTweet.user?.isVerified && (
                <BsPatchCheckFill className="text-[#1d9bf0] text-sm" />
              )}
              <span className="text-gray-500 text-sm">@{localTweet.user?.username}</span>
              <span className="text-gray-500 text-sm">·</span>
              <span className="text-gray-500 text-sm">{timeAgo(localTweet.createdAt)}</span>
            </div>
            {isOwner && (
              <button
                onClick={handleDelete}
                className="p-2 rounded-full text-gray-500 hover:text-red-500 hover:bg-red-500/10 transition-colors"
              >
                <FaTrash className="text-sm" />
              </button>
            )}
          </div>

          {/* Text */}
          {localTweet.text && (
            <p className="text-[15px] leading-relaxed mt-0.5 whitespace-pre-wrap break-words">
              {localTweet.text}
            </p>
          )}

          {/* Image */}
          {localTweet.image && (
            <div className="mt-3 rounded-2xl overflow-hidden border border-[#2f3336]">
              <img src={localTweet.image} alt="tweet media" className="w-full max-h-[500px] object-cover" />
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between mt-3 max-w-[425px] -ml-2">
            <ActionBtn
              onClick={() => setShowCommentBox(!showCommentBox)}
              active={showCommentBox}
              activeClass="text-[#1d9bf0] bg-[#1d9bf0]/10"
              hoverClass="hover:text-[#1d9bf0] hover:bg-[#1d9bf0]/10"
              icon={<FaRegComment />}
              count={localTweet.comments?.length || 0}
            />
            <ActionBtn
              onClick={handleRetweet}
              active={isRetweeted}
              activeClass="text-green-400 bg-green-400/10"
              hoverClass="hover:text-green-400 hover:bg-green-400/10"
              icon={<FaRetweet />}
              count={localTweet.retweets?.length || 0}
            />
            <ActionBtn
              onClick={handleLike}
              active={isLiked}
              activeClass="text-pink-500 bg-pink-500/10"
              hoverClass="hover:text-pink-500 hover:bg-pink-500/10"
              icon={isLiked ? <FaHeart /> : <FaRegHeart />}
              count={localTweet.likes?.length || 0}
            />
            <ActionBtn
              active={false}
              activeClass=""
              hoverClass="hover:text-[#1d9bf0] hover:bg-[#1d9bf0]/10"
              icon={<FaShare />}
              count={0}
            />
          </div>

          {/* Comment Box */}
          {showCommentBox && (
            <div className="mt-3 flex gap-2">
              <img
                src={user?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=1d9bf0&color=fff`}
                alt={user?.name}
                className="w-8 h-8 rounded-full object-cover flex-shrink-0"
              />
              <div className="flex-1">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Post your reply"
                  className="w-full bg-transparent border-b border-[#2f3336] pb-2 outline-none text-sm"
                  onKeyDown={(e) => e.key === 'Enter' && handleComment()}
                />
                <button
                  onClick={handleComment}
                  disabled={loading || !commentText.trim()}
                  className="mt-2 bg-[#1d9bf0] hover:bg-[#1a8cd8] disabled:opacity-50 text-white text-sm font-bold px-4 py-1.5 rounded-full transition-colors"
                >
                  Reply
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}