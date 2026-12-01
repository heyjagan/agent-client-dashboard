export const validateEmail = (email) => {
  if (!email.trim()) {
    return "Email is required";
  }

  const emailRegex = /^[a-zA-Z][a-zA-Z0-9._%+-]*@gmail\.com$/;

  if (!emailRegex.test(email.trim())) {
    return "Enter a valid Gmail address";
  }

  return "";
};