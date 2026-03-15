export const mockTweets = [
  {
    _id: 'mock1',
    user: {
      _id: 'u1',
      name: 'Shikhar Dhawan',
      username: 'SDhawan25',
      profileImage: 'https://i.pravatar.cc/150?img=11',
      isVerified: true,
    },
    text: 'Another magnificent day on the pitch! 🏏 Proud of the team for pushing through till the very end. Keep hustling, keep smiling! 💪 #Cricket #TeamIndia',
    image: '',
    likes: ['u2', 'u3', 'u4'],
    retweets: ['u2'],
    comments: [{ _id: 'c1', user: { name: 'Fan', username: 'fan1', profileImage: 'https://i.pravatar.cc/150?img=5' }, text: 'Legend! 🔥', createdAt: new Date().toISOString() }],
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    isRetweet: false,
  },
  {
    _id: 'mock2',
    user: {
      _id: 'u2',
      name: 'NASA',
      username: 'NASA',
      profileImage: 'https://i.pravatar.cc/150?img=20',
      isVerified: true,
    },
    text: '🌌 The James Webb Space Telescope has revealed new stunning images of the Carina Nebula, showing stellar nurseries in unprecedented detail. The universe never ceases to amaze!',
    image: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=600&h=400&fit=crop',
    likes: ['u1', 'u3', 'u4', 'u5', 'u6'],
    retweets: ['u1', 'u3'],
    comments: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    isRetweet: false,
  },
  {
    _id: 'mock3',
    user: {
      _id: 'u3',
      name: 'Elon Musk',
      username: 'elonmusk',
      profileImage: 'https://i.pravatar.cc/150?img=15',
      isVerified: true,
    },
    text: 'The thing I love most about building rockets is that the universe keeps giving us new problems to solve. Every launch is a new adventure. 🚀',
    image: '',
    likes: ['u1', 'u2'],
    retweets: [],
    comments: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    isRetweet: false,
  },
  {
    _id: 'mock4',
    user: {
      _id: 'u4',
      name: 'Sundar Pichai',
      username: 'sundarpichai',
      profileImage: 'https://i.pravatar.cc/150?img=33',
      isVerified: true,
    },
    text: 'AI is the most profound technology humanity is working on. More so than fire or electricity. I truly believe that. Excited for what\'s ahead at Google DeepMind 🤖✨',
    image: '',
    likes: ['u1', 'u2', 'u3'],
    retweets: ['u2'],
    comments: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
    isRetweet: false,
  },
];

export const mockTrends = [
  { id: 1, category: 'Sports · Trending', tag: '#IPL2024', posts: '245K' },
  { id: 2, category: 'Technology · Trending', tag: '#AI', posts: '1.2M' },
  { id: 3, category: 'Entertainment · Trending', tag: '#Bollywood', posts: '89K' },
  { id: 4, category: 'Science · Trending', tag: '#SpaceX', posts: '320K' },
  { id: 5, category: 'Trending in India', tag: '#Modi', posts: '543K' },
];

export const mockSuggestions = [
  { _id: 's1', name: 'Virat Kohli', username: 'imVkohli', profileImage: 'https://i.pravatar.cc/150?img=68', isVerified: true, followers: [] },
  { _id: 's2', name: 'OpenAI', username: 'OpenAI', profileImage: 'https://i.pravatar.cc/150?img=25', isVerified: true, followers: [] },
  { _id: 's3', name: 'ISRO', username: 'isro', profileImage: 'https://i.pravatar.cc/150?img=17', isVerified: false, followers: [] },
];
