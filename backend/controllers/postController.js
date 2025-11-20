const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '@Sinu8541',
  database: process.env.DB_NAME || 'kl_alumni_db'
};

exports.getAllPosts = async (req, res) => {
  let connection;
  try {
    const { limit = 50, offset = 0 } = req.query;
    
    connection = await mysql.createConnection(dbConfig);
    
    const [posts] = await connection.execute(
      `SELECT 
        p.*,
        u.first_name, u.last_name, u.email,
        (SELECT COUNT(*) FROM post_likes WHERE post_id = p.id) as like_count,
        (SELECT COUNT(*) FROM post_comments WHERE post_id = p.id) as comment_count
      FROM posts p
      LEFT JOIN users u ON p.author_id = u.id
      ORDER BY p.created_at DESC
      LIMIT ? OFFSET ?`,
      [parseInt(limit), parseInt(offset)]
    );
    
    res.json({ posts });
    
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({ error: 'Failed to fetch posts' });
  } finally {
    if (connection) await connection.end();
  }
};

exports.getPostById = async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    
    connection = await mysql.createConnection(dbConfig);
    
    const [posts] = await connection.execute(
      `SELECT 
        p.*,
        u.first_name, u.last_name, u.email,
        (SELECT COUNT(*) FROM post_likes WHERE post_id = p.id) as like_count,
        (SELECT COUNT(*) FROM post_comments WHERE post_id = p.id) as comment_count
      FROM posts p
      LEFT JOIN users u ON p.author_id = u.id
      WHERE p.id = ?`,
      [id]
    );
    
    if (posts.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    // Get comments
    const [comments] = await connection.execute(
      `SELECT 
        pc.*,
        u.first_name, u.last_name
      FROM post_comments pc
      LEFT JOIN users u ON pc.user_id = u.id
      WHERE pc.post_id = ?
      ORDER BY pc.created_at DESC`,
      [id]
    );
    
    res.json({
      post: posts[0],
      comments
    });
    
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({ error: 'Failed to fetch post' });
  } finally {
    if (connection) await connection.end();
  }
};

exports.createPost = async (req, res) => {
  let connection;
  try {
    const { content, authorId, imageUrl = null, postType = 'text' } = req.body;
    
    if (!content || !authorId) {
      return res.status(400).json({ error: 'Content and author are required' });
    }
    
    connection = await mysql.createConnection(dbConfig);
    
    const [result] = await connection.execute(
      `INSERT INTO posts (content, author_id, image_url, post_type, created_at, updated_at)
       VALUES (?, ?, ?, ?, NOW(), NOW())`,
      [content, authorId, imageUrl, postType]
    );
    
    res.status(201).json({
      message: 'Post created successfully',
      postId: result.insertId
    });
    
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ error: 'Failed to create post' });
  } finally {
    if (connection) await connection.end();
  }
};

exports.likePost = async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }
    
    connection = await mysql.createConnection(dbConfig);
    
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
      return res.json({ message: 'Post unliked', liked: false });
    }
    
    // Like
    await connection.execute(
      'INSERT INTO post_likes (post_id, user_id, created_at) VALUES (?, ?, NOW())',
      [id, userId]
    );
    
    res.json({ message: 'Post liked', liked: true });
    
  } catch (error) {
    console.error('Like post error:', error);
    res.status(500).json({ error: 'Failed to like post' });
  } finally {
    if (connection) await connection.end();
  }
};

exports.commentPost = async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    const { userId, comment } = req.body;
    
    if (!userId || !comment) {
      return res.status(400).json({ error: 'User ID and comment are required' });
    }
    
    connection = await mysql.createConnection(dbConfig);
    
    const [result] = await connection.execute(
      `INSERT INTO post_comments (post_id, user_id, comment, created_at)
       VALUES (?, ?, ?, NOW())`,
      [id, userId, comment]
    );
    
    res.status(201).json({
      message: 'Comment added successfully',
      commentId: result.insertId
    });
    
  } catch (error) {
    console.error('Comment post error:', error);
    res.status(500).json({ error: 'Failed to add comment' });
  } finally {
    if (connection) await connection.end();
  }
};

exports.deletePost = async (req, res) => {
  let connection;
  try {
    const { id } = req.params;
    const { userId } = req.body;
    
    connection = await mysql.createConnection(dbConfig);
    
    // Check if user is the author
    const [posts] = await connection.execute(
      'SELECT author_id FROM posts WHERE id = ?',
      [id]
    );
    
    if (posts.length === 0) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    if (posts[0].author_id !== userId) {
      return res.status(403).json({ error: 'Not authorized to delete this post' });
    }
    
    await connection.execute('DELETE FROM posts WHERE id = ?', [id]);
    
    res.json({ message: 'Post deleted successfully' });
    
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({ error: 'Failed to delete post' });
  } finally {
    if (connection) await connection.end();
  }
};
