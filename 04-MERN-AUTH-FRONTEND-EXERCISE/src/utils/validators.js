
export const validateName = (name) => {
  if (!name.trim()) {
    return "Name is required.";
  }

  return "";
};

export const validateEmail = (email) => {
  if (!email.trim()) {
    return "Email is required.";
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    return "Please enter a valid email address.";
  }

  return "";
};

export const validatePassword = (password) => {
  if (!password) {
    return "Password is required.";
  }

  const passwordPattern =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/;

  if (!passwordPattern.test(password)) {
    return "Password must contain at least 8 characters, one uppercase letter, one lowercase letter and one special character.";
  }

  return "";
};

export const validateAge = (age) => {
  if (age === "") {
    return "Age is required.";
  }

  const numericAge = Number(age);

  if (!Number.isInteger(numericAge) || numericAge < 18) {
    return "Age must be a whole number of 18 or above.";
  }

  return "";
};
