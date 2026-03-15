import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FaTwitter } from 'react-icons/fa';

function CompleteProfileStep({ onComplete }) {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ bio: '', birthDate: '', location: '' });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const axios = require('axios').default;

  const handleSkip = () => navigate('/');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v) formData.append(k, v); });
      if (image) formData.append('profileImage', image);

      const { data } = await axios.put('/api/auth/complete-profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updateUser(data);
      navigate('/');
    } catch (err) {
      toast.error('Could not save profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black p-4">
      <div className="w-full max-w-[540px]">
        <FaTwitter className="text-white text-3xl mb-8" />
        <h1 className="text-3xl font-bold mb-2">Complete your profile</h1>
        <p className="text-gray-500 mb-8">Add some info to personalize your account. You can edit this anytime.</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Profile Photo */}
          <div className="flex flex-col items-center gap-3">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-[#2f3336] flex items-center justify-center overflow-hidden border-4 border-black">
                {preview ? (
                  <img src={preview} alt="preview" className="w-full h-full object-cover" />
                ) : (
                  <svg className="w-12 h-12 text-gray-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
                  </svg>
                )}
              </div>
              <label className="absolute bottom-0 right-0 bg-[#1d9bf0] rounded-full p-1.5 cursor-pointer hover:bg-[#1a8cd8]">
                <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 15.2l-4.2-4.2 1.4-1.4L11 11.4V4h2v7.4l1.8-1.8 1.4 1.4L12 15.2zM6 20v-2h12v2H6z" />
                </svg>
                <input
                  type="file" accept="image/*" hidden
                  onChange={(e) => {
                    const f = e.target.files[0];
                    if (f) { setImage(f); setPreview(URL.createObjectURL(f)); }
                  }}
                />
              </label>
            </div>
            <span className="text-sm text-gray-500">Upload profile photo</span>
          </div>

          {[
            { label: 'Bio', name: 'bio', type: 'textarea', placeholder: 'Tell everyone a bit about yourself' },
            { label: 'Location', name: 'location', type: 'text', placeholder: 'Where are you based?' },
            { label: 'Birth date', name: 'birthDate', type: 'date' },
          ].map((f) => (
            <div key={f.name}>
              <label className="block text-sm font-medium mb-1">{f.label}</label>
              {f.type === 'textarea' ? (
                <textarea
                  value={form[f.name]}
                  onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                  placeholder={f.placeholder}
                  rows={3}
                  className="w-full bg-transparent border border-[#2f3336] rounded-md px-3 py-2 outline-none focus:border-[#1d9bf0] resize-none text-sm"
                />
              ) : (
                <input
                  type={f.type}
                  value={form[f.name]}
                  onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                  placeholder={f.placeholder}
                  className="w-full bg-transparent border border-[#2f3336] rounded-md px-3 py-2 outline-none focus:border-[#1d9bf0] text-sm"
                />
              )}
            </div>
          ))}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white text-black font-bold py-3 rounded-full hover:bg-gray-200 transition-colors disabled:opacity-60 text-[17px]"
          >
            {loading ? 'Saving...' : 'Next'}
          </button>
          <button type="button" onClick={handleSkip} className="w-full border border-[#2f3336] text-white font-bold py-3 rounded-full hover:bg-white/5 transition-colors text-[17px]">
            Skip for now
          </button>
        </form>
      </div>
    </div>
  );
}

export default function Auth() {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'complete-profile'
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  if (mode === 'complete-profile') {
    return <CompleteProfileStep onComplete={() => navigate('/')} />;
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        const u = await login(form.email, form.password);
        navigate('/');
      } else {
        const u = await register(form.name, form.username, form.email, form.password);
        setMode('complete-profile');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left - Hero */}
      <div className="hidden lg:flex flex-1 bg-[#1d9bf0] items-center justify-center">
        <FaTwitter className="text-white text-[250px] opacity-90" />
      </div>

      {/* Right - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-[400px]">
          <FaTwitter className="text-white text-3xl mb-10 lg:hidden" />
          <h1 className="text-4xl font-extrabold mb-8">
            {mode === 'login' ? 'Sign in to X' : 'Join X today'}
          </h1>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === 'register' && (
              <>
                <div className="border border-[#2f3336] rounded-md px-3 py-2 focus-within:border-[#1d9bf0] transition-colors">
                  <label className="text-xs text-gray-500">Name</label>
                  <input
                    type="text" name="name" value={form.name} onChange={handleChange}
                    placeholder="Your full name" required
                    className="w-full bg-transparent outline-none text-sm mt-0.5"
                  />
                </div>
                <div className="border border-[#2f3336] rounded-md px-3 py-2 focus-within:border-[#1d9bf0] transition-colors">
                  <label className="text-xs text-gray-500">Username</label>
                  <input
                    type="text" name="username" value={form.username} onChange={handleChange}
                    placeholder="@username" required
                    className="w-full bg-transparent outline-none text-sm mt-0.5"
                  />
                </div>
              </>
            )}
            <div className="border border-[#2f3336] rounded-md px-3 py-2 focus-within:border-[#1d9bf0] transition-colors">
              <label className="text-xs text-gray-500">Email</label>
              <input
                type="email" name="email" value={form.email} onChange={handleChange}
                placeholder="your@email.com" required
                className="w-full bg-transparent outline-none text-sm mt-0.5"
              />
            </div>
            <div className="border border-[#2f3336] rounded-md px-3 py-2 focus-within:border-[#1d9bf0] transition-colors">
              <label className="text-xs text-gray-500">Password</label>
              <input
                type="password" name="password" value={form.password} onChange={handleChange}
                placeholder="••••••••" required minLength={6}
                className="w-full bg-transparent outline-none text-sm mt-0.5"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white text-black font-bold py-3 rounded-full hover:bg-gray-200 transition-colors disabled:opacity-60 text-[17px] mt-2"
            >
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <p className="text-center mt-6 text-gray-500">
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
              className="text-[#1d9bf0] hover:underline font-semibold"
            >
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
