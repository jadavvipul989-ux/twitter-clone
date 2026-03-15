import { useState, useRef } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FaTimes, FaCamera } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

export default function EditProfileModal({ onClose }) {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    location: user?.location || '',
    website: user?.website || '',
    birthDate: user?.birthDate ? user.birthDate.slice(0, 10) : '',
  });
  const [profileImage, setProfileImage] = useState(null);
  const [preview, setPreview] = useState(user?.profileImage || '');
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      if (profileImage) formData.append('profileImage', profileImage);

      const { data } = await axios.put('/api/users/profile/update', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      updateUser(data);
      toast.success('Profile updated!');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-black border border-[#2f3336] rounded-2xl w-full max-w-[600px] max-h-[90vh] overflow-y-auto mx-4">
        {/* Header */}
        <div className="flex items-center gap-6 p-4 sticky top-0 bg-black z-10 border-b border-[#2f3336]">
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 transition-colors">
            <FaTimes />
          </button>
          <h2 className="text-xl font-bold flex-1">Edit profile</h2>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="bg-white text-black font-bold px-5 py-1.5 rounded-full hover:bg-gray-200 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Saving...' : 'Save'}
          </button>
        </div>

        {/* Profile Image */}
        <div className="relative h-36 bg-[#1e2732]">
          <div className="absolute -bottom-12 left-4">
            <div className="relative">
              <img
                src={preview || `https://ui-avatars.com/api/?name=${user?.name}&background=1d9bf0&color=fff&size=120`}
                alt="Profile"
                className="w-28 h-28 rounded-full border-4 border-black object-cover"
              />
              <button
                onClick={() => fileRef.current.click()}
                className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 hover:opacity-100 transition-opacity"
              >
                <FaCamera className="text-white text-xl" />
              </button>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleImageChange} />
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 pt-16 flex flex-col gap-4">
          {[
            { label: 'Name', name: 'name', type: 'text', maxLength: 50 },
            { label: 'Bio', name: 'bio', type: 'textarea', maxLength: 160 },
            { label: 'Location', name: 'location', type: 'text', maxLength: 100 },
            { label: 'Website', name: 'website', type: 'url', maxLength: 200 },
            { label: 'Birth date', name: 'birthDate', type: 'date' },
          ].map((field) => (
            <div key={field.name} className="border border-[#2f3336] rounded-md px-3 py-2 focus-within:border-[#1d9bf0] transition-colors">
              <label className="text-xs text-gray-500">{field.label}</label>
              {field.type === 'textarea' ? (
                <textarea
                  name={field.name}
                  value={form[field.name]}
                  onChange={handleChange}
                  maxLength={field.maxLength}
                  rows={3}
                  className="w-full bg-transparent outline-none text-sm resize-none mt-1"
                />
              ) : (
                <input
                  type={field.type}
                  name={field.name}
                  value={form[field.name]}
                  onChange={handleChange}
                  maxLength={field.maxLength}
                  className="w-full bg-transparent outline-none text-sm mt-1"
                />
              )}
            </div>
          ))}
        </form>
      </div>
    </div>
  );
}
