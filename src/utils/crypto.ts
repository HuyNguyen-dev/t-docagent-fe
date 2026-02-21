import CryptoJS from "crypto-js";
export const SECRET = "uQ7lj5+s/u/dOScMbj51hvy5xfGAhF0gyvdUtklFqxs=";
const getAesKeyFromSecret = (secret: string) => {
  return CryptoJS.SHA256(secret);
};

export const encryptApiKey = (apiKey: string) => {
  const aesKey = getAesKeyFromSecret(SECRET);
  const iv = CryptoJS.lib.WordArray.random(128 / 8);
  const encrypted = CryptoJS.AES.encrypt(apiKey, aesKey, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
  const ivAndCiphertext = iv.concat(encrypted.ciphertext);
  return CryptoJS.enc.Base64.stringify(ivAndCiphertext);
};

export const decryptApiKey = (encrypted: string) => {
  try {
    const aesKey = getAesKeyFromSecret(SECRET);
    const ivAndCiphertext = CryptoJS.enc.Base64.parse(encrypted);
    const iv = CryptoJS.lib.WordArray.create(ivAndCiphertext.words.slice(0, 4));
    const ciphertext = CryptoJS.lib.WordArray.create(ivAndCiphertext.words.slice(4));
    const cipherParams = CryptoJS.lib.CipherParams.create({
      ciphertext: ciphertext,
    });
    const decrypted = CryptoJS.AES.decrypt(cipherParams, aesKey, {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });
    return decrypted.toString(CryptoJS.enc.Utf8);
  } catch (error) {
    console.error("Decryption failed:", error);
    return "";
  }
};
