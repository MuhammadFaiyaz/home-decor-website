const COMMON = new Set([
  "12345678", "123456789", "1234567890", "987654321", "123123123", "12341234",
  "11111111", "00000000", "aaaaaaaa", "1q2w3e4r", "1qaz2wsx", "12345678a",
  "password", "password1", "password12", "password123", "passw0rd", "p@ssw0rd",
  "qwertyui", "qwertyuiop", "qwerty123", "asdfghjk", "zxcvbnm1",
  "abc12345", "abcd1234", "pass1234", "admin123", "welcome1", "letmein1",
  "iloveyou", "sunshine", "princess", "football", "baseball", "monkey123",
  "dragon12", "master12", "bangladesh", "bangladesh1", "puron123", "puron1234",
]);

export const isCommonPassword = (value) => COMMON.has(value.toLowerCase());