/**
 * Lightweight local profile used to prefill public programme registration and to
 * identify a returning guest before a public user-auth flow exists.
 *
 * If a real user-auth flow is added later, replace the readers here with the
 * authenticated user and everything else keeps working.
 */

const PROFILE_KEY = 'bfcn-programme-profile';

export const getRegistrationProfile = () => {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

export const saveRegistrationProfile = (profile) => {
  try {
    const merged = { ...getRegistrationProfile(), ...profile };
    localStorage.setItem(PROFILE_KEY, JSON.stringify(merged));
  } catch {
    /* storage unavailable — registration still works, values just are not remembered */
  }
};

export const getRegistrationEmail = () => getRegistrationProfile().email || '';
