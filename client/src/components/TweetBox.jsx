import { useState, useRef } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { FaImage, FaTimes } from 'react-icons/fa';
import { BsEmojiSmile, BsGeoAlt, BsCalendar3 } from 'react-icons/bs';

export default function TweetBox({ onTweetCreated }) {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();
  const maxChars = 280;

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImage(null);
    setPreview('');
    fileRef.current.value = '';
  };

  const handleSubmit = async () => {
    if (!text.trim() && !image) return;
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('text', text);
      if (image) formData.append('image', image);

      const { data } = await axios.post('/api/tweets', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setText('');
      removeImage();
      onTweetCreated && onTweetCreated(data);
      toast.success('Posted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post');
    } finally {
      setLoading(false);
    }
  };

  const remaining = maxChars - text.length;
  const isOverLimit = remaining < 0;

  return (
    <div className="p-4 border-b border-[#2f3336]">
      <div className="flex gap-3">
        <img
          src={user?.profileImage || `https://ui-avatars.com/api/?name=${user?.name}&background=1d9bf0&color=fff`}
          alt={user?.name}
          className="w-11 h-11 rounded-full object-cover flex-shrink-0"
        />
        <div className="flex-1">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="What is happening?!"
            className="w-full bg-transparent text-xl placeholder-gray-600 resize-none outline-none min-h-[56px] leading-tight"
            rows={2}
            maxLength={320}
          />

          {preview && (
            <div className="relative mt-2 rounded-2xl overflow-hidden">
              <img src={preview} alt="preview" className="w-full max-h-80 object-cover rounded-2xl" />
              <button
                onClick={removeImage}
                className="absolute top-2 right-2 bg-black/70 text-white rounded-full p-1.5 hover:bg-black/90"
              >
                <FaTimes />
              </button>
            </div>
          )}

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#2f3336]">
            <div className="flex items-center gap-1 text-[#1d9bf0]">
              <button
                onClick={() => fileRef.current.click()}
                className="p-2 rounded-full hover:bg-[#1d9bf0]/10 transition-colors"
                title="Add image"
              >
                <FaImage className="text-[18px]" />
              </button>
              <button className="p-2 rounded-full hover:bg-[#1d9bf0]/10 transition-colors">
                <BsEmojiSmile className="text-[18px]" />
              </button>
              <button className="p-2 rounded-full hover:bg-[#1d9bf0]/10 transition-colors">
                <BsGeoAlt className="text-[18px]" />
              </button>
              <button className="p-2 rounded-full hover:bg-[#1d9bf0]/10 transition-colors">
                <BsCalendar3 className="text-[16px]" />
              </button>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleImageChange} />
            </div>

            <div className="flex items-center gap-3">
              {text.length > 0 && (
                <div className="relative w-6 h-6">
                  <svg className="w-6 h-6 -rotate-90" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10" fill="none" stroke="#2f3336" strokeWidth="2" />
                    <circle
                      cx="12" cy="12" r="10" fill="none"
                      stroke={isOverLimit ? '#f4212e' : remaining < 20 ? '#ffd400' : '#1d9bf0'}
                      strokeWidth="2"
                      strokeDasharray={`${Math.min((text.length / maxChars) * 62.8, 62.8)} 62.8`}
                    />
                  </svg>
                  {remaining < 20 && (
                    <span className={`absolute inset-0 flex items-center justify-center text-[10px] font-bold ${isOverLimit ? 'text-red-500' : ''}`}>
                      {remaining}
                    </span>
                  )}
                </div>
              )}
              <button
                onClick={handleSubmit}
                disabled={loading || isOverLimit || (!text.trim() && !image)}
                className="bg-[#1d9bf0] hover:bg-[#1a8cd8] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold px-5 py-2 rounded-full transition-colors text-[15px]"
              >
                {loading ? 'Posting...' : 'Post'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
