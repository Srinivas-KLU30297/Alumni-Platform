const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

const validatePassword = (password) => {
  return password && password.length >= 6;
};

const validateRegister = (req, res, next) => {
  const { email, password, firstName, lastName } = req.body;
  const errors = [];

  if (!email || !password || !firstName || !lastName) {
    errors.push('All fields are required');
  }

  if (email && !validateEmail(email)) {
    errors.push('Invalid email format');
  }

  if (password && !validatePassword(password)) {
    errors.push('Password must be at least 6 characters');
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join(', ') });
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email || !password) {
    errors.push('Email and password are required');
  }

  if (email && !validateEmail(email)) {
    errors.push('Invalid email format');
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join(', ') });
  }

  next();
};

const validateJob = (req, res, next) => {
  const { title, company, location, description } = req.body;
  const errors = [];

  if (!title) errors.push('Job title is required');
  if (!company) errors.push('Company name is required');
  if (!location) errors.push('Location is required');
  if (!description) errors.push('Job description is required');
  
  if (description && description.length < 50) {
    errors.push('Job description must be at least 50 characters');
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join(', ') });
  }

  next();
};

const validateEvent = (req, res, next) => {
  const { title, description, eventDate, location } = req.body;
  const errors = [];

  if (!title) errors.push('Event title is required');
  if (!description) errors.push('Event description is required');
  if (!eventDate) errors.push('Event date is required');
  if (!location) errors.push('Location is required');

  if (eventDate && new Date(eventDate) < new Date()) {
    errors.push('Event date must be in the future');
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join(', ') });
  }

  next();
};

const validatePost = (req, res, next) => {
  const { content, authorId } = req.body;
  const errors = [];

  if (!content) errors.push('Post content is required');
  if (!authorId) errors.push('Author ID is required');

  if (content && content.length < 1) {
    errors.push('Post content cannot be empty');
  }

  if (content && content.length > 5000) {
    errors.push('Post content is too long (max 5000 characters)');
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join(', ') });
  }

  next();
};

const validateDonation = (req, res, next) => {
  const { donorId, amount, campaignName } = req.body;
  const errors = [];

  if (!donorId) errors.push('Donor ID is required');
  if (!amount) errors.push('Amount is required');
  if (!campaignName) errors.push('Campaign name is required');

  if (amount && amount < 100) {
    errors.push('Minimum donation amount is ₹100');
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join(', ') });
  }

  next();
};

module.exports = {
  validateEmail,
  validatePassword,
  validateRegister,
  validateLogin,
  validateJob,
  validateEvent,
  validatePost,
  validateDonation
};
