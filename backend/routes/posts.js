const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { pool } = require('../config/database');
const { authMiddleware } = require('../middleware/auth');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|mp4|mov|avi|webm/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images and videos are allowed!'));
    }
  }
});

// Get all posts (FIXED - No parameter issues)
router.get('/', authMiddleware, async (req, res) => {
  let connection;
  try {
    const userId = req.user.userId;

    connection = await pool.getConnection();

    // Get posts without subqueries causing issues
    const [posts] = await connection.query(
      `SELECT 
        p.id,
        p.content,
        p.image_url,
        p.created_at,
        p.updated_at,
        p.user_id,
        u.first_name,
        u.last_name,
        u.email
      FROM posts p
      LEFT JOIN users u ON p.user_id = u.id
      ORDER BY p.created_at DESC
      LIMIT 50`
    );

    // Add counts for each post
    for (let post of posts) {
      // Get like count
      const [likeCount] = await connection.query(
        'SELECT COUNT(*) as count FROM post_likes WHERE post_id = ?',
        [post.id]
      );
      post.likes_count = likeCount[0].count;

      // Check if current user liked
      const [userLiked] = await connection.query(
        'SELECT COUNT(*) as count FROM post_likes WHERE post_id = ? AND user_id = ?',
        [post.id, userId]
      );
      post.is_liked = userLiked[0].count > 0 ? 1 : 0;

      // Get comment count
      const [commentCount] = await connection.query(
        'SELECT COUNT(*) as count FROM post_comments WHERE post_id = ?',
        [post.id]
      );
      post.comments_count = commentCount[0].count;
      post.shares_count = 0;
    }

    console.log(`✅ Fetched ${posts.length} posts successfully`);

    res.json(posts);

  } catch (error) {
    console.error('❌ Get posts error:', error);
    res.status(500).json({ error: 'Failed to fetch posts', details: error.message });
  } finally {
    if (connection) connection.release();
  }
});

// Get single post by ID
router.get('/:id', authMiddleware, async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    connection = await pool.getConnection();

    const [posts] = await connection.query(
      `SELECT 
        p.*,
        u.first_name,
        u.last_name,
        u.email
      FROM posts p
      LEFT JOIN users u ON p.user_id = u.id
      WHERE p.id = ?`,
      [id]
    );

    if (posts.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const post = posts[0];

    // Get like count
    const [likeCount] = await connection.query(
      'SELECT COUNT(*) as count FROM post_likes WHERE post_id = ?',
      [id]
    );
    post.likes_count = likeCount[0].count;

    // Check if user liked
    const [userLiked] = await connection.query(
      'SELECT COUNT(*) as count FROM post_likes WHERE post_id = ? AND user_id = ?',
      [id, userId]
    );
    post.is_liked = userLiked[0].count > 0 ? 1 : 0;

    // Get comments
    const [comments] = await connection.query(
      `SELECT 
        pc.*,
        u.first_name,
        u.last_name
      FROM post_comments pc
      LEFT JOIN users u ON pc.user_id = u.id
      WHERE pc.post_id = ?
      ORDER BY pc.created_at DESC`,
      [id]
    );

    post.comments_count = comments.length;

    res.json({
      post: post,
      comments: comments
    });

  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({ error: 'Failed to fetch post' });
  } finally {
    if (connection) connection.release();
  }
});

// Create new post with media upload
router.post('/', authMiddleware, upload.single('media'), async (req, res) => {
  let connection;
  try {
    const { content } = req.body;
    const userId = req.user.id;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const postType = req.file ? (req.file.mimetype.startsWith('image') ? 'image' : 'video') : 'text';

    console.log('📝 Creating post:', { userId, content, imageUrl, postType });

    if (!content && !imageUrl) {
      return res.status(400).json({ error: 'Content or media is required' });
    }

    connection = await pool.getConnection();

    const [result] = await connection.execute(
      `INSERT INTO posts (user_id, content, image_url, created_at, updated_at)
       VALUES (?, ?, ?, NOW(), NOW())`,
      [userId, content || '', imageUrl]
    );

    console.log('✅ Post created with ID:', result.insertId);

    res.status(201).json({
      message: 'Post created successfully',
      postId: result.insertId
    });

  } catch (error) {
    console.error('❌ Create post error:', error);
    res.status(500).json({ error: 'Failed to create post', details: error.message });
  } finally {
    if (connection) connection.release();
  }
});

