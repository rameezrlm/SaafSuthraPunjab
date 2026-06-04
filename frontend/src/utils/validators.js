export function validateEmail(email) {
  if (!email || typeof email !== 'string') return "Email is required.";
  const cleanEmail = email.trim().toLowerCase();
  
  if (!cleanEmail.includes('@')) {
    return "Please enter a valid email address.";
  }

  // Check domain
  if (!cleanEmail.endsWith('@gmail.com') && !cleanEmail.endsWith('@relife.com')) {
    return "Only @gmail.com and @relife.com emails are allowed.";
  }

  return null; // Valid
}

export function validatePhone(phone) {
  if (!phone || typeof phone !== 'string') return "Phone number is required.";
  const cleanPhone = phone.trim().replace(/\s+/g, '');

  // Allows only 03XXXXXXXXX (starts with 03, exactly 11 digits)
  const pakPhoneRegex = /^03\d{9}$/;
  
  if (!pakPhoneRegex.test(cleanPhone)) {
    return "Phone number must start with 03 and be exactly 11 digits long (e.g., 03001234567).";
  }

  return null; // Valid
}

export function validatePassword(password) {
  if (!password || typeof password !== 'string') return "Password is required.";
  const passRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  if (!passRegex.test(password)) {
    return "Password must be at least 8 chars, contain 1 uppercase, 1 lowercase, 1 number, 1 special char.";
  }
  return null; // Valid
}

export function validateAdDetails(title, description, price, isDonate) {
  if (!title || title.trim().length < 5) {
    return "Title must be at least 5 characters long.";
  }
  if (!description || description.trim().length < 20) {
    return "Description must be at least 20 characters long.";
  }
  if (!isDonate && (!price || isNaN(price) || Number(price) <= 0)) {
    return "Please enter a valid price greater than 0.";
  }
  return null; // Valid
}
