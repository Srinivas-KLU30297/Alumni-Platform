import { useState } from 'react';
import CreatePost from './CreatePost';
import Post from './Post';

export default function Feed() {
  const [posts, setPosts] = useState([
    {
      id: 1,
      author: "Rajesh Kumar",
      avatar: "👨‍💼",
      time: "2 hours ago",
      content: "Excited to share that I've been promoted to Senior Software Engineer at Microsoft! 🎉",
      likes: 156,
      comments: 23,
      shares: 8,
      isLiked: false
    },
    {
      id: 2,
      author: "Priya Sharma",
      avatar: "👩‍💼",
      time: "5 hours ago",
      content: "Just launched our new product at Google! It was an incredible journey. 🚀",
      image: "https://via.placeholder.com/600x400",
      likes: 289,
      comments: 45,
      shares: 12,
      isLiked: true
    }
  ]);

  const handleCreatePost = (content) => {
    const newPost = {
      id: posts.length + 1,
      author: "Current User",
      avatar: "👤",
      time: "Just now",
      content,
      likes: 0,
      comments: 0,
      shares: 0,
      isLiked: false
    };
    setPosts([newPost, ...posts]);
  };

  const handleLike = (postId) => {
    setPosts(posts.map(post =>
      post.id === postId
        ? { ...post, isLiked: !post.isLiked, likes: post.isLiked ? post.likes - 1 : post.likes + 1 }
        : post
    ));
  };

  const handleComment = (postId, comment) => {
    console.log('Comment on post', postId, ':', comment);
  };

  return (
    <div>
      <CreatePost onSubmit={handleCreatePost} />
      <div className="space-y-6">
        {posts.map((post) => (
          <Post
            key={post.id}
            post={post}
            onLike={handleLike}
            onComment={handleComment}
          />
        ))}
      </div>
    </div>
  );
}