// Like/Unlike a post
router.post('/:id/like', authMiddleware, async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    connection = await pool.getConnection();

    // Check if post exists
    const [postExists] = await connection.execute(
      'SELECT id FROM posts WHERE id = ?',
      [id]
    );

    if (postExists.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Check if already liked
    const [existing] = await connection.execute(
      'SELECT id FROM post_likes WHERE post_id = ? AND user_id = ?',
      [id, userId]
    );

    if (existing.length > 0) {
      // Unlike
      await connection.execute(
        'DELETE FROM post_likes WHERE post_id = ? AND user_id = ?',
        [id, userId]
      );
      console.log(`👎 User ${userId} unliked post ${id}`);
      return res.json({ message: 'Post unliked', liked: false });
    }

    // Like
    await connection.execute(
      'INSERT INTO post_likes (post_id, user_id, created_at) VALUES (?, ?, NOW())',
      [id, userId]
    );

    console.log(`❤️ User ${userId} liked post ${id}`);
    res.json({ message: 'Post liked', liked: true });

  } catch (error) {
    console.error('Like post error:', error);
    res.status(500).json({ error: 'Failed to like post' });
  } finally {
    if (connection) connection.release();
  }
});

// Comment on a post
router.post('/:id/comment', authMiddleware, async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    const { comment } = req.body;
    const userId = req.user.userId;

    if (!comment || comment.trim().length === 0) {
      return res.status(400).json({ error: 'Comment cannot be empty' });
    }

    if (comment.length > 1000) {
      return res.status(400).json({ error: 'Comment is too long (max 1000 characters)' });
    }

    connection = await pool.getConnection();

    // Check if post exists
    const [postExists] = await connection.execute(
      'SELECT id FROM posts WHERE id = ?',
      [id]
    );

    if (postExists.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const [result] = await connection.execute(
      `INSERT INTO post_comments (post_id, user_id, comment, created_at)
       VALUES (?, ?, ?, NOW())`,
      [id, userId, comment.trim()]
    );

    console.log(`💬 User ${userId} commented on post ${id}`);

    res.status(201).json({
      message: 'Comment added successfully',
      commentId: result.insertId
    });

  } catch (error) {
    console.error('Comment post error:', error);
    res.status(500).json({ error: 'Failed to add comment' });
  } finally {
    if (connection) connection.release();
  }
});

// Delete post (only author or admin)
router.delete('/:id', authMiddleware, async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const userRole = req.user.role;

    connection = await pool.getConnection();

    // Check if user is the author or admin
    const [posts] = await connection.execute(
      'SELECT user_id FROM posts WHERE id = ?',
      [id]
    );

    if (posts.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // Allow deletion if user is author or admin
    if (posts[0].user_id !== userId && userRole !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this post' });
    }

    await connection.execute('DELETE FROM posts WHERE id = ?', [id]);

    console.log(`🗑️ Post ${id} deleted by user ${userId}`);

    res.json({ message: 'Post deleted successfully' });

  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({ error: 'Failed to delete post' });
  } finally {
    if (connection) connection.release();
  }
});

// Update post (only author)
router.put('/:id', authMiddleware, async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    const { content } = req.body;
    const userId = req.user.userId;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ error: 'Content cannot be empty' });
    }

    connection = await pool.getConnection();

    // Check if user is the author
    const [posts] = await connection.execute(
      'SELECT user_id FROM posts WHERE id = ?',
      [id]
    );

    if (posts.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }

    if (posts[0].user_id !== userId) {
      return res.status(403).json({ error: 'Not authorized to edit this post' });
    }

    await connection.execute(
      'UPDATE posts SET content = ?, updated_at = NOW() WHERE id = ?',
      [content.trim(), id]
    );

    console.log(`✏️ Post ${id} updated by user ${userId}`);

    res.json({ message: 'Post updated successfully' });

  } catch (error) {
    console.error('Update post error:', error);
    res.status(500).json({ error: 'Failed to update post' });
  } finally {
    if (connection) connection.release();
  }
});

module.exports = router;
