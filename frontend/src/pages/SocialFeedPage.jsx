import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../components/layout/DashboardLayout';
import { postsService } from '../services/api';

export default function SocialFeedPage() {
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await postsService.getAllPosts();
      setPosts(response);
    } catch (error) {
      console.error('Failed to fetch posts:', error);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFilePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePost = async () => {
    if (!newPost.trim() && !selectedFile) return;

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('content', newPost);
      if (selectedFile) {
        formData.append('media', selectedFile);
      }

      await postsService.createPost(formData);
      setNewPost('');
      setSelectedFile(null);
      setFilePreview(null);
      await fetchPosts();
    } catch (error) {
      console.error('Failed to create post:', error);
      alert('Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (postId) => {
    try {
      await postsService.likePost(postId);
      await fetchPosts();
    } catch (error) {
      console.error('Failed to like post:', error);
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const hours = Math.floor(diff / (1000 * 60 * 60));

    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours} hours ago`;
    return date.toLocaleDateString();
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Create Post Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg p-6"
        >
          <div className="flex gap-4">
            <div className="w-12 h-12 bg-gradient-to-r from-red-600 to-red-700 rounded-full flex items-center justify-center text-white font-bold text-xl">
              {user?.first_name?.[0]}{user?.last_name?.[0]}
            </div>

            <div className="flex-1">
              <textarea
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
                placeholder="What's on your mind?"
                className="w-full border border-gray-300 rounded-xl p-4 focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                rows="3"
              />

              {filePreview && (
                <div className="mt-4 relative">
                  {selectedFile?.type.startsWith('image') ? (
                    <img src={filePreview} alt="Preview" className="max-h-64 rounded-xl" />
                  ) : (
                    <video src={filePreview} controls className="max-h-64 rounded-xl" />
                  )}
                  <button
                    onClick={() => {
                      setSelectedFile(null);
                      setFilePreview(null);
                    }}
                    className="absolute top-2 right-2 bg-black bg-opacity-50 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-opacity-70"
                  >
                    ✕
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between mt-4">
                <div className="flex gap-4">
                  <label className="cursor-pointer text-gray-600 hover:text-red-600 transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                    <span className="text-2xl">🖼️</span>
                  </label>

                  <label className="cursor-pointer text-gray-600 hover:text-red-600 transition-colors">
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                    <span className="text-2xl">🎥</span>
                  </label>

                  <span className="text-2xl cursor-pointer hover:scale-110 transition-transform">😊</span>
                </div>

                <button
                  onClick={handlePost}
                  disabled={loading || (!newPost.trim() && !selectedFile)}
                  className="px-8 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl font-semibold hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {loading ? 'Posting...' : 'Post'}
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Posts Feed */}
        {posts.map((post, index) => (
          <motion.div
            key={post.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-2xl shadow-lg p-6"
          >
            {/* Post Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-red-600 to-red-700 rounded-full flex items-center justify-center text-white font-bold">
                  {post.first_name?.[0]}{post.last_name?.[0]}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">{post.first_name} {post.last_name}</h3>
                  <p className="text-sm text-gray-500">{formatTime(post.created_at)}</p>
                </div>
              </div>
              <button className="text-gray-400 hover:text-gray-600">⋮</button>
            </div>

            {/* Post Content */}
            <p className="text-gray-700 mb-4">{post.content}</p>

            {/* Post Media */}
            {post.image_url && (
              <div className="mb-4 rounded-xl overflow-hidden">
                <img src={`http://localhost:5000${post.image_url}`} alt="Post media" className="w-full" />
              </div>
            )}

            {/* Post Actions */}
            <div className="flex items-center gap-6 pt-4 border-t border-gray-200">
              <button
                onClick={() => handleLike(post.id)}
                className={`flex items-center gap-2 ${post.is_liked ? 'text-red-600' : 'text-gray-600'} hover:text-red-600 transition-colors`}
              >
                <span className="text-xl">{post.is_liked ? '❤️' : '🤍'}</span>
                <span className="font-semibold">{post.likes_count}</span>
              </button>

              <button className="flex items-center gap-2 text-gray-600 hover:text-red-600 transition-colors">
                <span className="text-xl">💬</span>
                <span className="font-semibold">{post.comments_count}</span>
              </button>

              <button className="flex items-center gap-2 text-gray-600 hover:text-red-600 transition-colors">
                <span className="text-xl">🔗</span>
                <span className="font-semibold">{post.shares_count}</span>
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </DashboardLayout>
  );
}
