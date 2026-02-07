export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePassword = (password) => {
  return password.length >= 6;
};

export const validateTripForm = (formData) => {
  const errors = {};

  if (!formData.source?.trim()) {
    errors.source = 'Source location is required';
  }

  if (!formData.destination?.trim()) {
    errors.destination = 'Destination is required';
  }

  if (!formData.startDate) {
    errors.startDate = 'Start date is required';
  } else if (new Date(formData.startDate) < new Date()) {
    errors.startDate = 'Start date must be in the future';
  }

  if (!formData.endDate) {
    errors.endDate = 'End date is required';
  } else if (new Date(formData.endDate) <= new Date(formData.startDate)) {
    errors.endDate = 'End date must be after start date';
  }

  if (!formData.days || formData.days < 1) {
    errors.days = 'Days must be at least 1';
  }

  if (!formData.budget || formData.budget < 0) {
    errors.budget = 'Budget must be a positive number';
  }

  if (!formData.members || formData.members < 1) {
    errors.members = 'Members must be at least 1';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};