export const validateLoginForm = (data) => {
  const errors = {};

  if (!data.email) {
    errors.email = 'Email is required';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = 'Invalid email address';
  }

  if (!data.password) {
    errors.password = 'Password is required';
  } else if (data.password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }

  return errors;
};

export const validateRegisterForm = (data) => {
  const errors = {};

  if (!data.firstName) {
    errors.firstName = 'First name is required';
  }

  if (!data.lastName) {
    errors.lastName = 'Last name is required';
  }

  if (!data.email) {
    errors.email = 'Email is required';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = 'Invalid email address';
  }

  if (!data.password) {
    errors.password = 'Password is required';
  } else if (data.password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }

  if (data.password !== data.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match';
  }

  return errors;
};

export const validateProfileForm = (data) => {
  const errors = {};

  if (!data.firstName) {
    errors.firstName = 'First name is required';
  }

  if (!data.lastName) {
    errors.lastName = 'Last name is required';
  }

  if (data.phone && !/^[6-9]\d{9}$/.test(data.phone)) {
    errors.phone = 'Invalid phone number';
  }

  if (data.linkedin && !data.linkedin.includes('linkedin.com')) {
    errors.linkedin = 'Invalid LinkedIn URL';
  }

  if (data.github && !data.github.includes('github.com')) {
    errors.github = 'Invalid GitHub URL';
  }

  return errors;
};

export const validateJobForm = (data) => {
  const errors = {};

  if (!data.title) {
    errors.title = 'Job title is required';
  }

  if (!data.company) {
    errors.company = 'Company name is required';
  }

  if (!data.location) {
    errors.location = 'Location is required';
  }

  if (!data.description) {
    errors.description = 'Job description is required';
  } else if (data.description.length < 50) {
    errors.description = 'Description must be at least 50 characters';
  }

  return errors;
};

export const validateEventForm = (data) => {
  const errors = {};

  if (!data.title) {
    errors.title = 'Event title is required';
  }

  if (!data.date) {
    errors.date = 'Event date is required';
  } else if (new Date(data.date) < new Date()) {
    errors.date = 'Event date must be in the future';
  }

  if (!data.location) {
    errors.location = 'Location is required';
  }

  if (!data.description) {
    errors.description = 'Event description is required';
  }

  return errors;
};
